const A=require('../../core/adventure/index.cjs'),{execFileSync:ff}=require('node:child_process')
const take=process.argv[2]||'grid03'
if(!/^[a-zA-Z0-9_-]+$/.test(take))throw Error('take')
const cues=[26,28].map(t=>({time:t+1.4,sound:'fall',gain:.28}))
for(let i=0;i<15;i++){
 cues.push({time:i*2,sound:'pop',pitch:.8+.07*(i%4),gain:.13})
 cues.push({time:i*2+.78,sound:i<9?'swish':'whip',pitch:.75+.1*(i%4),gain:.26})
 if(i>=9)cues.push({time:i*2+1,sound:['light','heavy','kick'][i%3],gain:.31})
}
for(let t of [30,31.33,32.66,34,35.33,36.66,38])cues.push({time:t+.43,sound:t===34?'draw':'spin',gain:.18},{time:t+.67,sound:t===38?'steel':'light',gain:.23})
for(let i=0;i<8;i++){
 const time=i<4?40:42
 cues.push({time,sound:'draw',gain:.065},{time:time+.36,sound:'arrow',gain:.06},
 {time:time+.86,sound:A.surfaces[Object.keys(A.surfaces)[i]][3],pan:i%2?.64:-.64,gain:.21,pitch:1+.16*i})
}
ff('ffmpeg',['-n','-v','error','-i','../../temporary/movement-library/phase102/'+take+'.mp4','-f','f32le','-ar','48000','-ac','2','-i','-','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',process.argv[3]||'Movement Library Preview.mp4'],{input:Buffer.from(A.sound(cues,44).buffer)})
