import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {temporaryDir} from './storage.mjs'
import {compileCels} from '../../library/animations/cels.mjs'
import {launch} from '../browser.mjs'
import assert from 'node:assert/strict'

const read=file=>JSON.parse(fs.readFileSync(file,'utf8'))
const sha=buf=>createHash('sha256').update(buf).digest('hex')
const safe=s=>{assert(/^[a-zA-Z0-9_-]+$/.test(s));return s}
export async function trial(dir,step,name) {
  assert(['validate','check','plan','render'].includes(step))
  const p=read(dir+'/src/cels.json'), work=temporaryDir(dir)
  const pack=work+'/'+safe(p.pack), meta=read(pack+'/manifest.json')
  const plan=compileCels(p), images=new Map()
  for (const id of plan.used) {
    const data=fs.readFileSync(pack+'/art/'+safe(id)+'.png')
    assert.equal(sha(data),meta.assets[id].sha256,id)
    assert.equal(p.poses[id].source,meta.assets[id].source)
    if(meta.assets[id].native){
      const raw=fs.readFileSync(pack+'/art/'+id+'-native.png')
      assert.equal(sha(raw),meta.assets[id].native)
      p.poses[id].registration=meta.assets[id].registration
      images.set(id,raw)
    }else images.set(id,data)
  }
  for(const shot of p.shots) {
    const key=safe(shot.background)
    if(!images.has(key))images.set(key,fs.readFileSync(dir+'/images/'+key+'.png'))
  }
  const stamp=sha(JSON.stringify(p)+sha(fs.readFileSync(import.meta.dirname+'/cel-composite.js'))+[...images.values()].map(sha).join())
  console.log(step,plan.timeline.length,'frames',plan.used.length,'drawings',plan.flags.length,'hold flags',stamp)
  if(step==='validate')return
  const proof=work+'/plan-'+stamp
  if(step==='plan')return fs.writeFileSync(proof+'.json',JSON.stringify(plan))
  assert.deepEqual(read(proof+'.json'),plan)
  const check=proof+'.check'
  if(step==='check') {
    for(const [id,buf] of images) {
      const {default:sharp}=await import('sharp')
      const img=await sharp(buf).metadata()
      assert(img.width && img.height && img.format==='png',id)
    }
    fs.writeFileSync(check,stamp)
    return
  }
  assert.equal(fs.readFileSync(check,'utf8'),stamp)
  const dest=work+'/'+safe(name)+'.mp4'
  assert(!fs.existsSync(dest))
  const start=performance.now()
  const browser=await launch()
  let ff
  try {
    const page=await browser.newPage({offline:true})
    await page.setContent('<canvas width="1920" height="1080"></canvas>')
    await page.evaluate(async ({p,plan})=>Object.assign(window,{p,plan,art:new Map()}),{p,plan})
    for(const [id,buf] of images)await page.evaluate(async ([id,data])=>{
      const im=new Image()
      im.src='data:image/png;base64,'+data
      await im.decode()
      art.set(id,im)
    },[id,buf.toString('base64')])
    await page.addScriptTag({path:import.meta.dirname+'/cel-composite.js'})
    const frame=async n=>Buffer.from(await page.evaluate(i=>window.expose(i),n),'base64')
    const samples=[...new Set(plan.timeline.flatMap((r,i)=>!r.local?[i,Math.max(0,i-1)]:[]).concat(p.frames-1))]
    const hashes=new Map()
    ff=spawn('ffmpeg',['-v','error','-n','-f','image2pipe','-c:v','mjpeg','-framerate',String(p.fps),'-i','-','-an','-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-crf','15',dest],{stdio:['pipe','ignore','inherit']})
    const done=once(ff,'close')
    for(let i=0;i<p.frames;i++){
      const data=await frame(i)
      if(samples.includes(i))hashes.set(i,sha(data))
      if(!ff.stdin.write(data))await once(ff.stdin,'drain')
    }
    ff.stdin.end()
    assert.equal((await done)[0],0)
    const seconds=(performance.now()-start)/1000
    for(const n of samples.reverse())assert.equal(sha(await frame(n)),hashes.get(n),'seek '+n)
    console.log({seconds,reseek:samples.length,dest})
  } finally {
    if(ff && ff.exitCode===null)ff.kill()
    await browser.close()
  }
}
