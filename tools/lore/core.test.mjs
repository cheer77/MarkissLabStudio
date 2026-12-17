import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { compile } from './compile.mjs';
import { presetFile, presets } from './presets.mjs';
import { pending, digest } from './graph.mjs';

const template = (name = presets[1]) => presetFile(name, 'template.json');
for (const [name, min, max] of [[presets[0],16200,19800], [presets[1],900,1350]]) {
  for (const n of [min-1,min,max,max+1]) test(name + ' ' + n, () => {
    const p = template(name);
    let at = 0;
    const length = Math.floor(n / p.chapters.flatMap(c => c.scenes).length);
    for (const c of p.chapters) {
      c.in = at;
      for (const s of c.scenes) {
        s.frames = n - at < length * 2 ? n - at : length;
        s.shots[0].out = s.shots[1].in = Math.floor(s.frames / 2);
        s.shots[1].out = s.frames;
        at += s.frames;
      }
      c.out = at;
    }
    if (n < min || n > max) return assert.throws(() => compile(p), /Duration/);
    const { timeline } = compile(p);
    assert.equal(timeline.frames, n);
    assert.equal(timeline.samples, n * 1600);
    for (const rows of [timeline.chapters, timeline.scenes, timeline.shots]) {
      assert.equal(rows[0].startFrame, 0);
      assert.equal(rows.at(-1).endFrame, n);
      rows.slice(1).forEach((row,i) => assert.equal(row.startFrame,rows[i].endFrame));
    }
    assert.equal(timeline.scenes.at(-1).endFrame, n);
    assert.equal(timeline.slots.at(-1).inSample, timeline.scenes.at(-1).startFrame * 1600 + 16000);
  });
}

const invalid = {
  width: p => p.width++,
  height: p => p.height++,
  fps24: p => p.fps = 24,
  fps35: p => p.fps = 35,
  preset: p => p.presetId = '../../bad',
  chapterGap: p => p.chapters[1].in++,
  chapterOverlap: p => p.chapters[0].out++,
  duplicateScene: (p,s) => s.id = 's1',
  missingId: (p,s) => delete s.id,
  sceneEnd: (p,s) => s.frames++,
  gap: (p,s,q) => q.out--,
  overlap: (p,s,q) => q.out++,
  zoom: (p,s,q) => q.camera.zoom = 0,
  badKey: (p,s,q) => q.animation[0].keys[1].frame = q.out,
  order: (p,s,q) => q.animation[0].keys[1].frame = 0,
  missingCast: p => p.characters = [],
  unknownImage: (p,s,q) => q.layers.push('absent'),
  pathTraversal: p => p.assets.push({id:'i',kind:'image',path:'images/../bad.png',
    source:'test',rights:'own',sha256:'0'.repeat(64)}),
  badSound: p => p.sounds.push({id:'s',asset:'bad',bus:'sfx',gainDb:0,inSample:0,outSample:1}),
  blankLine: p => p.script[0].text = ' ',
  slot: p => p.script[0].outSample = 99999999,
  slotOverlap: p => p.script[1].scene = 's0',
  subtitle: p => p.tracks[0].subtitles.push({line:'q0',text:'Hi',inSample:2,outSample:2}),
  duplicateLocale: p => p.tracks.push(p.tracks[0]),
  missingTranslation: p => p.tracks.push({locale:'fr',voice:null,lines:[],subtitles:[]})
};
for (const [name, mutate] of Object.entries(invalid)) test('reject ' + name, () => {
  const p = template(presets[0]), s = p.chapters[0].scenes[0];
  mutate(p,s,s.shots[0]);
  assert.throws(() => compile(p));
});

test('locale, captions and picture have independent keys', () => {
  const p = template();
  p.tracks.push({locale:'es',voice:null,subtitles:[],lines:p.script.map(l=>({id:l.id,text:'Eco'}))});
  const snapshot = () => new Map(compile(p).jobs.map(j => [j.id,j.key]));
  const before = snapshot();
  assert.deepEqual(pending(compile(p).jobs,before), []);
  p.tracks[1].lines[0].text = 'Un eco';
  assert.deepEqual(pending(compile(p).jobs,before), ['voice/es','mix/es','mux/es']);
  const next = snapshot();
  p.tracks[1].subtitles.push({line:'q0',inSample:16000,outSample:240000,text:'Un eco'});
  assert.deepEqual(pending(compile(p).jobs,next), ['captions/es']);
  const final = snapshot();
  p.chapters[0].scenes[1].shots[0].camera.zoom = 2;
  assert.deepEqual(pending(compile(p).jobs,final), ['scene/s1','picture','mux/en','mux/es']);
  assert.equal(digest({a:1,b:2}), digest({b:2,a:1}));
});

