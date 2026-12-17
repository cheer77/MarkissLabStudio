import {launch} from '../../../tools/browser.mjs'
import {spawn} from 'node:child_process'
import {pipeline} from 'node:stream/promises'
import {once} from 'node:events'
const browser=await launch()
try{
const p=await browser.newPage({offline:true})
await p.setContent('<canvas width="1920" height="1080"></canvas>')
for(const path of ['library/animations/survival.js','projects/frost/src/film.js'])await p.addScriptTag({path})
const enc=spawn('ffmpeg',['-v','error','-n','-f','image2pipe','-framerate','30','-i','-','-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-crf','15','temporary/frost/picture2.mp4'],{stdio:['pipe','inherit','inherit']})
async function* frames(){
for(let f=0;f<1620;f++)yield Buffer.from(await p.evaluate(f=>{
let canvas=document.querySelector('canvas'),c=canvas.getContext('2d')
c.setTransform(2,0,0,2,0,0);paint(c,f/30,[0.5,4,7,10.3,12.6,16,19,22.5,26,28.5,32,36,38.2,40.5,44,47,50,54])
if(f>=960&&f<1050){c.save();c.resetTransform();c.globalAlpha=.16;c.drawImage(canvas,-7,0);c.restore()}
return canvas.toDataURL('image/jpeg',.97).split(',')[1]},f),'base64')}
const [[code]]=await Promise.all([once(enc,'close'),pipeline(frames(),enc.stdin)])
if(code)throw Error('encoder')
console.log(performance.now()/1000)
}finally{await browser.close()}
