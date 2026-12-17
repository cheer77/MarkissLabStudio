import fs from 'node:fs'
import path from 'node:path'
import {execFileSync as exec} from 'node:child_process'
import {root} from '../../tools/lore/storage.mjs'
import {adventure,editionPaths,schedule} from './adventure.mjs'
import {audioTrial} from './adventure-audio.mjs'
const read=f=>JSON.parse(fs.readFileSync(f))
function init(dir,mode){
 if(!['wide','portrait'].includes(mode))throw Error('Choose wide or portrait')
 const id=path.basename(dir)
 if(fs.realpathSync(path.dirname(dir))!==root+'/projects')throw Error('Unexpected parent')
 fs.mkdirSync(dir)
 for(const f of ['src','images','audio','work','render'])fs.mkdirSync(dir+'/'+f)
 const save=(file,data)=>fs.writeFileSync(dir+'/src/'+file,JSON.stringify(data,null,2)+'\n',{flag:'wx'})
 save('adventure.json',{stage:'scene.cjs',story:'story.json',board:'board.json',profile:mode==='wide'?'review':'short'})
 save('cast.json',{pilot:{color:'#ff9d38'}})
 save('story.json',{id,title:id,shots:[['arrival',2,'A courier arrives']],lines:[]})
 save('board.json',{shots:{arrival:{[mode]:[0,0,1],focus:'Courier',change:'Touch down'}},art:[],events:[]})
 fs.writeFileSync(dir+'/src/scene.cjs',`exports.create=({cast,motion})=>(ctx,s)=>{
 ctx.fillStyle='#153358'
 ctx.fillRect(-720,-720,1440,1440)
 ctx.translate(-160+320*motion.smooth(s.u),-motion.leap(s.u,130))
 ctx.fillStyle=cast.pilot.color
 ctx.beginPath();ctx.roundRect(-58,-54,116,92,22);ctx.fill()
 ctx.fillStyle='#102242';ctx.fillRect(-36,-30,79,30)
 ctx.fillStyle='#62fff4';for(const x of [-16,21])ctx.fillRect(x,-25,9,16)
}\n`,{flag:'wx'})
}
export async function dispatch(dir,args,usage){
 const [op,mode,w,fps,take]=args
 if(op==='init'&&args.length===2)return init(dir,mode)
 if(fs.realpathSync(dir)!==dir||fs.realpathSync(dir+'/src')!==dir+'/src')throw Error('Unexpected project path')
 if(args.length!==(['render','score','voice'].includes(op)?5:4))throw Error(usage)
 if(op==='score')return audioTrial(dir,mode,w,fps,take)
 if(op!=='voice')return adventure(dir,args)
 if(!/^[a-zA-Z0-9_-]+$/.test(take))throw Error('Invalid take')
 const {src,temp,storyFile,boardFile}=editionPaths(dir)
 const picture=temp+'/'+take+'.mp4',out=temp+'/'+take+'-fenrir.mp4'
 const tl=schedule(read(src+storyFile),read(src+boardFile),mode,+w,+fps)
 const {revision,range}=read(picture+'.json')
 if(range)throw Error('Voice requires a complete timeline')
 if(!/^[a-f0-9]{64}$/.test(revision)||JSON.stringify(read(temp+'/checks/'+revision+'/plan'))!==JSON.stringify(tl)||!tl.lines.length)throw Error('Missing speech or stale timeline')
 if(fs.existsSync(out)||fs.existsSync(out.replace(/mp4$/,'en.srt')))throw Error('Choose a new take')
 const job=fs.mkdtempSync(temp+'/voice-')
 const run=(file,...params)=>exec(root+'/.cache/markiss-tts/bin/python',['-B',import.meta.dirname+'/'+file,src,job,...params],{stdio:'inherit'})
 run('voice.py');run('mix.py',picture,out)
}
