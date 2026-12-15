import {chromium} from 'playwright'
import {root,executablePath} from '../../../tools/browser.mjs'
import fs from 'node:fs'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
const work=root+'/projects/phase25-markiss/work/', test=process.argv.includes('--preview')
const browser=await chromium.launch({executablePath,args:['--enable-gpu','--use-angle=metal','--force-color-profile=srgb']})
try{
for(const [w,h] of [[1920,1080]]){
 const start=performance.now(),id='markiss-pack-25', out=root+'/results/'+id+'.mp4'
 if(!test&&fs.existsSync(out))throw Error(out+' exists')
 const page=await browser.newPage({viewport:{width:w,height:h}})
 page.on('pageerror',e=>{throw e})
 const files={'/rig.js':root+'/library/animations/rig.js','/gsap.js':root+'/library/animations/shared/gsap.min.js','/scene.js':import.meta.dirname+'/scene.js'}
 const base=root+'/assets/characters/markiss/'
 for(const f of ['display.js','tail.mjs','manifest.json'])files['/'+f]=base+'pack2/'+f
 files['/markiss-front.png']=base+'markiss-front.png'
 for(const {file} of JSON.parse(fs.readFileSync(files['/manifest.json'])).assets)files['/'+file]=base+file
 for(const f of ["three.module.js","three.core.js"])files["/"+f]=root+"/node_modules/three/build/"+f
 files["/lab.png"]=root+"/assets/environments/markiss-lab/laboratory-main.png"
 await page.route('**/*',r=>{
  const u=new URL(r.request().url())
  if(u.origin!=='https://local.invalid')return r.abort()
  if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:'<script src="/gsap.js"></script><script type="module" src="/scene.js"></script>'})
  return files[u.pathname]?r.fulfill({path:files[u.pathname]}):r.abort()
 })
 await page.goto('https://local.invalid/')
 await page.waitForFunction(()=>window.draw!==undefined)
 console.log(await page.evaluate(()=>window.device))
 const frame=async i=>Buffer.from(await page.evaluate(i=>window.draw(i/30),i),'base64')
 if(test){
  for(const name of ["plate","compare"])fs.writeFileSync(work+name+".png",Buffer.from(await page.evaluate(n=>window.inspect(n),name),"base64"))
  for(const i of [0,34,76,92,107,122,172,199,226,310,345,380])fs.writeFileSync(work+id+'-'+i+'.jpg',await frame(i))
 }else{
 const child=spawn('ffmpeg',['-v','error','-n','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-c:v','libx264','-preset','veryfast','-crf','15','-movflags','+faststart',out],{stdio:['pipe','ignore','inherit']})
 const done=once(child,'close')
 for(let i=0;i<390;i++)if(!child.stdin.write(await frame(i)))await once(child.stdin,'drain')
 child.stdin.end()
 if((await done)[0])throw Error('encode')
 console.log(id,(performance.now()-start)/1000)
 execFileSync('ffmpeg',['-v','error','-xerror','-i',out,'-vf','fps=2,scale=320:-2,tile=4x7','-frames:v','1',work+id+'-sheet.jpg'])
 }
 await page.close()
}
}finally{await browser.close()}



