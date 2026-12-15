const sharp=require('sharp');
async function components(file,threshold){
const {data,info:{width:w,height:h}}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const tags=new Int32Array(w*h),queue=new Int32Array(w*h),parts=[];
let id=0;
for(let i=0;i<tags.length;i++){
 if(tags[i]||data[i*4+3]<threshold)continue;
 id++;let l=w,r=0,t=h,b=0,k=1;
 queue[0]=i;tags[i]=id;
 for(let j=0;j<k;j++){
  const p=queue[j],x=p%w,y=Math.floor(p/w);
  l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
  for(const n of [p-1,p+1,p-w,p+w,p-w-1,p-w+1,p+w-1,p+w+1])if(!tags[n]&&data[n*4+3]>=threshold){tags[n]=id;queue[k++]=n}
 }
 parts.push({id,l,t,r,b,k})
}
return {parts,tags,data,w,h}
}
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=__dirname,src=root+'/src/images/',out=root+'/images/';
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const read=f=>JSON.parse(fs.readFileSync(root+'/../../assets/'+f));
const bot=read('characters/markiss-lab-bot/character.json'),env=read('environments/markiss-lab/environment.json'),voice=read('voices/markiss-lab-bot/voice.json');
const assets=root+'/../../assets/';
for(const p of Object.values(bot.poses))assert.equal(sha(assets+'characters/markiss-lab-bot/'+p.file),p.sha256);
for(const p of Object.values(env.backgrounds))assert.equal(sha(assets+'environments/markiss-lab/'+p.file),p.sha256);
assert.equal(sha(assets+'voices/markiss-lab-bot/'+voice.reference.file),voice.reference.sha256);
const catalog={preset:'markiss-lab-cartoon-v1',host:bot.name,poses:Object.keys(bot.poses),environments:Object.keys(env.backgrounds),voice:voice.voice,sourceRoot:'src/images',originals:[],sprites:[],layers:[]};
const sources={
 'city-zero-gravity':['Город с парящими людьми и предметами. Общий план.',null],
 earth:['Земля на фоне звёзд. Космический план.',null],
 'ocean-atmosphere':['Побережье, дети, капли и атмосфера. Общий план.',null],
 books:['Стопка из трёх книг. Книги перекрывают друг друга.',['books']],
 'coffee-mug':['Жёлтая кружка с кофе.',['coffee-mug']],
 pencils:['Веер из пяти карандашей с перекрытием.',['pencils']],
 'lab-tools':['Лабораторные принадлежности и капля из пипетки.',['flask','beaker','test-tube-rack','microscope','pipette','goggles','burner','petri-dish','pipette-drop','screwdriver','wrench','atom','magnet']],
 'water-droplets':['Десять капель разных форм.',Array.from({length:10},(_,i)=>'drop-'+String(i+1).padStart(2,'0'))]
};
const labels=['Колба','Мерный стакан','Штатив с тремя пробирками','Микроскоп','Пипетка','Защитные очки','Горелка с пламенем','Чашка Петри','Капля из пипетки','Отвёртка','Гаечный ключ','Модель атома','Магнит'];
const drops=['вытянутая справа','маленькая сверху','овальная слева','крупная центральная','наклонная слева','круглая справа','нижняя слева','малая справа','приплюснутая снизу','маленькая снизу'];
function readOriginals(){return JSON.parse(fs.readFileSync(root+'/catalog.json','utf8')).originals}
async function main(){
 const missing=readOriginals().filter(o=>!fs.existsSync(src+o.file)||sha(src+o.file)!==o.sha256);
 assert(!missing.length,'Проверьте оригиналы в src/images/ до пересборки: '+missing.map(o=>o.file).join(', '));
 const tiles=[];
 for(const [name,[description,names]] of Object.entries(sources)){
  const file=(names?'objects/':'backgrounds/')+name+'.png',f=src+file;
  const {width,height,hasAlpha}=await sharp(f).metadata();
  const entry={file,description,width,height,hasAlpha,sha256:sha(f)};
  catalog.originals.push(entry);
  if(!names){await sharp(f).stats();fs.copyFileSync(f,out+name+'.png',fs.constants.COPYFILE_EXCL);assert.equal(sha(out+name+'.png'),entry.sha256);continue}
  const {parts,tags,data,w,h}=await components(f,64);
  assert.equal(parts.length,names.length);
  entry.clearPixels=0;entry.partialPixels=0;
  let front=[];
  for(let i=0;i<tags.length;i++){
   const a=data[4*i+3];if(!a)entry.clearPixels++;else if(a<255)entry.partialPixels++;
   if(tags[i]&&(!tags[i-1]||!tags[i+1]||!tags[i-w]||!tags[i+w]))front.push(i);
  }
  for(let pass=0;pass<4;pass++){
   const next=[];
   for(const p of front)for(const n of [p-1,p+1,p-w,p+w,p-w-1,p-w+1,p+w-1,p+w+1]){
    if(!tags[n]&&data[n*4+3]>3){tags[n]=tags[p];next.push(n)}
   }
   front=next
  }
  for(const [j,{id,l,t,r,b}] of parts.entries()){
   const key=names[j],x=l-10,y=t-10,W=r-l+21,H=b-t+21;
   assert(x>=0&&y>=0&&x+W<=w&&y+H<=h);
   const buf=Buffer.alloc(W*H*4);
   for(let v=0;v<H;v++)for(let u=0;u<W;u++){
    const p=(v+y)*w+u+x;
    if(tags[p]===id)data.copy(buf,(v*W+u)*4,p*4,p*4+4)
   }
   const dst=out+key+'.png';
   assert(!fs.existsSync(dst));
   await sharp(buf,{raw:{width:W,height:H,channels:4}}).png().toFile(dst);
   assert((await sharp(dst).raw().toBuffer()).equals(buf));
   const label=name==='lab-tools'?labels[j]:name==='water-droplets'?'Капля — '+drops[j]:description;
   catalog.sprites.push({key,label,source:file,file:'images/'+key+'.png',sourceRect:[x,y,W,H],anchor:[.5,.5]});
   const bg=tiles.length%2?'#fff5d5':'#25334f';
   tiles.push({input:await sharp(dst).resize(156,152,{fit:'contain',background:bg}).flatten({background:bg}).png().toBuffer(),left:tiles.length%6*156,top:Math.floor(tiles.length/6)*152})
  }
 }
 await sharp({create:{width:936,height:760,channels:3,background:'#25334f'}}).composite(tiles).png().toFile(root+'/objects-preview.png');
 const layers={
 'lab-far':[['atom',620,478,116],['magnet',280,603,107],['flask',731,700,110]],
 'lab-near':[['goggles',93,710,216],['wrench',651,871,161],['pipette',309,454,76],['pipette-drop',304,593,24]],
 'water-far':[['drop-02',225,510,66],['drop-06',675,591,98],['drop-08',439,666,46],['drop-10',760,799,65]],
 'water-near':[['drop-03',78,651,199],['drop-04',621,460,182],['drop-07',305,508,100],['drop-09',584,915,235]]
 };
 for(const [key,items] of Object.entries(layers)){
  const overlays=[];
  for(const [id,left,top,width] of items){
   const image=sharp(out+id+'.png'),meta=await image.metadata();assert(width<=meta.width);
   overlays.push({input:await image.resize(width).png().toBuffer(),left,top})
  }
  const layer=out+key+'.png';
  await sharp({create:{width:941,height:1672,channels:4,background:'#00000000'}}).composite(overlays).png().toFile(layer);
  const m=await sharp(layer).metadata();assert(m.hasAlpha&&m.width===941&&m.height===1672);
  catalog.layers.push({file:'images/'+key+'.png',items});
  const bg=key.startsWith('lab')?'workbench':'main';
  await sharp(assets+'environments/markiss-lab/'+env.backgrounds[bg].file).composite([{input:layer}]).png().toFile(root+'/work/'+key+'.png')
 }
 for(const s of catalog.originals)assert.equal(sha(src+s.file),s.sha256);
 fs.writeFileSync(root+'/catalog.json',JSON.stringify(catalog,null,2));
 const md=['# Markiss Lab 001 · What If Gravity Disappeared for 5 Seconds?','', 'Профиль — '+catalog.preset+' · '+bot.name+' · Kokoro '+voice.voice+'.','', '[Паспорт материалов и координаты](catalog.json) · [Проверочный лист](objects-preview.png)','', '## Оригиналы','',...catalog.originals.map(o=>'- ['+o.file+']('+catalog.sourceRoot+'/'+o.file+') · '+o.width+'×'+o.height+' · '+o.description),'','## Независимые PNG','',...catalog.sprites.map(o=>'- ['+o.key+']('+o.file+') · '+o.sourceRect.slice(2).join('×')+' · '+o.label),'','## Параллакс','',...catalog.layers.map(o=>'- ['+o.file+']('+o.file+') · '+o.items.map(i=>i[0]).join(', ')),'','Слои RGBA 941×1672. В labLayer укажи имя файла без images/. Для workbench подготовлены lab-far и lab-near, для main — water-far и water-near. Штатный пресет принимает один labLayer за сцену. Для одновременного движения нескольких планов потребуется отдельная проектная композиция.','', 'sourceRect хранит x, y, ширину и высоту в пикселях исходного листа. Поворот и движение задаются отдельно. Фоны сведены в один план. Для вертикального кадра используй их целиком, квадратная карточка обрежет края. Голос и Бот подключаются из пресета.'];
 fs.writeFileSync(root+'/CATALOG.md',md.join('\n')+'\n')
}
main().catch(e=>{console.error(e);process.exitCode=1})

