import {launch,scene} from '../../tools/browser.mjs'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {pipeline} from 'node:stream/promises'
import {once} from 'node:events'
process.chdir(import.meta.dirname)
const read=f=>JSON.parse(fs.readFileSync(f))
const files={}
for(const folder of ['images','../../assets/characters/markiss-lab-bot/poses','../../assets/environments/markiss-lab'])
for(const f of fs.readdirSync(folder))if(f.endsWith('.png'))files[f.slice(0,-4)]='data:image/png;base64,'+fs.readFileSync(folder+'/'+f,'base64')
fs.writeFileSync('work/data.js','const D='+JSON.stringify({files,lines:read('audio/master-voice.json').lines,S:read('style.json')}))
const b=await launch()
try{
 const {page}=await scene(b,'work')
 await page.evaluate(()=>window.ready)
 const frame=i=>page.evaluate(i=>{paint(i/35);return document.querySelector('canvas').toDataURL('image/jpeg',.98).split(',')[1]},i).then(s=>Buffer.from(s,'base64'))
 if(process.argv.includes('--check')){
 let j=0
 for(let t of [0.4,2,4.7,7.7,9,12,15,18,21,24,26,28,30.9,32.6,33.8,35.8,38,41,43,44.5])fs.writeFileSync('work/shot'+String(j++).padStart(2,'0')+'.jpg',await frame(Math.round(t*35)))
 }else{
 const child=spawn('ffmpeg',('-v error -n -f image2pipe -framerate 35 -c:v mjpeg -i pipe:0 -i audio/mix.wav -vf scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p -colorspace bt709 -color_trc bt709 -color_primaries bt709 -c:v libx264 -preset fast -crf 15 -threads 6 -c:a aac -b:a 256k -ar 48000 -video_track_timescale 35000 -movflags +faststart ../../results/'+read('config.json').output).split(' '),{stdio:['pipe','inherit','inherit']})
 const done=once(child,'close')
 await pipeline((async function*(){for(let i=0;i<1575;i++){if(!(i%175))console.log(i);yield await frame(i)}})(),child.stdin)
 if((await done)[0])throw Error('encode')
 }
}finally{await b.close()}
