import {chromium} from 'playwright'
import {root,executablePath} from '../../../tools/browser.mjs'
import fs from 'node:fs'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
const work=root+'/projects/premium-d/work/', test=process.argv.includes('--preview')
const browser=await chromium.launch({executablePath,args:['--enable-gpu','--use-angle=metal','--force-color-profile=srgb']})
try{
for(const [w,h] of [[1920,1080]]){
 const start=performance.now(),id='markiss-premium-d', out=root+'/results/'+id+'.mp4'
 if(!test&&fs.existsSync(out))throw Error(out+' exists')
 const page=await browser.newPage({viewport:{width:w,height:h}})
 page.on('pageerror',e=>{throw e})
 const files={'/layers.js':import.meta.dirname+'/layers.js','/acting.js':import.meta.dirname+'/acting.js','/motion.js':import.meta.dirname+'/motion.js','/rig.js':root+'/library/animations/rig.js','/gsap.js':root+'/library/animations/shared/gsap.min.js','/scene.js':import.meta.dirname+'/scene.js'}
 files['/face.png']=root+'/assets/characters/markiss/references/markiss-premium-2d-final.png'
 for(const f of ['three.module.js','three.core.js'])files['/'+f]=root+'/node_modules/three/build/'+f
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
  for(const i of [0,59,68,76,86,94,105,117,131,144,157,184,199,210,218,226,240,266,280,292,310,341,359,399])fs.writeFileSync(work+id+'-'+i+'.jpg',await frame(i))
 }else{
 const child=spawn('ffmpeg',['-v','error','-n','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-c:v','libx264','-preset','veryfast','-crf','15','-movflags','+faststart',out],{stdio:['pipe','ignore','inherit']})
 const done=once(child,'close')
 for(let i=0;i<405;i++)if(!child.stdin.write(await frame(i)))await once(child.stdin,'drain')
 child.stdin.end()
 if((await done)[0])throw Error('encode')
 console.log(id,(performance.now()-start)/1000)
 execFileSync('ffmpeg',['-v','error','-xerror','-i',out,'-vf','fps=3,scale=320:180,tile=6x7','-frames:v','1',work+id+'-sheet.jpg'])
 }
 await page.close()
}
}finally{await browser.close()}



