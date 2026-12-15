import {chromium} from 'playwright'
import {root,executablePath} from '../../../tools/browser.mjs'
import fs from 'node:fs'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
const work=root+'/projects/moon-c/work/', test=process.argv.includes('--preview')
const audio=root+'/projects/moon-c/audio/am_fenrir'
const {frames}=JSON.parse(fs.readFileSync(audio+'.json'))
const browser=await chromium.launch({executablePath,args:['--enable-gpu','--use-angle=metal','--force-color-profile=srgb']})
try{
for(const [w,h] of [[1920,1080]]){
 const start=performance.now(),id='the-moon-incident', out=root+'/results/'+id+'.mp4'
 if(!test&&fs.existsSync(out))throw Error(out+' exists')
 const page=await browser.newPage({viewport:{width:w,height:h}})
 page.on('pageerror',e=>console.error(e.message))
 const files={'/scene.js':import.meta.dirname+'/scene.js','/lips.js':import.meta.dirname+'/lips.js','/speech.json':audio+'.json'}
 for(const dir of ['lab-a','lab-b','moon-c']){
  const path=root+'/projects/'+dir+'/images/'
  for(const name of fs.readdirSync(path))files['/'+name]=path+name
 }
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
  for(const i of [0,41,43,59,66,79,84,95,101,130,135,143,166,187,207,221,222,245,255,270,283,314,335,350])fs.writeFileSync(work+id+'-'+i+'.jpg',await frame(i))
 }else{
 const child=spawn('ffmpeg',['-v','error','-n','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-i',work+'mix.wav','-c:a','aac','-b:a','160k','-ar','48000','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-c:v','libx264','-preset','veryfast','-crf','15','-movflags','+faststart',out],{stdio:['pipe','ignore','inherit']})
 const done=once(child,'close')
 for(let i=0;i<frames;i++)if(!child.stdin.write(await frame(i)))await once(child.stdin,'drain')
 child.stdin.end()
 if((await done)[0])throw Error('encode')
 console.log(id,(performance.now()-start)/1000)
 execFileSync('ffmpeg',['-v','error','-xerror','-i',out,'-vf','fps=2,scale=320:-2,tile=4x6','-frames:v','1',work+id+'-sheet.jpg'])
 }
 await page.close()
}
}finally{await browser.close()}



