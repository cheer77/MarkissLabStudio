// Each finalized shot is a self-contained, validated H.264 file. No audio in the key.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {execFileSync:run}=require('node:child_process')
const {plan,camera}=require('./core/motion.cjs'),story=require('./src/story.json'),shots=require('./src/shots.cjs')
const hash=b=>crypto.createHash('sha256').update(b).digest('hex')
function inspect(file,w,h,frames,fps){
 const meta=JSON.parse(run('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=nb_frames,width,height,r_frame_rate,duration','-of','json',file])).streams[0]
 if(!meta||+meta.nb_frames!==frames||meta.width!==w||meta.height!==h||meta.r_frame_rate!==fps+'/1'||Math.abs(+meta.duration-frames/fps)>.001)throw Error('Broken segment '+file)
}
function main(){
 const [mode,w,f,root,out]=process.argv.slice(2)
 if(!out||fs.existsSync(out))throw Error('cache.cjs <portrait|wide> <width> <fps> <cache dir> <new picture path>')
 const width=+w,fps=+f,tl=plan(story.shots,fps)
 const {height}=camera(mode,width,shots[tl.list[0].name])
 const rootPath=path.resolve(root)
 fs.mkdirSync(rootPath,{recursive:true})
 const source=['picture.sh','core/motion.cjs','src/film.cjs','src/cast.json'].map(p=>hash(fs.readFileSync(path.join(__dirname,p))))
 const backend=[require('@napi-rs/canvas/package.json').version,process.platform,process.arch,run('ffmpeg',['-version'],{encoding:'utf8'}).split('\n')[0],process.env.PHASE10_CACHE_REVISION||'']
 let log='ffconcat version 1.0\n',hits=0
 const job=fs.mkdtempSync(path.join(rootPath,'job-'))
 for(const cut of tl.list){
  // Absolute time affects water and acting. A preceding trim can invalidate a later shot.
  const key=hash(JSON.stringify([source,backend,cut.name,cut.start,cut.end,cut.seconds,mode,width,fps,shots[cut.name][mode]]))
  const file=path.join(rootPath,key+'.mp4'),sum=file+'.sha256'
  let valid=false
  if(fs.existsSync(file)&&fs.existsSync(sum)){
   try{
    if(fs.readFileSync(sum,'utf8')===hash(fs.readFileSync(file))){
      inspect(file,width,height,cut.end-cut.start,fps);valid=true
    }
   }catch{}
  }
  if(!valid){
   const work=path.join(job,key+'.mp4')
   run('bash',[path.join(__dirname,'picture.sh'),mode,w,f,work,''+cut.start,''+(cut.end-cut.start)],{stdio:'inherit'})
   inspect(work,width,height,cut.end-cut.start,fps)
   fs.writeFileSync(work+'.sha256',hash(fs.readFileSync(work)))
   fs.renameSync(work,file);fs.renameSync(work+'.sha256',sum)
  }else hits++
  const duration=(Math.round(1e6*cut.end/fps)-Math.round(1e6*cut.start/fps))/1e6
  log+='file ../'+key+'.mp4\nduration '+duration.toFixed(6)+'\n'
 }
 const list=path.join(job,'index.ffconcat')
 fs.writeFileSync(list,log)
 const temp=path.join(job,'picture.mp4')
 run('ffmpeg',['-v','error','-nostdin','-n','-f','concat','-safe','0','-i',list,'-c','copy','-movflags','+faststart',temp],{stdio:'inherit'})
 inspect(temp,width,height,tl.frames,fps)
 fs.copyFileSync(temp,out,fs.constants.COPYFILE_EXCL)
 fs.unlinkSync(temp)
 console.log(JSON.stringify({hits,segments:tl.list.length,frames:tl.frames}))
}
main()
