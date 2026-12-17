import {checkStage} from './stage-schema.mjs';
import assert from 'node:assert/strict';
import { project } from './schema.mjs';
import { preset } from './presets.mjs';
import { dependencies } from './graph.mjs';

function index(items, label, field = 'id') {
  const map = new Map(items.map(item => [item[field], item]));
  assert(map.size === items.length, 'Duplicate ' + label);
  return map;
}

export function compile(input) {
  const p = project.parse(input);
  const profile = preset(p.presetId);
  for (const k of ['width','height','fps','sampleRate'])
    assert(p[k] === profile[k], 'Preset mismatch: ' + k);
  const assets = index(p.assets, 'asset');
  function media(id, kind) {
    assert(assets.get(id)?.kind === kind, 'Missing ' + kind + ': ' + id);
  }
  for (const a of p.assets)
    assert(a.path.startsWith(a.kind === 'image' ? 'images/' : 'audio/'), 'Wrong folder: ' + a.id);
  const cast = index(p.characters, 'character');
  for (const c of p.characters) c.assets.forEach(id => media(id, 'image'));
  const all = p.chapters.flatMap(c => c.scenes);
  index(p.chapters, 'chapter');
  index(all, 'scene');
  index(all.flatMap(s => s.shots), 'shot');
  let frames = 0;
  const scenes = [], shots = [];
  for (const chapter of p.chapters) {
    assert(chapter.in === frames, 'Chapter start: ' + chapter.id);
    for (const scene of chapter.scenes) {
      let end = 0;
      for (const shot of scene.shots) {
        assert(shot.in === end && shot.out > end, 'Shot boundary: ' + shot.id);
        shots.push({ id: shot.id, scene: scene.id, startFrame: frames + shot.in, endFrame: frames + shot.out });
        end = shot.out;
        shot.layers.forEach(id => media(id, 'image'));
        shot.cast.forEach(id => assert(cast.has(id), 'Missing character: ' + id));
        checkStage(shot,cast);
        const targets = new Set([...shot.layers, ...shot.cast]);
        assert(targets.size === shot.layers.length + shot.cast.length, 'Ambiguous target: ' + shot.id);
        const channels = new Set();
        for (const a of shot.animation) {
          const channel = a.target + '/' + a.property;
          assert(targets.has(a.target) && !channels.has(channel), 'Invalid channel: ' + channel);
          channels.add(channel);
          let last = -1;
          for (const k of a.keys) {
            assert(k.frame > last && k.frame < shot.out - shot.in, 'Keyframe: ' + shot.id);
            if (a.property === 'opacity') assert(k.value >= 0 && k.value <= 1, 'Opacity');
            if (a.property === 'scale') assert(k.value > 0, 'Scale');
            last = k.frame;
          }
        }
      }
      assert(end === scene.frames, 'Scene coverage: ' + scene.id);
      scenes.push({ id: scene.id, chapter: chapter.id, startFrame: frames, endFrame: frames + end });
      frames += end;
    }
    assert(chapter.out === frames, 'Chapter end: ' + chapter.id);
  }
  if(p.presetId==='lore-survival-v1') assert(frames<=1800 || frames>=16200,'Duration outside survival test or longform');
  assert(frames >= profile.minFrames && frames <= profile.maxFrames, 'Duration outside preset: ' + frames);
  const samples = frames * 1600;
  const offsets = index(scenes, 'scene');
  const lines = index(p.script, 'line');
  let last = 0;
  const slots = p.script.map(line => {
    const s = offsets.get(line.scene);
    assert(s, 'Unknown scene: ' + line.scene);
    const start = s.startFrame * 1600;
    const inSample = start + line.inSample, outSample = start + line.outSample;
    assert(inSample >= last && inSample < outSample && outSample <= s.endFrame * 1600,
      'Voice slot: ' + line.id);
    last = outSample;
    return { id: line.id, inSample, outSample };
  });
  index(p.sounds, 'sound');
  for (const s of p.sounds) {
    media(s.asset, 'audio');
    assert(s.inSample < s.outSample && s.outSample <= samples, 'Sound boundary: ' + s.id);
  }
  const languages = index(p.tracks, 'locale', 'locale');
  assert(languages.has('en'), 'Missing en');
  for (const t of p.tracks) {
    if (t.recording) media(t.recording, 'audio');
    if (t.locale === 'en') {
      assert(t.voice === 'am_fenrir' && !t.lines.length && !t.recording, 'Use EN script and am_fenrir');
      t.lines = p.script.map(({ id, text }) => ({ id, text }));
    }
    const translated = index(t.lines, t.locale + ' line');
    assert(translated.size === lines.size && slots.every(s => translated.has(s.id)), 'Translation IDs: ' + t.locale);
    last = 0;
    for (const cue of t.subtitles) {
      assert(lines.has(cue.line) && cue.inSample >= last && cue.inSample < cue.outSample &&
        cue.outSample <= samples, 'Subtitle: ' + cue.line);
      last = cue.outSample;
    }
  }
  const timeline = { presetId: p.presetId, fps: p.fps, sampleRate: p.sampleRate,
    frames, samples, chapters: p.chapters.map(c => ({
      id: c.id, title: c.title, startFrame: c.in, endFrame: c.out
    })), scenes, shots, slots, locales: [...languages.keys()] };
  return { timeline, jobs: dependencies(p, profile, timeline) };
}
