// Optional local browser integration check. No video or external HTTP.
import assert from 'node:assert/strict';
import {launch,root} from '../browser.mjs';
import {stage} from './stage-schema.mjs';
const browser=await launch();
try{
 const page=await browser.newPage({offline:true});
 await page.setContent('<canvas width="480" height="270"></canvas>');
 for(const path of [root+'/library/animations/hybrid.js',root+'/library/animations/performance.js',root+'/library/animations/turns.js',root+'/library/animations/acting.js',root+'/library/animations/shared/gsap.min.js',import.meta.dirname+'/motion.js',import.meta.dirname+'/stage.js'])
   await page.addScriptTag({path});
 const spec=stage.parse({
   performances:[[{frame:0,x:450,y:360,view:1},{frame:59,x:462,y:360,view:1}]],
   sprites:[{plane:'character',target:'hero',x:.5,y:.5,size:.65,depth:1,mask:'arch',shadow:.7,enter:4,exit:5,idle:1,react:16,wind:2}],
   effects:['snow','rain','fire','smoke','wind','dust','route','clock'].map(type=>({
     type,x:.45,y:.6,size:.33,count:10,points:[{x:0,y:0},{x:1,y:.3}]
   })),night:.35
 });
 const results=await page.evaluate(async spec=>{
   const results=[];
   for(const transition of ['fade','wipe','iris','cut']){
     const shot={stage:{...spec,transition},animation:[],camera:{x:.5,y:.5,zoom:1,shake:1},in:0,out:60};
     const data={scene:{frames:60,shots:[shot]},seed:3,characters:[],files:['hero']};
     const image=document.createElement('canvas');
     image.width=120;image.height=90;
     const c=image.getContext('2d');c.fillStyle='orange';c.fillRect(0,0,120,90);
     const url=image.toDataURL();
     const src=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
     Object.defineProperty(HTMLImageElement.prototype,'src',{...src,set(){src.set.call(this,url)}});
     try{await window.prepare(data)}finally{Object.defineProperty(HTMLImageElement.prototype,'src',src)}
     const pixels=f=>{draw(f);return document.querySelector('canvas').toDataURL()};
     const first=pixels(8), later=pixels(39);
     results.push([first===pixels(8),later!==first]);
   }
   return results;
 },spec);
 assert(results.every(([stable,moving])=>stable&&moving));
 console.log('Offline seek and motion OK',results.length,'transitions');
}finally{await browser.close()}
