import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync as exec} from 'node:child_process';
import {randomUUID,createHash} from 'node:crypto';
import {selectPose,stageBot} from './bot.mjs';
import {root,scene,launch} from '../../tools/browser.mjs';
const base=import.meta.dirname;
const [mode,folder,flag]=process.argv.slice(2);
assert(folder&&['init','plan','check','render'].includes(mode),'markiss init|plan|check|render projects/<id>');
const dir=path.resolve(folder);
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const write=(f,x)=>fs.writeFileSync(f,JSON.stringify(x,null,2)+'\n');
const board=dir+'/storyboard.json';
const types=['intro','explainer','comparison','fact','ending'];
const labRoot=root+'/assets/environments/markiss-lab/';
const lab=read(labRoot+'environment.json');
function locationOf(s){
 if(s.environment!=null&&s.environment!=='auto'){
  assert(Object.hasOwn(lab.backgrounds,s.environment),'Неизвестный фон '+s.environment);
  return s.environment;
 }
 if(s.type==='explainer'&&/эксперимент|опыт|микроскоп|пробир|колб|смеша|измер|нажм|кнопк/iu.test(s.title+' '+s.text))return 'workbench';
 return lab.defaults[s.type];
}
if(mode==='init'){
 fs.mkdirSync(dir);
 for(const d of ['src','images','audio','work','render'])fs.mkdirSync(dir+'/'+d);
 fs.cpSync(base+'/template',dir,{recursive:true});
 fs.copyFileSync(base+'/style.json',dir+'/style.json');
 const config=read(dir+'/config.json');
 config.output=path.basename(dir)+'-v1.mp4';write(dir+'/config.json',config);
 console.log(dir);process.exit(0);
}
const cfg=read(dir+'/config.json'),style=read(dir+'/style.json');
const {tempo,sound,render}=style,F=tempo.fps,R=render.audioRate;
const valid=(x,a,b)=>assert(Number.isFinite(x)&&x>=a&&x<=b,'Значение вне диапазона '+x);
assert(style.version==='markiss-lab-cartoon-v1'&&F===30&&R===48000&&render.width===1080&&render.height===1920);
if(cfg.duration!=null)valid(cfg.duration,tempo.min,tempo.max);
const two=i=>String(i+1).padStart(2,'0');
if(mode==='plan'){
 const lines=fs.readFileSync(dir+'/script.md','utf8').split(/\r?\n/).map(x=>x.trim()).filter(x=>x&&!x.startsWith('#'));
 assert(lines.length>=2,'Нужно минимум две сцены');
 const rows=lines.map((line,i)=>{
  let [type,title,text,...rest]=line.split('|').map(v=>v.trim());
  if(title===undefined){
   text=type;type=i===0?'intro':i===lines.length-1?'ending':'explainer';
   title=type==='ending'?style.ending.cta:text.split(/\s+/).slice(0,4).join(' ');
  }
  assert(types.includes(type)&&title&&text&&!rest.length,'Проверь строку '+line);
  const id=two(i);
  const asset=k=>fs.readdirSync(dir+'/images').sort().find(f=>f.split('.')[0]===k&&/\.(png|jpe?g|webp)$/i.test(f))||(type==='comparison'?k+'.png':null);
  return {type,title,text,image:asset(id),...(type==='comparison'?{second:asset(id+'b')}:{})};
 });
 if(read(board).length){
  assert(flag==='--replace','Сториборд уже заполнен. Для новой версии используй plan с --replace');
  fs.copyFileSync(board,dir+'/work/storyboard-'+randomUUID()+'.json');
 }
 for(const s of rows){
  s.pose='auto';s.suggestedPose=selectPose(s);
  s.environment='auto';s.suggestedEnvironment=locationOf(s);
 }
 write(board,rows);console.log(board,rows.length);process.exit(0);
}
const rows=read(board);
assert(rows.length>=2,'Сначала выполни plan');
assert(/^[\p{L}\d_-][\p{L}\d._-]*\.mp4$/u.test(cfg.output));
const out=root+'/results/'+cfg.output;
if(mode==='render')assert(!fs.existsSync(out),'Выбери новое имя MP4');
const work=fs.mkdtempSync(dir+'/work/markiss-');
console.log(work);
const ff=args=>exec('ffmpeg',['-nostdin','-v','error','-xerror',...args],{cwd:work,maxBuffer:32*1024*1024});
const probe=f=>JSON.parse(exec('ffprobe',['-v','error','-show_streams','-show_format','-of','json',f]));
function asset(folder,name){
 assert(typeof name==='string'&&path.basename(name)===name&&name!=='..');
 const f=dir+'/'+folder+'/'+name;
 assert(fs.existsSync(f)&&fs.lstatSync(f).isFile(),'Нужен файл '+f);return f;
}
const images={};
style.bot??=read(base+'/style.json').bot;
valid(style.bot.height,220,400);valid(style.bot.motion,0,1.3);
for(const [i,s] of rows.entries()){
 stageBot(s,work,images,style.bot);
 const id=locationOf(s),bg=lab.backgrounds[id];
 assert(bg,'Не определён фон');
 s.suggestedEnvironment=id;
 const camera={...read(base+'/style.json').camera,...style.camera,...s.camera};
 valid(camera.zoom,0,.15);valid(camera.pan,-60,60);valid(camera.depth,1,2);
 s.lab={id,file:bg.file,floor:bg.floor,lightOffset:bg.lightOffset,camera};
 if(!images[bg.file]){
  const bytes=fs.readFileSync(labRoot+bg.file);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),bg.sha256,'Изменён фон '+bg.file);
  fs.writeFileSync(work+'/'+bg.file,bytes);images[bg.file]=true;
 }
 if(s.botX!=null)valid(s.botX,235,825);
 if(s.type==='comparison')assert(s.image&&s.second,'Нужны два изображения для сравнения');
 assert(!s.foreground||s.image,'Для слоя карточки нужен image. Для лаборатории используй labLayer');
 s.suggestedPose=s.bot.pose;
 assert(types.includes(s.type)&&s.title?.trim()&&s.text?.trim()&&!/^\[/.test(s.text),'Заполни сцену '+two(i));
 if(s.type==='comparison')assert(s.second&&!s.foreground,'Для сравнения нужны image и second без foreground');
 for(const k of ['image','second','foreground','labLayer']){
  if(!s[k])continue;
  const file=asset('images',s[k]);
  if(k==='labLayer'){
   const [v]=probe(file).streams;
   assert(v.codec_name==='png'&&/^(rgba|ya)/.test(v.pix_fmt)&&v.width===bg.size[0]&&v.height===bg.size[1],'labLayer требует PNG с альфой 941×1672');
  }
  assert(/\.(png|jpe?g|webp)$/i.test(file));
  const dest=two(i)+'-'+k+path.extname(file);
  fs.copyFileSync(file,work+'/'+dest);s[k]=dest;images[dest]=true;
 }
}
const samples=f=>{
 const b=ff(['-i',f,'-vn','-ar',String(R),'-ac','1','-f','s16le','-']);
 assert(b.length>R/5&&b.some(v=>v!==0),'Пустая озвучка');return b;
};
let weights=[],audio,marks;
if(cfg.voice){
 audio=samples(asset('audio',cfg.voice));
 weights=rows.map(s=>s.text.length);
}else{
 const spec=style.narration??read(base+'/style.json').narration;
 const profile=read(root+'/'+spec.profile);
 assert(spec.engine===profile.engine&&profile.voice===spec.voice&&spec.voice==='am_fenrir');
 assert(rows.every(s=>!/[а-яё]/iu.test(s.text)),'Для Fenrir нужны английские реплики. Заголовки могут быть русскими.');
 const input=rows.map(s=>({...s,delivery:s.delivery??(s.type==='intro'?'bright':s.text.trim().endsWith('?')?'curious':s.type==='ending'?'excited':'plain')}));
 write(work+'/lines.json',input);
 exec(root+'/.cache/markiss-tts/bin/python',['-B',root+'/tools/markiss-voice/voice.py',spec.voice,work+'/lines.json',work+'/fenrir.wav','--speed',String(cfg.voiceSpeed??1),'--pitch',String(cfg.voicePitch??0)],{stdio:'inherit'});
 marks=read(work+'/fenrir.json').lines;
 audio=samples(work+'/fenrir.wav');
}
const natural=audio.length/(2*R);
const total=cfg.duration==null?Math.ceil(natural*F):Math.round(cfg.duration*F);
assert(total>=tempo.min*F&&total<=tempo.max*F,'Озвучка '+natural.toFixed(2)+' с. Подстрой текст или voiceSpeed под 30–45 с.');
const rate=cfg.duration==null?1:natural*F/total;
assert(rate>=tempo.minRate&&rate<=tempo.maxRate,'Длина речи '+(audio.length/(2*R)).toFixed(2)+' с. Скорректируй текст, темп или duration');
fs.writeFileSync(work+'/raw.pcm',audio);
const manual=cfg.voice&&rows.some(s=>s.start!=null);
assert(!manual||cfg.voice&&rows[0].start===0&&rows.every(s=>Number.isFinite(s.start)),'Для записи укажи start в секундах у всех сцен с нуля');
let sum=0;
const starts=rows.map((s,i)=>{
 if(marks)return Math.round(marks[i].start*F/rate);
 const start=manual?Math.round(s.start*F/rate):Math.round(total*sum/weights.reduce((a,b)=>a+b,0));
 sum+=weights[i];return start;
});
starts.push(total);
const catalog=read(root+'/library/sounds/catalog.json'),cues=[];
valid(style.captions.words,1,12);assert(Number.isInteger(style.captions.words));
for(const [i,s] of rows.entries()){
 s.at=starts[i];s.n=starts[i+1]-s.at;
 assert(s.n/F>=tempo.minScene&&s.n/F<=tempo.maxScene,'Сцена '+two(i)+' длится '+(s.n/F).toFixed(2)+' с. Измени разбивку');
 if(marks){
  const line=marks[i];
  s.words=line.words.map(({word,start})=>({word,at:Math.round(start*F/rate)-s.at}));
  s.speechEnd=Math.round(line.end*F/rate)-s.at;
  s.alignment=line.method;
  assert(s.words.every((w,j)=>w.at>=0&&w.at<s.speechEnd&&(!j||w.at>s.words[j-1].at)),'Слишком быстрая речь в сцене '+two(i));
 }else{
 const words=s.text.split(/\s+/);let count=0;
 const weights=words.map(w=>Math.max(3,w.length)),length=weights.reduce((a,b)=>a+b);
 s.words=words.map((word,j)=>{
  const at=Math.floor(count/length*s.n);
  count+=weights[j];return {word,at};
 });
 }
 const cue=s.cue===undefined?sound.cues[s.type]:s.cue;
 if(sound.effects&&cue){
  const [key,lead,db]=cue;
  const file=catalog.find(x=>x.file.endsWith('/'+key+'.mp3'))?.file;
  assert(file&&fs.existsSync(root+'/library/sounds/'+file),'Не найден эффект '+key);
  valid(db,-90,0);valid(lead,0,2);valid(sound.gainDb,-60,12);
  cues.push({file,at:Math.max(0,s.at/F+.22-lead),db:db+sound.gainDb});
 }
}
const data={style,rows,total,rate,images:Object.keys(images)};
write(work+'/timeline.json',data);write(work+'/cues.json',cues);
valid(sound.target,-30,-10);valid(sound.peak,-9,-1);
const len=total*R/F;
if(marks){
 const fit=rate===1?'':'atempo='+rate+',';
 ff(['-i','fenrir.wav','-af',fit+'pan=stereo|c0=0.707107*c0|c1=0.707107*c0,apad=whole_len='+len+',atrim=end_sample='+len,'-c:a','pcm_s24le','speech.wav']);
}else ff(['-f','s16le','-ar',String(R),'-ac','1','-i','raw.pcm','-af',
 'atempo='+rate+',highpass=f=75,acompressor=threshold=0.1:ratio=2,pan=stereo|c0=c0|c1=c0,loudnorm=I='+sound.target+':TP='+sound.peak+':LRA=6,aresample=48000,apad=whole_len='+len+',atrim=end_sample='+len,
 '-c:a','pcm_s24le','speech.wav']);
