// Half-open 48 kHz sample intervals; tails cross cuts without restarting envelopes.
import fs from 'node:fs'
import {createRequire} from 'node:module'
import {execFileSync as exec} from 'node:child_process'
import {digest} from '../../tools/lore/graph.mjs'
import {schedule,editionPaths} from './adventure.mjs'
const rate=48000,require=createRequire(import.meta.url)
export function block(start,end,score){
 if(!Number.isInteger(start)||!Number.isInteger(end)||start>=end)throw Error('Sample range')
 const n=end-start,L=new Float32Array(n),R=new Float32Array(n)
 for(const {at,duration,pan=0,wave} of score){
   const a=Math.round(at*rate),length=Math.round(duration*rate)
   if(a>=end||a+length<=start)continue
   const l=Math.sqrt(1-pan),r=Math.sqrt(1+pan)
   for(let j=Math.max(a,start);j<Math.min(end,a+length);j++){
     const i=j-a,v=wave(i/rate,i/length,i)*Math.min(1,i/96,(length-i)/192)
     L[j-start]+=l*v;R[j-start]+=r*v
   }
 }
 const buf=Buffer.alloc(n*4)
 for(let j=0;j<n;j++){
   buf.writeInt16LE(Math.round(27200*Math.tanh(L[j])),4*j)
   buf.writeInt16LE(Math.round(27200*Math.tanh(R[j])),4*j+2)
 }
 return buf
}
export function audioTrial(dir,mode,w,fps,basename){
 if(!/^[a-zA-Z0-9_-]+$/.test(basename))throw Error('Trial name')
 const {src,temp,storyFile,boardFile}=editionPaths(dir)
 const picture=temp+'/'+basename+'.mp4',out=temp+'/'+basename+'-sound.mp4'
 const tl=schedule(require(src+storyFile),require(src+boardFile),mode,+w,+fps)
 if(tl.lines.length)throw Error('M&E only. Use separate narration pass.')
 const revision=JSON.parse(fs.readFileSync(picture+'.json')).revision
 const plan=JSON.parse(fs.readFileSync(temp+'/checks/'+revision+'/plan'))
 if(digest(plan)!==digest(tl))throw Error('Stale plan')
 const job=fs.mkdtempSync(temp+'/music-'),pcm=job+'/score.pcm',fd=fs.openSync(pcm,'wx')
 const score=require(src+'score.cjs')
 const events=score(tl),gain=score.gainDb??0
 if(!Number.isFinite(gain))throw Error('Invalid score gain')
 try{
   for(const scene of tl.list){
     for(let i=scene.startSample;i<scene.endSample;i+=rate*5){
       fs.writeFileSync(fd,block(i,Math.min(scene.endSample,i+rate*5),events))
     }
   }
 }finally{fs.closeSync(fd)}
 if(fs.statSync(pcm).size!==tl.samples*4)throw Error('PCM clock')
 exec('ffmpeg',['-v','error','-n','-i',picture,'-f','s16le','-ar','48000','-ac','2','-i',pcm,'-map','0:v','-map','1:a','-c:v','copy','-af','volume='+gain+'dB','-c:a','aac','-b:a','224k','-metadata:s:a:0','language=zxx','-movflags','+faststart',out])
 console.log(out,tl.samples,process.resourceUsage().maxRSS)
}
