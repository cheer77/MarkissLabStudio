import {launch,scene,root} from './browser.mjs';
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
const base=root+'/library/animations/';
const catalog=JSON.parse(fs.readFileSync(base+'catalog.json'));
const browser=await launch();
const report=[];
try{
  for(const {id,dur} of catalog){
    try{
      const {page,seek,duration}=await scene(browser,base+id,0.25);
      if(Math.abs(duration-dur)>.001 || !fs.existsSync(base+id+'/preview.mp4')) throw Error('duration or preview');
      for(const pct of [.1,.5,.9]) await seek(duration*pct);
      await page.close();
      const lint=spawnSync(process.execPath,[root+'/tools/hf.mjs','lint',base+id],{encoding:'utf8'});
      report.push({id,duration,lint:lint.status,log:lint.stdout+lint.stderr});
      if(lint.status)console.log(id,lint.stdout.slice(0,200));
    }catch(e){console.error(id,e.message);report.push({id,error:e.message})}
  }
}finally{await browser.close()}
fs.writeFileSync(root+'/reports/scenes.json',JSON.stringify(report,null,2));
console.log(report.length,'scenes');
if(report.some(x=>x.error||x.lint!==0))process.exitCode=1;
