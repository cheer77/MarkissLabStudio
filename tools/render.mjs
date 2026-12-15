// Adapted from reels-animation-library/tools/render.mjs. Frame-accurate offline GSAP capture.
import {spawn} from 'node:child_process';
import {pipeline} from 'node:stream/promises';
import path from 'node:path';
import fs from 'node:fs';
import {scene,launch,root} from './browser.mjs';
const [dir,requestedOut,f='30',s='1',start='0',end]=process.argv.slice(2);
if(!dir || !requestedOut?.endsWith('.mp4')) throw Error('render <scene> <output.mp4> [fps scale from to]');
const out=path.join(root,'results',path.basename(requestedOut));
const fps=+f,scale=+s,from=+start;
if(!(Number.isInteger(fps)&&fps>0&&scale>0&&Number.isInteger(540*scale)&&Number.isInteger(960*scale))) throw Error('Invalid fps or scale');
if(fs.existsSync(out)) throw Error('Output already exists: '+out);
const browser=await launch();
const tmp=out+'.'+process.pid+'.mp4';
try {
  const {page,seek,duration}=await scene(browser,dir,scale);
  const to=end===undefined?duration:+end,n=Math.round((to-from)*fps);
  if(!(from>=0&&to<=duration&&n>0)) throw Error('Invalid range');
  const args=['-v','error','-n','-f','image2pipe','-framerate',f,'-c:v','png','-i','pipe:0'];
  const manifest=path.join(dir,'sfx.json');
  const cues=fs.existsSync(manifest)?JSON.parse(fs.readFileSync(manifest)):[];
  const fx=cues.map(({file,at,db},i)=>{
    const source=path.resolve(root,'library/sounds',file);
    if(!source.startsWith(path.join(root,'library/sounds/'))||!fs.existsSync(source)||!Number.isFinite(at)||at<0||!Number.isFinite(db)) throw Error(file);
    args.push('-i',source);
    return '['+(i+1)+':a]aresample=48000,aformat=channel_layouts=stereo,volume='+db+'dB,adelay='+Math.round(at*1000)+':all=1[a'+i+']';
  });
  if(fx.length){
    fx.push('anullsrc=r=48000:cl=stereo:d='+to+'[bed]');
    const mix='[bed]'+cues.map((_,i)=>'[a'+i+']').join('')+'amix=inputs='+fx.length+':duration=first:normalize=0,atrim=start='+from+':duration='+n/fps+',asetpts=PTS-STARTPTS,alimiter=limit=0.88:level=false:latency=true[a]';
    args.push('-filter_complex',[...fx,mix].join(';'),'-map','0:v','-map','[a]','-c:a','aac','-b:a','192k');
  }
fs.mkdirSync(path.dirname(out),{recursive:true});
  const ff=spawn('ffmpeg',[...args,'-c:v','libx264','-threads','4','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',tmp],{stdio:['pipe','inherit','inherit']});
  const done=new Promise((resolve,reject)=>{
    ff.once('error',reject);
    ff.once('close',code=>code===0?resolve():reject(Error('ffmpeg exit '+code)));
  });
  const cdp=await page.context().newCDPSession(page);
  async function* frames(){
    for(let i=0;i<n;i++){
      await seek(from+i/fps);
      yield Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png',optimizeForSpeed:true})).data,'base64');
    }
  }
  await Promise.all([done,pipeline(frames(),ff.stdin)]);
  fs.linkSync(tmp,out); // Never overwrite existing exports.
  console.log(out,n,'frames',cues.length,'cues');
} finally {await browser.close();fs.rmSync(tmp,{force:true});}
