// Inputs are individual mono or stereo WAVs, unpadded. Slots are measured, never cut.
const fs=require('node:fs'),path=require('node:path'),{execFileSync:run}=require('node:child_process')
const story=require("./story.json"),lines=story.lines
const ff=(args)=>run('ffmpeg',['-hide_banner','-nostdin','-v','error',...args],{maxBuffer:24*1024*1024})
const sr=48000, n=Math.round(require("../core/motion.cjs").plan(story.shots,60).seconds*sr);
const slots=new Float32Array(n),gain=new Float32Array(n).fill(1)
const voiceDir=process.argv[2],out=process.argv[3]
if(!voiceDir||!out)throw Error('voice.cjs <dir with 01.wav ... 06.wav> <work dir>')
const fmt=(t)=>new Date(Math.round(t*1000)).toISOString().slice(11,23).replace('.',',')
let subs=''
for (let [i,l] of lines.entries()) {
 const file=path.join(voiceDir,l.id+'.wav')
 const raw=ff(['-i',file,'-ac','1','-ar','48000','-af','highpass=f=70,equalizer=f=2900:t=q:w=1.3:g=1.1,acompressor=threshold=0.11:ratio=2:attack=7:release=90','-f','f32le','-'])
 const f=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4)
 const dur=f.length/sr, start=Math.round(l.at*sr),end=start+f.length;
 if (dur>l.until-l.at+.001)throw Error(l.id+' exceeds its slot by '+(dur-l.until+l.at).toFixed(3)+'s. Rerecord or retime the take.')
 let tot=0,peak=0;for(let v of f){tot+=v*v;peak=Math.max(peak,Math.abs(v))}
 const rms=Math.sqrt(tot/f.length)
 if (!f.length || !rms)throw Error('Empty take '+l.id)
 let amp=Math.min(.718/peak,.148/rms)
 for(let j=0;j<f.length;j++)slots[start+j]=amp*f[j]*Math.min(1,j/220,(f.length-j)/360)
 for(let j=Math.max(0,start-6200);j<Math.min(n,end+14100);j++){
 let q=Math.min(1,1+(j-start)/6200,1+(end-j)/14100)
 gain[j]=Math.min(gain[j],.52-.334*q*q*(3-2*q))
 }
 let to=Math.min(l.until,Math.max(l.at+1.05,end/sr+.12))
 subs+=String(i+1)+'\n'+fmt(l.at)+' --> '+fmt(to)+'\n'+l.line+'\n\n'
 console.log(l.id,dur.toFixed(3)+'s',fmt(l.at),fmt(to))
}
const me=run(process.execPath,[path.join(__dirname,'audio.cjs')],{maxBuffer:n*5})
const mix=Buffer.alloc(me.length)
for(let i=0;i<n;i++)for(let ch=0;ch<2;ch++){
 const j=4*i+2*ch
 let voice=slots[i],bed=me.readInt16LE(j)/32768*gain[i];
 mix.writeInt16LE(Math.round(28600*Math.tanh((voice+bed)*1.17)),j)
}
fs.writeFileSync(path.join(out,'ME.pcm'),me)
fs.writeFileSync(path.join(out,'mix.pcm'),mix)
fs.writeFileSync(path.join(out,'en.srt'),subs)
