import {chromium} from 'playwright';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
export const root = path.resolve(import.meta.dirname,'..');
const shell=path.join(root,'.cache/browser/chrome-headless-shell-mac-arm64/chrome-headless-shell');
export const executablePath=process.env.MOTION_CHROMIUM || (existsSync(shell)?shell:undefined);
export const launch=()=>chromium.launch({executablePath,args:['--disable-gpu','--disable-dev-shm-usage','--disable-threaded-animation','--disable-threaded-scrolling','--run-all-compositor-stages-before-draw','--force-color-profile=srgb']});
export async function scene(browser,dir,scale=1){
  const page=await browser.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:scale,offline:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('requestfailed',r=>errors.push(r.url()));
  await page.route(/^https?:/,r=>r.abort());
  await page.goto(pathToFileURL(path.resolve(dir,'index.html')).href);
  const duration=await page.evaluate(async()=>{
    document.body.getBoundingClientRect();
    await document.fonts.ready;
    const el=document.querySelector('[data-composition-id="main"]');
    if(!window.__timelines?.main?.paused() || el?.offsetWidth!==1080 || el.offsetHeight!==1920) throw Error('Invalid timeline or size');
    return Number(el.dataset.duration);
  });
  async function seek(t){
    await page.evaluate(time=>{window.__timelines.main.seek(time,false); document.body.getBoundingClientRect()},t);
    if(errors.length) throw Error(errors.join('\n'));
  }
  await seek(0);
  return {page,seek,duration};
}
