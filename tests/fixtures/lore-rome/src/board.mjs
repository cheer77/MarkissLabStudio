import fs from 'node:fs';
import {createHash} from 'node:crypto';
const base=import.meta.dirname+'/../';
const read=f=>JSON.parse(fs.readFileSync(base+f));
const p=read('src/project.json');
const {lines}=read('audio/narration.json');
const poses=['sleep','alert','grin'].flatMap(x=>[x,x+'Shut']);
p.assets=[...fs.readdirSync(base+'images').filter(f=>f.endsWith('.png')).map(f=>'images/'+f),'audio/narration.wav'].map(path=>({
 id:path.split('/')[1].split('.')[0],kind:path.startsWith('images')?'image':'audio',path,
 source:path.endsWith('wav')?'local Kokoro am_fenrir':'src/paint.mjs',rights:'Markiss Lab preview',
 sha256:createHash('sha256').update(fs.readFileSync(base+path)).digest('hex')
}));
p.characters=[{id:'nico',name:'Nico',design:'Black curls, flour on cheek, turquoise tunic and brass bulla',assets:poses}];
const back=(target,depth=.4,plane='background',size=1.08)=>({target,plane,x:.5,y:.5,size,depth,fit:'cover'});
const baker=(m,size,x,y,extra={})=>({target:'nico',plane:'character',size,x,y,depth:1,idle:.85,
 poses:[{frame:0,image:m,closed:m+'Shut'}],...extra});
const bread=(x,y,size)=>({target:'bread',plane:'foreground',x,y,size,depth:1.15,shadow:.65});
const effect=(type,x,y,size,count)=>({type,x,y,size,count});
const dust=effect('dust',.5,.5,1.9,54);
const fire=effect('fire',.647,.746,.335,30);
const channel=(target,property,...keys)=>({target,property,keys:keys.map(([frame,value])=>({frame,value}))});
const cam=(x=.5,y=.5,zoom=1,to)=>({x,y,zoom,to});
const room=back('bakery',.32),bench=back('bench',1.25,'foreground');
const cuts=[0,82,168,260,336,430,516];
const names=['city','hearth','sleepy','duty','loaf','temptation'];
const shot=(i,action,sprites,camera,effects,animation=[],strength=.2)=>({
 id:'p'+i,in:0,out:cuts[i+1]-cuts[i],action,camera,animation,
 layers:sprites.map(s=>s.target).filter(t=>t!=='nico'),cast:sprites.some(s=>s.target==='nico')?['nico']:[],
 stage:{sprites,effects,light:{x:i===0?.73:.65,y:i===0?.32:.56,color:'#ff963d',strength,end:strength*.65}}});
const shots=[
 shot(0,'Sunrise over the amphitheatre',[back('dawn',.15),back('forum',.68,'midground'),back('terrace',1.5,'foreground',1.13)],cam(.466,.5,1,cam(.535,.5,1)),[dust],[],.32),
 shot(1,'Oven flares behind the counter',[room,bench],cam(),[fire,dust],[],.38),
 shot(2,'Nico struggles to keep his eyes open',[room,baker('sleep',.94,.34,.556,{blink:[16,20,24,28,32,66]}),bench],cam(),[fire,dust],
 [channel('nico','rotation',[0,0],[27,8],[51,-1],[91,2]),channel('nico','y',[0,.556],[28,.603],[51,.556])]),
 shot(3,'An idea wakes him up',[room,baker('sleep',1.48,.46,.74,{blink:[8,12,56],react:16,poses:[{frame:0,image:'sleep',closed:'sleepShut'},{frame:16,image:'alert',closed:'alertShut'}]})],cam(.5,.5,1.03),[dust],
 [channel('nico','y',[0,.79],[14,.8],[24,.706],[42,.74])],.14),
 shot(4,'The steaming prize',[room,bench,bread(.5,.72,.48)],cam(.5,.535,1.13),[effect('smoke',.5,.49,.42,24),dust],
 [channel('bread','x',[0,.83],[21,.492],[29,.5]),channel('bread','y',[0,.73],[19,.73],[29,.72])],.22),
 shot(5,'The guard is also the thief',[room,baker('alert',1.04,.308,.59,{blink:[11,15,61],react:18,poses:[{frame:0,image:'alert',closed:'alertShut'},{frame:18,image:'grin',closed:'grinShut'}]}),bench,bread(.61,.8,.29)],
 {...cam(.5,.5,1.09),track:'nico'},[effect('smoke',.61,.7,.27,12),dust],
 [channel('nico','x',[0,.308],[22,.308],[62,.37]),channel('nico','y',[0,.59],[25,.59],[62,.67]),
 channel('nico','rotation',[0,0],[32,2],[63,12])],.17)
];
p.chapters=[{id:'dawn',title:'What If You Were Born in Ancient Rome?',in:0,out:516,scenes:shots.map((s,i)=>({id:names[i],frames:s.out,shots:[s]}))}];
p.script=lines.map((l,i)=>({id:'q'+i,scene:names[i],text:l.text,inSample:Math.round(l.start*48000)-cuts[i]*1600,outSample:Math.round(l.end*48000)-cuts[i]*1600}));
p.tracks[0].subtitles=lines.map((l,i)=>({line:'q'+i,text:l.text,inSample:Math.round(l.start*48000),outSample:Math.round(l.end*48000)}));
fs.writeFileSync(base+'src/project.json',JSON.stringify(p,null,2)+'\n');
