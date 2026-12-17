import fs from 'node:fs';
import {createHash,randomUUID} from 'node:crypto';
import {execFileSync,spawn} from 'node:child_process';
import {pipeline} from 'node:stream/promises';
import {launch,root} from '../browser.mjs';
import {digest} from './graph.mjs';
import sharp from 'sharp';
import { temporaryDir } from './storage.mjs';

const read=f=>fs.readFileSync(f,'utf8');
const write=(f,x)=>fs.writeFileSync(f,JSON.stringify(x,null,2),{flag:'wx'});
const scripts=[root+'/library/animations/hybrid.js',root+'/library/animations/performance.js',root+'/library/animations/direction.js',root+'/library/animations/turns.js',root+'/library/animations/acting.js',root+'/library/animations/shared/gsap.min.js',...['motion.js','stage.js'].map(x=>import.meta.dirname+'/'+x)];
const ff=(...args)=>execFileSync('ffmpeg',['-v','error','-xerror','-nostdin','-n',...args],{stdio:'inherit'});
function directory(f){
  if(!fs.existsSync(f))fs.mkdirSync(f);
  if(fs.realpathSync(f)!==f)throw Error('Unsafe output directory '+f);
  return f;
}
async function sha(file){
  const hash=createHash('sha256');
  for await(const buf of fs.createReadStream(file))hash.update(buf);
  return hash.digest('hex');
}
export async function cached(folder,key,frames){
  try{
    if(fs.realpathSync(folder)!==folder)return;
    const r=JSON.parse(read(folder+'/complete.json'));
    const file=folder+'/video.mkv';
    if(r.key===key&&r.frames===frames&&fs.realpathSync(file)===file&&await sha(file)===r.sha256)return r;
  }catch(e){if(e.code!=='ENOENT'&&!(e instanceof SyntaxError))throw e}
}
function verify(file,p,frames){
  const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_streams','-of','json',file]));
  const v=probe.streams[0];
  if(v.width!==p.width||v.height!==p.height||v.r_frame_rate!=='30/1'||+v.nb_read_frames!==frames)
    throw Error('Segment mismatch '+file);
}
export function options(args){
  const o={workers:1,codec:'ffv1'};
  for(const arg of args){
    const [key,value]=arg.split('=');
    if(!/^--(workers=[12]|codec=(ffv1|h264)|scene=[\w.-]+|out=[\w-]+\.mp4|audio=[a-zA-Z][\w.-]*)$/.test(arg))
      throw Error('Invalid render option '+arg);
    o[key.slice(2)]=key==='--workers'?Number(value):value;
  }
  if(o.scene&&(o.out||o.audio))throw Error('Scene mode only emits MKV');
  return o;
}
async function capture(dir,p,scene,browser,tmp,codec){
  const page=await browser.newPage({viewport:{width:p.width,height:p.height},offline:true,serviceWorkers:'block'});
  const faults=[],timings=[];
  try{
    const characters=p.characters.filter(ch=>scene.shots.some(s=>s.cast.includes(ch.id)));
    const ids=new Set([...scene.shots.flatMap(s=>s.layers),...characters.flatMap(ch=>ch.assets)]);
    const files=p.assets.filter(a=>ids.has(a.id));
    page.on('pageerror',e=>faults.push(e.message));
    await page.route('**/*',async r=>{
      const url=new URL(r.request().url());
      if(url.origin==='https://lore.invalid'){
        if(url.pathname==='/')return r.fulfill({contentType:'text/html',body:
          '<style>*{margin:0;overflow:hidden}canvas{display:block}</style><canvas width="'+p.width+'" height="'+p.height+'"></canvas>'});
        const a=files.find(a=>'/'+a.id===url.pathname);
        if(a){
          try{
            const input=fs.readFileSync(dir+'/'+a.path);
            if(createHash('sha256').update(input).digest('hex')!==a.sha256)throw Error('Asset changed');
            const body=await sharp(input).rotate().png().toBuffer();
            return await r.fulfill({contentType:'image/png',body});
          }catch(e){faults.push(e.message)}
        }
      }
      faults.push('Blocked '+url.origin);return r.abort();
    });
    await page.goto('https://lore.invalid/');
    for(const path of scripts)await page.addScriptTag({path});
    await page.evaluate(data=>window.prepare(data),{scene,files:[...ids],characters,seed:p.seed});
    const frame=i=>page.evaluate(n=>{window.draw(n);return document.querySelector('canvas').toDataURL().split(',')[1]},i);
    const sample=Math.floor(scene.frames*.57);
    const reference=await frame(sample);
    await frame(0);
    if(reference!==await frame(sample))throw Error('Unstable seek '+scene.id);
    const encoder=codec==='ffv1'?['-c:v','ffv1','-level','3','-pix_fmt','bgr0']:
      ['-c:v','libx264','-preset','veryfast','-crf','14','-pix_fmt','yuv420p','-flags','+cgop'];
    const child=spawn('ffmpeg',['-v','error','-xerror','-n','-f','image2pipe','-framerate','30','-c:v','png','-i','-',
      ...encoder,'-threads','3',tmp+'/video.mkv'],{stdio:['pipe','ignore','inherit']});
    const done=new Promise((res,rej)=>{
      child.on('error',rej);child.on('close',code=>code===0?res():rej(Error('Encoder exit '+code)));
    });
    async function* frames(){
      for(let i=0;i<scene.frames;i++){
        const start=performance.now();
        const png=await frame(i);
        if(i===sample&&png!==reference)throw Error('Seek mismatch');
        if(faults.length)throw Error(faults.join(','));
        yield Buffer.from(png,'base64');
        timings.push(performance.now()-start);
      }
    }
    try{await Promise.all([done,pipeline(frames(),child.stdin)])}
    catch(e){child.kill();throw e}
    timings.sort((a,b)=>a-b);
    return {p50:timings[Math.floor(scene.frames*.5)],p95:timings[Math.floor(scene.frames*.95)],
      seek:true,requestsBlocked:faults.length,assets:ids.size};
  }finally{await page.close()}
}
export async function render(dir,{p,timeline,jobs},args){
  const o=options(args),start=performance.now();
  const work=directory(temporaryDir(dir)),cache=directory(work+'/scene-cache');
  const log=fs.mkdtempSync(work+'/render-');
  const scenes=p.chapters.flatMap(c=>c.scenes).filter(s=>!o.scene||o.scene===s.id);
  if(!scenes.length||scenes.some(s=>s.shots.some(q=>!q.stage)))throw Error('Missing scene or stage');
  const audio=o.audio&&p.assets.find(a=>a.kind==='audio'&&a.id===o.audio);
  if(o.audio&&!audio)throw Error('Unknown audio asset');
  const output=directory(work+'/render')+'/'+(o.out??dir.split('/').pop()+'-'+randomUUID()+'.mp4');
  if(!o.scene&&fs.existsSync(output))throw Error('Output already exists');
  const browser=await launch();
  const rows=[];
  try{
    const runtime=digest([scripts.map(read),read(import.meta.filename),sharp.versions,process.platform,process.arch,
      browser.version(),execFileSync('ffmpeg',['-version']).toString(),o.codec]);
    let cursor=0;
    async function worker(){
      while(cursor<scenes.length){
        const index=cursor++,scene=scenes[index],began=performance.now();
        const key=digest([runtime,jobs.find(j=>j.id==='scene/'+scene.id).key]);
        const folder=cache+'/'+key;
        let receipt=await cached(folder,key,scene.frames);
        const hit=!!receipt;
        if(!hit){
          const tmp=fs.mkdtempSync(cache+'/.partial-');
          const stats=await capture(dir,p,scene,browser,tmp,o.codec);
          const file=tmp+'/video.mkv';
          verify(file,p,scene.frames);
          receipt={...stats,key,frames:scene.frames,bytes:fs.statSync(file).size,sha256:await sha(file)};
          write(tmp+'/complete.json',receipt);
          if(fs.existsSync(folder)){
            if(!await cached(folder,key,scene.frames))fs.renameSync(folder,folder+'.invalid-'+randomUUID());
          }
          if(!fs.existsSync(folder))fs.renameSync(tmp,folder);
        }
        const seconds=(performance.now()-began)/1000;
        rows[index]={...receipt,id:scene.id,hit,seconds,fps:hit?null:scene.frames/seconds};
        console.log(scene.id,hit?'hit':'built',seconds.toFixed(2),folder+'/video.mkv');
      }
    }
    const workers=await Promise.allSettled(Array.from({length:o.workers},worker));
    for(const w of workers)if(w.status==='rejected')throw w.reason;
  }finally{await browser.close()}
  if(!o.scene){
    // Rebuild timestamps on the integer frame grid, independent of Matroska rounding.
    const list=log+'/segments.txt';
    fs.writeFileSync(list,rows.map(r=>"file '../scene-cache/"+r.key+"/video.mkv'").join('\n')+'\n');
    const tmp=log+'/picture.partial';
    const sound=audio?['-i',dir+'/'+audio.path,'-af','aresample=48000,apad,atrim=end_sample='+timeline.samples,
      '-ac','2','-c:a','aac','-b:a','192k']:[];
    ff('-f','concat','-safe','0','-i',list,...sound,'-vf','setpts=N/(30*TB),scale=out_color_matrix=bt709,format=yuv420p',
      '-r','30','-c:v','libx264','-threads','4','-preset','veryfast','-crf','16','-colorspace','bt709',
      '-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart','-f','mp4',tmp);
    verify(tmp,p,timeline.frames);
    ff('-i',tmp,'-f','null','-');
    fs.linkSync(tmp,output);
    console.log(output);
  }
  write(log+'/metrics.json',{...o,rows,seconds:(performance.now()-start)/1000});
  console.log(log+'/metrics.json');
}
