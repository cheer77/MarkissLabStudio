import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {compile} from './compile.mjs';
import {options,cached} from './render.mjs';
import {stage} from './stage-schema.mjs';
const movie=()=>JSON.parse(fs.readFileSync('tests/fixtures/lore-rome/src/project.json'));
test('preview is separate from production and fits the VO',()=>{
  const p=movie();
  const {timeline}=compile(p);
  assert.equal(timeline.shots.length,6);
  assert.equal(timeline.frames,516);
  assert.deepEqual(timeline.slots.map(s=>s.inSample),p.tracks[0].subtitles.map(s=>s.inSample));
  p.presetId='lore-longform-v1';
  assert.throws(()=>compile(p),/Duration/);
});
test('cache graph isolates camera change',()=>{
  const p=movie(),before=compile(p);
  p.chapters[0].scenes[1].shots[0].camera.shake=3;
  const after=compile(p);
  assert.deepEqual(after.jobs.filter((job,i)=>job.key!==before.jobs[i].key).map(j=>j.id),['scene/hearth','picture','mux/en']);
});
for(const [cause,mutate] of Object.entries({
  tracking:q=>q.camera.track='absent',
  pose:q=>q.stage.sprites[1].poses[0].image='bread',
  blink:q=>q.stage.sprites[1].blink=[q.out],
  route:q=>q.stage.effects[0].type='route',
  duplicate:q=>q.stage.sprites.push(q.stage.sprites[0]),
  count:q=>q.stage.effects[0].count=10000,
  shake:q=>q.camera.shake=-2
}))test('reject '+cause,()=>{
  const p=movie();
  mutate(p.chapters[0].scenes[2].shots[0]);
  assert.throws(()=>compile(p));
});
test('worker, path and segment options are bounded',()=>{
  assert.equal(options(['--workers=2']).workers,2);
  for(const arg of ['--workers=3','--workers=0','--codec=raw','--out=../file.mp4'])assert.throws(()=>options([arg]));
  assert.throws(()=>options(['--scene=city','--out=a.mp4']));
});
test('partial, damaged and stale files cannot become cache hits',async()=>{
  fs.mkdirSync('tests/fixtures/lore-test-shorts/work',{recursive:true});
  const base=fs.realpathSync('tests/fixtures/lore-test-shorts/work');
  const dir=fs.mkdtempSync(base+'/receipt-');
  const file=dir+'/video.mkv';
  fs.writeFileSync(file,'fixture');
  assert.equal(await cached(dir,'a',5),undefined);
  fs.writeFileSync(dir+'/complete.json',JSON.stringify({key:'a',frames:5,sha256:createHash('sha256').update('fixture').digest('hex')}));
  assert.equal((await cached(dir,'a',5)).frames,5);
  assert.equal(await cached(dir,'b',5),undefined);
  assert.equal(await cached(dir,'a',6),undefined);
  fs.appendFileSync(file,'damage');
  assert.equal(await cached(dir,'a',5),undefined);
});
test('supported weather and map cues validate',()=>{
  const s=movie().chapters[0].scenes[0].shots[0].stage;
  s.effects=['rain','snow','smoke','fire','dust','wind','clock','route'].map(type=>({
    type,x:.5,y:.5,size:.4,count:10,points:[{x:0,y:0},{x:1,y:1}]
  }));
  stage.parse(s);
});
