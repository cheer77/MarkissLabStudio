import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { compile } from './compile.mjs';
import { presetFile, presets } from './presets.mjs';
import { digest } from './graph.mjs';
import { temporaryDir, resultDir, publication } from './storage.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const projectArg=/^(?:projects|tests\/fixtures)\/[a-zA-Z0-9][a-zA-Z0-9_-]*$/;
const initArg=/^projects\/[a-zA-Z0-9][a-zA-Z0-9_-]*$/;
const usage = 'npm run lore -- init projects/<id> <' + presets.join('|') +
  '> | plan|validate|check|render|publish projects/<id> | audio projects/<id> <locale> <new-basename>' +
  ' | adventure projects/<id> validate|plan|check|render|score wide|portrait width fps [trial-name]' +
  ' | cels projects/<id> validate|plan|check|render [trial-name]';
function safe(file) {
  if (fs.realpathSync(file) !== file) throw Error('Unexpected link: ' + file);
  return file;
}
function read(file) {
  return JSON.parse(fs.readFileSync(safe(file), 'utf8'));
}
function write(file, value) {
  fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n', { flag: 'wx' });
}
export async function inspect(dir) {
  const p = read(dir + '/src/project.json');
  const result = compile(p);
  for (const a of p.assets) {
    const file = safe(dir + '/' + a.path);
    if (!fs.statSync(file).isFile()) throw Error('Expected file: ' + a.id);
    const hash = createHash('sha256');
    for await (const chunk of fs.createReadStream(file)) hash.update(chunk);
    if (hash.digest('hex') !== a.sha256) throw Error('Hash mismatch: ' + a.id);
  }
  return { p, ...result };
}
function draft(p, dir) {
  const rows = p.chapters.flatMap(c => c.scenes.map(s => ({
    ...s, chapter: c.id, lines: p.script.filter(l => l.scene === s.id)
  })));
  const manual = dir + '/src/board.json';
  const previous = fs.existsSync(manual) ? read(manual) : [];
  if (!Array.isArray(previous) || previous.some(s => !s?.id) ||
      new Set(previous.map(s => s.id)).size !== previous.length)
    throw Error('Expected board.json array with unique IDs');
  const old = new Map(previous.map(s => [s.id, digest(s)]));
  const diff = { added: [], changed: [], removed: [] };
  for (const row of rows) {
    if (!old.has(row.id)) diff.added.push(row.id);
    else if (old.get(row.id) !== digest(row)) diff.changed.push(row.id);
    old.delete(row.id);
  }
  diff.removed = [...old.keys()];
  return { rows, diff };
}
import {beforeFinal,stages} from './review.mjs'
export async function main(args) {
  const [command, folder, name] = args;
  if(command==='adventure'){
    if(!initArg.test(folder)||args.length!==(['render','score'].includes(name)?7:6))throw Error(usage);
    if(name==='score'){
      const {audioTrial}=await import('./adventure-audio.mjs');
      return audioTrial(safe(root+'/'+folder),...args.slice(3));
    }
    const {adventure}=await import('./adventure.mjs');
    return adventure(safe(root+'/'+folder),args.slice(2));
  }
  if(command==='cels'){
    if(!projectArg.test(folder)||args.length!==(name==='render'?4:3))throw Error('cels projects/<id> validate|plan|check|render [trial-name]');
    const {trial}=await import('./cel-trial.mjs');
    return trial(safe(root+'/'+folder),name,args[3]);
  }
  if (command === '--help') return console.log(usage);
  if(command==='audio'){
    if(args.length!==4||!projectArg.test(folder))throw Error(usage);
    const dir=safe(root+'/'+folder);
    const {audio}=await import('./audio.mjs');
    return audio(root,dir,await inspect(dir),args[2],args[3]);
  }
  if(command==='render'){
    if(!projectArg.test(folder))throw Error(usage);
    const dir=safe(root+'/'+folder);
    beforeFinal(dir);
    const {render}=await import('./render.mjs');
    return render(dir,await inspect(dir),args.slice(2));
  }
  if(command==='publish'){
    if(!projectArg.test(folder))throw Error(usage);
    const dir=safe(root+'/'+folder), temp=temporaryDir(dir), cfg=publication(dir,folder);
    const renderDir=temp+'/render';
    const files=fs.existsSync(renderDir)?fs.readdirSync(renderDir).filter(f=>f.endsWith('.mp4')).sort():[];
    if(files.length!==1)throw Error('Ожидался один MP4 в '+renderDir);
    const target=resultDir(dir,cfg.title||folder), source=renderDir+'/'+files[0], out=target+'/'+files[0];
    if(fs.existsSync(out))throw Error('Output already exists: '+out);
    fs.copyFileSync(source,out);
    for(const f of fs.readdirSync(renderDir).filter(x=>/\.srt$|^youtube\.md$|\.(png|jpe?g)$/i.test(x)))fs.copyFileSync(renderDir+'/'+f,target+'/'+f);
    fs.rmSync(temp,{recursive:true,force:true});
    return console.log(out);
  }
  if (!['init','validate','check','plan'].includes(command) ||
      args.length !== (command === 'init' ? 3 : 2) ||
      !(command==='init'?initArg:projectArg).test(folder)) throw Error(usage);
  const dir = root + '/' + folder;
  safe(root + '/projects');
  if (command === 'init') {
    const p = presetFile(name, 'template.json');
    if (name !== p.presetId) throw Error('Template mismatch');
    compile(p);
    fs.mkdirSync(dir);
    for (const sub of ['src','images','audio','work','render']) fs.mkdirSync(dir + '/' + sub);
    write(dir + '/src/project.json', p);
    write(dir+'/src/review.json',Object.fromEntries(stages.map(name=>[name,{status:'pending',evidence:'',issues:[]}])));
    write(dir + '/src/publication.json', { title: folder });
    return console.log('Created', folder, name);
  }
  safe(dir);
  const { p, timeline, jobs } = await inspect(dir);
  console.log(p.presetId, timeline.frames, 'frames,', timeline.samples, 'samples,', jobs.length, 'jobs');
  if (command === 'validate') return;
  const board = command === 'plan' && draft(p, dir);
  if (!fs.existsSync(dir + '/work')) fs.mkdirSync(dir + '/work');
    const output = fs.mkdtempSync(temporaryDir(dir) + '/lore-');
  write(output + '/timeline.json', timeline);
  write(output + '/jobs.json', jobs);
  if (board) {
    write(output + '/board.draft.json', board.rows);
    write(output + '/diff.json', board.diff);
  }
  console.log(path.relative(root, output));
}
main(process.argv.slice(2)).catch(error => {
  console.error(error.issues?.map(i => i.path.join('.') + ': ' + i.message).join('\n') ?? error.message);
  process.exitCode = 1;
});
