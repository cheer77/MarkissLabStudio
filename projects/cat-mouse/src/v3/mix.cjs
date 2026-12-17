const A=require('../../../../core/adventure/index.cjs'),{events}=require('./events.cjs')
const fs=require('node:fs'),{execFileSync:exec}=require('node:child_process')
const cues=[]
for(let e of events){
 let time=e.time-18
 cues.push({...e,time,gain:e.sound==='boing'?.19:.4})
 if(e.kind==='impact'||e.kind==='dust')cues.push({time:time-.19,sound:e.kind==='dust'?'swish':'whip',pan:e.pan,gain:.21,pitch:.85+.25*e.force,seed:e.frame})
 if(e.kind==='impact'&&e.force>.76)cues.push({time:time+.017,sound:'heavy',pan:e.pan,gain:.18,pitch:1.55,seed:e.frame})
}
for(let time of [1.32,2.1,3.21,3.85,4.76,5.63])cues.push({time,sound:'spin',gain:.22,pan:.39,pitch:1.2-time*.06})
for(let time of [3.25,4.1,5.28,7.36,8.52,10.48,11.44,12.76,16.02,18.05])cues.push({time,sound:'swish',gain:.24,pitch:.84})
for(let time of [3.82,7.41,10.61,18.28])cues.push({time,sound:'grunt',gain:.17,pitch:.93+time*.009})
const fx=A.sound(cues,22)
const raw=exec('ffmpeg',['-v','error','-i','../../audio/V2-score.wav','-f','f32le','-'],{maxBuffer:12000000})
const music=new Float32Array(raw.buffer,raw.byteOffset,fx.length)
let mix=new Float32Array(fx.length)
for(let i=0;i<mix.length;i++){
 let v=fx[i]+music[i]*.95
 for(let [lag,weight] of [[4200,.12],[10032,.072],[17664,.048]])if(i>lag)v+=fx[(i-lag)^1]*weight
 mix[i]=.68*Math.tanh(v*2.15)*Math.min(1,i/4000,(mix.length-i)/10400)
}
exec('ffmpeg',['-v','error','-n','-f','f32le','-ac','2','-ar','48000','-i','-','../../audio/combatV3master.wav'],{input:Buffer.from(mix.buffer)})
