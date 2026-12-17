import fs from 'node:fs'
import path from 'node:path'
import {createRequire} from 'node:module'
import {spawn,execFileSync as exec} from 'node:child_process'
import {pipeline} from 'node:stream/promises'
import {createHash,randomUUID} from 'node:crypto'
import {z} from 'zod'
import {createCanvas} from '@napi-rs/canvas'
import motion from './motion.cjs'
import {root,temporaryDir} from '../../tools/lore/storage.mjs'
import {digest} from '../../tools/lore/graph.mjs'
const read=f=>fs.readFileSync(f,'utf8'),json=f=>JSON.parse(read(f))
const require=createRequire(import.meta.url)
const id=z.string().regex(/^[a-zA-Z0-9_-]+$/),time=z.number().nonnegative()
const script=z.object({id,title:z.string(),shots:z.array(z.tuple([id,time.positive(),z.string().min(1)] )).nonempty(),
 lines:z.array(z.object({id,at:time,until:time,line:z.string().min(1)})).default([])})
const camera=z.tuple([z.number(),z.number(),z.number().positive()])
const row=z.object({wide:camera.optional(),portrait:camera.optional(),focus:z.string().min(1),change:z.string().min(1)})
const event=z.object({id,at:time,kind:z.enum(['sound','contact','event']),sound:id.optional()})
const board=z.object({shots:z.record(id,row),events:z.array(event),art:z.array(z.string().regex(/^[a-zA-Z0-9_-]+\.(cjs|json)$/))})
export function schedule(input,layout,mode,width,fps){
 const story=script.parse(input),b=board.parse(layout)
 if(![30,60].includes(fps))throw Error('Expected 30/60')
 const tl=motion.plan(story.shots,fps)
 const seen=new Set(), unique=k=>{if(seen.has(k))throw Error('Duplicate '+k);seen.add(k)}
 const samples=tl.frames*48000/fps
 let last=0
 const lines=story.lines.map(l=>{
   unique(l.id)
   if(l.at<last||l.until<=l.at||l.until>tl.seconds)throw Error('Voice window '+l.id)
   last=l.until
   return {...l,start:Math.round(l.at*48000),end:Math.round(l.until*48000)}
 })
 const events=b.events.map(e=>{
   unique(e.id)
   if(e.at>=tl.seconds)throw Error('Event beyond end')
   return {...e,frame:Math.min(tl.frames-1,Math.round(e.at*fps)),sample:Math.round(e.at*48000)}
 })
 const list=tl.list.map(s=>{
   unique(s.name)
   const r=b.shots[s.name]
   if(!r?.[mode])throw Error('Missing framing '+s.name)
   return {...s,...r,camera:motion.camera(mode,width,r),startSample:s.start*48000/fps,endSample:s.end*48000/fps,
    events:events.filter(e=>e.frame>=s.start&&e.frame<s.end),lines:lines.filter(l=>l.start<s.end*48000/fps&&l.end>s.start*48000/fps)}
 })
 if(Object.keys(b.shots).length!==list.length)throw Error('Stale board')
 return {...tl,list,samples,lines,events,art:b.art,mode,width,height:list[0].camera.height,
   cues:Object.fromEntries(events.map(e=>[e.id,e.at]))}
}
const sha=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const write=(f,v)=>fs.writeFileSync(f,JSON.stringify(v,null,2),{flag:'wx'})
function folder(dir){
 fs.mkdirSync(dir,{recursive:true})
 if(fs.realpathSync(dir)!==dir)throw Error('Unsafe path '+dir)
 return dir
}
function probe(file,w,h,fps,n){
 const s=JSON.parse(exec('ffprobe',['-v','error','-select_streams','v','-show_streams','-of','json',file])).streams[0]
 if(!s||s.width!==w||s.height!==h||+s.nb_frames!==n||s.r_frame_rate!==fps+'/1'||Math.abs(+s.duration-n/fps)>.001)throw Error('Segment mismatch '+file)
}
export function shotKey(signature,shot){
 const {camera,start,end,name,events}=shot
 return digest([signature,camera,start,end,name,shot.seconds,events.filter(e=>e.kind!=='sound').map(({id,at})=>[id,at])])
}
async function encode(file,tl,shot,draw){
 const ff=spawn('ffmpeg',['-v','error','-n','-f','rawvideo','-pix_fmt','rgba','-s',tl.width+'x'+tl.height,'-framerate',String(tl.fps),'-i','-','-an','-c:v','libx264','-preset','veryfast','-threads','5','-crf','16','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-video_track_timescale','60000',file],{stdio:['pipe','ignore','inherit']})
 const done=new Promise((res,rej)=>{ff.once('close',v=>v?rej(Error('encoder '+v)):res());ff.on('error',rej)})
 async function* frames(){
   for(let i=shot.start;i<shot.end;i++)yield Buffer.from(draw(i).data())
 }
 await Promise.all([pipeline(frames(),ff.stdin),done])
}
// Editions keep the pilot, its cache and its source files available.
export function editionPaths(dir){
 const src=dir+'/src/',edition=process.env.LORE_ADVENTURE_EDITION
 if(!edition&&(!fs.existsSync(src+'adventure.json')||fs.existsSync(src+'stage.cjs')))return {src,temp:temporaryDir(dir),stageFile:'stage.cjs',boardFile:'board.json',storyFile:'story.json'}
 if(edition==='phase102'||!edition){
   const file=z.string().regex(/^[a-zA-Z0-9_-]+[.](json|cjs)$/)
   const m=z.object({stage:file,board:file,story:file,profile:id}).parse(json(src+'adventure.json'))
   return {src,temp:folder(temporaryDir(dir)+'/phase102'),stageFile:m.stage,boardFile:m.board,storyFile:m.story,profile:m.profile}
 }
 if(edition!=='phase101')throw Error('Unknown Adventure edition')
 const select=(base,ext)=>fs.existsSync(src+base+'101.'+ext)?base+'101.'+ext:base+'.'+ext
 return {src,temp:folder(temporaryDir(dir)+'/'+edition),stageFile:'stage101.cjs',boardFile:select('board','json'),storyFile:select('story','json')}
}
export async function adventure(dir,[command,mode='wide',w='1920',rate='30',name]){
 const begin=performance.now(),{src,temp,stageFile,boardFile,storyFile,profile}=editionPaths(dir),folderId=path.basename(dir)
 const story=json(src+storyFile),layout=json(src+boardFile)
 if(story.id!==folderId)throw Error('ID mismatch')
 const tl=schedule(story,layout,mode,+w,+rate)
 if(profile!==undefined){
   const preset=json(root+'/core/adventure/profiles.json')[profile]
   if(!preset||!preset.modes.includes(mode)||tl.seconds>preset.max||tl.seconds<(preset.min||0))throw Error('Adventure profile mismatch')
 }
 const cache=folder(temp+'/segments')
 const art=[stageFile,'cast.json',...tl.art].map(a=>src+a)
 for(const file of art)if(fs.realpathSync(file)!==file)throw Error('Unsafe asset')
 const signature=[process.version,process.arch,process.platform,require('@napi-rs/canvas/package.json').version,
   exec('ffmpeg',['-version']).toString().split('\n')[0],process.env.LORE_FONT_REV||'',tl.fps,mode,tl.events.filter(e=>e.kind!=='sound').map(e=>[e.id,e.at]),
   tl.list.map(s=>[s.start,s.end,s.camera]),
   ...[import.meta.filename,root+'/core/adventure/motion.cjs',...art,...(profile?fs.readdirSync(root+'/core/adventure').filter(f=>/\.(cjs|json)$/.test(f)).sort().map(f=>root+'/core/adventure/'+f):[])].map(sha)]
 const revision=digest([tl,signature,profile??'legacy'])
 const dirCheck=folder(temp+'/checks/'+revision)
 const save=(file,v)=>{if(!fs.existsSync(file))write(file,v)}
 const expect=file=>{if(!fs.existsSync(dirCheck+'/'+file))throw Error('Run '+file+' first')}
 console.log(folderId,mode,tl.frames,'frames',tl.samples,'samples',revision.slice(0,10))
 if(command==='validate')return save(dirCheck+'/validate',{revision})
 expect('validate')
 if(command==='plan')return save(dirCheck+'/plan',tl)
 expect('plan')
 const canvas=createCanvas(tl.width,tl.height)
 const stage=require(src+stageFile)
 const drawStage=stage.create({canvas,tl,motion,cast:json(src+'cast.json'),temp})
 const draw=i=>{
   const s=tl.at(i),shot=tl.list[s.index],ctx=canvas.getContext('2d')
   ctx.save()
   const {w,h,scale,cx,cy,zoom}=shot.camera
   ctx.scale(scale,scale);ctx.translate(w/2,h/2);ctx.scale(zoom,zoom);ctx.translate(-cx,-cy)
   const result=drawStage(ctx,s,shot.camera)
   ctx.restore()
   return result||canvas
 }
 if(command==='check'){
   const frames=tl.list.flatMap(s=>[s.start,Math.floor((s.start+s.end)/2),s.end-1])
   const sheet=createCanvas(3*320,tl.list.length*180)
   const hash=i=>createHash('sha256').update(draw(i).data()).digest('hex')
   const hashes=frames.map((i,j)=>{
     const h=hash(i),v=mode==='wide'?320:101
     sheet.getContext('2d').drawImage(draw(i),j%3*320+(320-v)/2,Math.floor(j/3)*180,v,180)
     return h
   })
   for(let j=frames.length-1;j>=0;j--)if(hash(frames[j])!==hashes[j])throw Error('Non-repeatable frame '+frames[j])
   if(!fs.existsSync(dirCheck+'/board.jpg'))fs.writeFileSync(dirCheck+'/board.jpg',sheet.toBuffer('image/jpeg',90),{flag:'wx'})
   return save(dirCheck+'/check',{frames,hashes})
 }
 expect('check')
 if(command!=='render'||!/^([a-zA-Z0-9_-]+)$/.test(name||''))throw Error('Expected new trial name')
 const out=temp+'/'+name+'.mp4'
 if(fs.existsSync(out))throw Error('Exists '+out)
 let hits=0,log='ffconcat version 1.0\n'
 const job=fs.mkdtempSync(temp+'/job-')
 const range=process.env.LORE_ADVENTURE_RANGE
 const shots=selectShots(tl,range)
 for(const shot of shots){
   const key=shotKey(signature,shot),file=cache+'/'+key+'.mp4',receipt=file+'.sha256'
   let ok=false
   if(fs.existsSync(file)&&fs.existsSync(receipt)&&sha(file)===read(receipt)){
     try{probe(file,+w,tl.height,+rate,shot.end-shot.start);ok=true}catch{}
   }
   if(!ok){
     const tmp=job+'/'+key+'.mp4'
     await encode(tmp,tl,shot,draw)
     probe(tmp,+w,tl.height,+rate,shot.end-shot.start)
     for(const f of [file,receipt])if(fs.existsSync(f))fs.renameSync(f,job+'/'+path.basename(f)+'.replaced')
     fs.renameSync(tmp,file)
     fs.writeFileSync(receipt,sha(file),{flag:'wx'})
   }else hits++
   log+='file ../segments/'+key+'.mp4\nduration '+((Math.round(1e6*shot.end/tl.fps)-Math.round(1e6*shot.start/tl.fps))/1e6).toFixed(6)+'\n'
   console.log(shot.name,ok?'hit':'built',key.slice(0,10))
 }
 fs.writeFileSync(job+'/list',log)
 exec('ffmpeg',['-v','error','-nostdin','-n','-f','concat','-safe','0','-i',job+'/list','-c:v','copy','-movflags','+faststart',job+'/picture.mp4'])
 probe(job+'/picture.mp4',+w,tl.height,+rate,shots.at(-1).end-shots[0].start)
 fs.copyFileSync(job+'/picture.mp4',out,fs.constants.COPYFILE_EXCL)
 const stats={revision,hits,total:shots.length,...(range?{range}:{}),seconds:(performance.now()-begin)/1000,nodePeakKiB:process.resourceUsage().maxRSS,bytes:fs.statSync(out).size}
 write(out+'.json',stats);console.log(stats)
}

// Preview whole shots against the full plan so they can be reused by the master.
export function selectShots(tl,range){
 if(!range)return tl.list
 if(!/^\d+-\d+$/.test(range))throw Error('Expected first-end frames')
 const [a,b]=range.split('-').map(Number)
 const list=tl.list.filter(s=>s.start>=a&&s.end<=b)
 if(list[0]?.start!==a||list.at(-1)?.end!==b)throw Error('Range must match shot boundaries')
 return list
}