test('asset changes affect only consumers', () => {
  const p = template();
  p.assets.push({id:'sky',kind:'image',path:'images/sky.png',source:'test',rights:'own',sha256:'a'.repeat(64)});
  p.chapters[0].scenes[0].shots[0].layers.push('sky');
  const before = new Map(compile(p).jobs.map(j => [j.id,j.key]));
  p.assets[0].sha256 = 'b'.repeat(64);
  assert.deepEqual(pending(compile(p).jobs,before), ['scene/s0','picture','mux/en']);
});

test('CLI isolation, no overwrite, plan diff and symlink protection', () => {
  // Retain diagnostics in the test project's work directory.
  const work = 'tests/fixtures/lore-test-shorts/work';
  fs.mkdirSync(work, {recursive:true});
  const cwd = fs.mkdtempSync(work + '/test-');
  fs.mkdirSync(cwd + '/projects');
  fs.cpSync('tools/lore', cwd + '/tools/lore', {recursive:true});
  for (const name of presets) fs.cpSync('presets/' + name, cwd + '/presets/' + name, {recursive:true});
  function run(ok,...args) {
    const r = spawnSync(process.execPath, ['tools/lore/cli.mjs',...args],{cwd,encoding:'utf8'});
    assert.equal(r.status, ok ? 0 : 1, r.stderr);
    return cwd + '/' + r.stdout.trim().split('\n').at(-1);
  }
  run(false,'init','projects/../escape',presets[0]);
  for (const name of presets) {
    const folder = 'projects/' + name;
    run(true,'init',folder,name);
    run(false,'init',folder,name);
    const base = cwd + '/' + folder;
    const file = base + '/src/project.json';
    const original = fs.readFileSync(file,'utf8');
    fs.writeFileSync(base + '/src/board.json','[{"id":"s0"},{"id":"old"}]');
    run(true,'validate',folder);
    assert.deepEqual(fs.readdirSync(base + '/work'), []);
    const plan = run(true,'plan',folder);
    const diff = JSON.parse(fs.readFileSync(plan + '/diff.json'));
    assert.deepEqual(diff.changed,['s0']);
    assert.deepEqual(diff.removed,['old']);
    assert.equal(fs.readFileSync(base + '/src/board.json','utf8'),'[{"id":"s0"},{"id":"old"}]');
    assert.equal(fs.readFileSync(file,'utf8'),original);
    assert.notEqual(run(true,'check',folder),plan);
    const p = JSON.parse(original);
    p.assets.push({id:'item',kind:'image',path:'images/link.png',source:'test',rights:'own',sha256:'0'.repeat(64)});
    fs.writeFileSync(file,JSON.stringify(p));
    const asset = p.assets[0];
    asset.path = 'images/probe.png';
    fs.writeFileSync(base + '/' + asset.path, 'test');
    fs.writeFileSync(file,JSON.stringify(p));
    run(false,'validate',folder);
    asset.sha256 = createHash('sha256').update('test').digest('hex');
    fs.writeFileSync(file,JSON.stringify(p));
    run(true,'validate',folder);
    asset.path = 'images/link.png';
    fs.writeFileSync(file,JSON.stringify(p));
    fs.symlinkSync('probe.png',base + '/images/link.png');
    run(false,'validate',folder);
  }
});

test('sound spans may overlap but must end inside the program', () => {
  const p = template();
  p.assets.push({id:'bells',kind:'audio',path:'audio/bells.wav',source:'test',rights:'own',sha256:'c'.repeat(64)});
  const sound = {id:'fx',asset:'bells',bus:'sfx',gainDb:-12,inSample:0,outSample:1728000};
  p.sounds.push(sound,{...sound,id:'fx2',inSample:48000});
  compile(p);
  sound.outSample++;
  assert.throws(() => compile(p), /Sound boundary/);
});

test('both fixtures compile without a host or a rig', () => {
  for (const format of ['shorts','longform']) {
    const p = JSON.parse(fs.readFileSync('tests/fixtures/lore-test-' + format + '/src/project.json'));
    p.characters = [];
    for (const shot of p.chapters.flatMap(c => c.scenes.flatMap(s => s.shots))) {
      shot.cast = [];
      shot.animation = [];
    }
    compile(p);
  }
});

test('skill metadata has distinct names and descriptions and resolves the local contract', () => {
  const descriptions = new Set();
  const names = fs.readdirSync('.agents/skills').filter(name => name.startsWith('lore-'));
  assert.equal(names.length,13);
  for (const name of names) {
    const dir = '.agents/skills/' + name;
    const body = fs.readFileSync(dir + '/SKILL.md','utf8');
    const header = /^---\nname: ([a-z0-9-]+)\ndescription: (.+)\n---\n/.exec(body);
    assert.equal(header?.[1],name);
    const description = JSON.parse(header[2]);
    assert(description.length > 0 && description.length <= 1024);
    descriptions.add(description);
    for (const [,link] of body.matchAll(/\]\(([^)]+)\)/g)) assert(fs.existsSync(dir + '/' + link));
  }
  assert.equal(descriptions.size,13);
});
