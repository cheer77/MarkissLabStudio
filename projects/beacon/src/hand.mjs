import {launch} from '../../../tools/browser.mjs'
import {spawn} from 'node:child_process'
import {pipeline} from 'node:stream/promises'
import {once} from 'node:events'
const browser=await launch()
try{
const p=await browser.newPage({offline:true})
await p.setContent('<canvas width="1920" height="1080"></canvas>')
const png=(await import('node:fs')).readFileSync('projects/beacon/images/reverse.png')
await p.evaluate(async data=>{window.plate=new Image;plate.src='data:image/png;base64,'+data;await plate.decode()},png.toString('base64'))
await p.addScriptTag({path:'projects/beacon/src/gesture.js'})
const enc=spawn('ffmpeg',['-v','error','-n','-f','image2pipe','-framerate','30','-i','-','-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-crf','15','temporary/beacon/hand/'+process.argv[2]+'.mp4'],{stdio:['pipe','inherit','inherit']})
async function* frames(){
for(let f=0;f<150;f++)yield Buffer.from(await p.evaluate(f=>{
let canvas=document.querySelector('canvas'),c=canvas.getContext('2d')
c.setTransform(1920/1672,0,0,1080/941,0,0);paint(c,f)
return canvas.toDataURL('image/jpeg',.97).split(',')[1]},f),'base64')}
const [[code]]=await Promise.all([once(enc,'close'),pipeline(frames(),enc.stdin)])
if(code)throw Error('encoder')
console.log(performance.now()/1000)
}finally{await browser.close()}
