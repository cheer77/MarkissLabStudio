import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {z} from 'zod';
import { temporaryDir } from './storage.mjs';

const configSchema=z.strictObject({
  picture:z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_-]*\.mp4$/),
  pictureSHA256:z.string().regex(/^[a-f0-9]{64}$/),
  direction:z.record(z.string(),z.strictObject({
    profile:z.enum(['hook','narration','suspense','warmth','resolution']),
    emphasis:z.string().min(1).optional(),lead:z.number().nonnegative().optional(),
    pace:z.number().min(.8).max(1.2).optional()
  })).optional(),
  score:z.literal('rome').optional(),
  cues:z.array(z.tuple([z.string(),z.int().nonnegative(),z.enum(['paw','swish','air','bird','fire','wood','tap','cloth','inhale','step','whimper','crust','crumb','sniff','lick','chime']),z.number().min(-100).max(0),z.number().min(-1).max(1)])).optional()
});
export function audio(root,dir,{p,timeline},locale,name){
  if(!p.tracks.some(t=>t.locale===locale)||!name||!/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(name))
    throw Error('audio projects/<id> <locale> <new-basename>');
  const safe=f=>{if(fs.realpathSync(f)!==f)throw Error('Unexpected symlink '+f);return f};
  const config=configSchema.parse(JSON.parse(fs.readFileSync(safe(dir+'/src/audio.json'))));
  const temp=temporaryDir(dir), picture=temp+'/render/'+config.picture;
  safe(picture);
  const work=fs.mkdtempSync(temp+'/audio-');
  const cache=temp+'/lore-voice-cache';
  if(fs.existsSync(cache))safe(cache);
  fs.writeFileSync(work+'/request.json',JSON.stringify({project:p,timeline,config,locale,name}));
  console.log(work);
  execFileSync(root+'/.cache/markiss-tts/bin/python',['-B',import.meta.dirname+'/audio/pipeline.py',work],{stdio:'inherit'});
}
