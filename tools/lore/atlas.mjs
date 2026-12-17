// Import a reviewed local clip, including I2V, as one short RGBA sheet.
import {spawnSync} from 'node:child_process'
import fs from 'node:fs'
import sharp from 'sharp'
const [clip,out,countArg]=process.argv.slice(2),count=Number(countArg)
if(!Number.isInteger(count)||count<1||count>16||!out?.endsWith('.png')||!fs.statSync(clip).isFile()||fs.existsSync(out)||fs.existsSync(out+'.json'))throw Error('Use local clip, new sheet.png, 1..16 frames')
const columns=Math.ceil(Math.sqrt(count)),rows=Math.ceil(count/columns)
const {status,stdout}=spawnSync('ffmpeg',['-nostdin','-v','error','-protocol_whitelist','file','-i',clip,'-vf','fps=30,scale=960:540:force_original_aspect_ratio=decrease,format=rgba,pad=960:540:(ow-iw)/2:(oh-ih)/2:color=black@0','-frames:v',String(count),'-f','rawvideo','-pix_fmt','rgba','-'],{maxBuffer:40*1024*1024})
const bytes=960*540*4
if(status!==0||stdout.length!==bytes*count)throw Error('Insufficient decoded frames')
const png=await sharp({create:{width:960*columns,height:540*rows,channels:4,background:'#00000000'}}).composite(Array.from({length:count},(_,i)=>({input:stdout.subarray(i*bytes,(i+1)*bytes),raw:{width:960,height:540,channels:4},left:i%columns*960,top:Math.floor(i/columns)*540}))).png().toBuffer()
fs.writeFileSync(out,png,{flag:'wx'})
fs.writeFileSync(out+'.json',JSON.stringify({columns,rows,holds:Array(count).fill(1)}),{flag:'wx'})
