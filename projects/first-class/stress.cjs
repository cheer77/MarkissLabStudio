// Exercise 21,600 direct evaluations through the renderer. Repeated scenes; no editorial claims.
const {init,frame}=require('./src/film.cjs'), base=require('./src/story.json')
const {once}=require('node:events')
const script={shots:[]}
for(let n=0;n<22;n++)script.shots.push(...base.shots)
script.shots.push(...base.shots.slice(0,2),['hurry',.7,'End of technical run'])
const fps=30,tl=init('wide',640,fps,script)
if(tl.frames!==21600)throw Error('Expect 12 minutes')
;(async()=>{
 const begin=performance.now()
 let peak=0
 for(let i=0;i<tl.frames;i++){
  if(!process.stdout.write(frame(i).data()))await once(process.stdout,'drain')
  if(i%300===0){const rss=process.memoryUsage().rss;peak=Math.max(peak,rss);if(i%1800===0)console.error(i,Math.round(rss/1048576),'MiB')}
 }
 console.error(JSON.stringify({frames:tl.frames,shots:tl.list.length,seconds:tl.seconds,sampledNodeRSSMiB:peak/1048576,renderSeconds:(performance.now()-begin)/1000}))
})()