const args=['-i','speech.wav'],filters=[];
for(const [i,q] of cues.entries()){
 args.push('-i',root+'/library/sounds/'+q.file);
 filters.push('['+(i+1)+':a]aresample=48000,aformat=channel_layouts=stereo,atrim=duration=1.2,afade=out:st=0.9:d=0.3,volume='+q.db+'dB,adelay='+Math.round(q.at*1000)+':all=1[s'+i+']');
}
filters.push('[0:a]'+cues.map((_,i)=>'[s'+i+']').join('')+'amix=inputs='+(1+cues.length)+':normalize=0:duration=first,alimiter=limit=0.8:level=false:latency=true[a]');
ff([...args,'-filter_complex',filters.join(';'),'-map','[a]','-c:a','pcm_s24le','mix.wav']);
for(const lang of ['latin','cyrillic'])fs.copyFileSync(root+'/library/fonts/inter-'+lang+'-wght-normal.woff2',work+'/'+lang+'.woff2');
fs.copyFileSync(root+'/library/animations/shared/gsap.min.js',work+'/gsap.min.js');
fs.copyFileSync(base+'/scene.js',work+'/scene.js');
fs.writeFileSync(work+'/data.js','window.job='+JSON.stringify(data));
fs.writeFileSync(work+'/index.html',fs.readFileSync(base+'/index.html','utf8').replace('DURATION',String(total/F)));
const browser=await launch();
try{
 const {page,seek}=await scene(browser,work);
 await page.evaluate(()=>window.ready);
 for(const [i,s] of rows.entries()){
  for(const off of [0,Math.floor(s.n/2),s.n-1]){
   await seek((s.at+off)/F);
   if(off===Math.floor(s.n/2))await page.screenshot({path:work+'/frame-'+two(i)+'.jpg'});
  }
 }
 await page.evaluate(()=>window.validateText());
}finally{await browser.close()}
ff(['-start_number','1','-i','frame-%02d.jpg','-vf','scale=216:384,tile=4x3','review-%02d.jpg']);
console.log('План',total,'кадров. Проверены начало, середина и конец сцен:',rows.length,'эффектов:',cues.length);
if(mode==='render'){
 const name='markiss-picture-'+randomUUID()+'.mp4';
 exec(process.execPath,[root+'/tools/render.mjs',work,name,'30'],{stdio:'inherit'});
 const picture=root+'/results/'+name;
 ff(['-n','-i',picture,'-i','mix.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a',render.kbps+'k','-movflags','+faststart',out]);
 const info=probe(out),[v,a]=info.streams;
 write(work+'/export.json',info);
 assert(+v.nb_frames===total&&v.width===1080&&v.height===1920&&v.avg_frame_rate==='30/1'&&v.codec_name==='h264'&&a.codec_name==='aac'&&+a.sample_rate===R&&a.channels===2&&Math.abs(+a.duration-total/F)<.002&&v.start_time===a.start_time);
 ff(['-i',out,'-f','null','-']);
 fs.renameSync(picture,work+'/'+name);console.log(out);
}
