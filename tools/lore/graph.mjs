import { createHash } from 'node:crypto';

function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object')
    return Object.fromEntries(Object.keys(value).sort().map(k => [k, canonical(value[k])]));
  return value;
}
export const digest = value => createHash('sha256').update(JSON.stringify(canonical(value))).digest('hex');

// Logical inputs only. A future renderer must add the runtime and codec fingerprints.
export function dependencies(p, profile, timeline) {
  const jobs = [];
  function add(id, inputs, parents = []) {
    const key = digest([p.schemaVersion, id, inputs, parents.map(x => x.key)]);
    const job = { id, key, requires: parents.map(x => x.id) };
    jobs.push(job);
    return job;
  }
  const sources = new Map(p.assets.map(a => [a.id, a.sha256]));
  const visuals = p.chapters.flatMap(c => c.scenes).map(scene => {
    const cast = new Set(scene.shots.flatMap(s => s.cast));
    const characters = p.characters.filter(c => cast.has(c.id));
    const refs = [...scene.shots.flatMap(s => s.layers), ...characters.flatMap(c => c.assets)];
    return add('scene/' + scene.id, [profile, p.seed, scene, characters, refs.map(id => sources.get(id))]);
  });
  const picture = add('picture', timeline.frames, visuals);
  const bed = add('bed', [timeline.samples, p.sounds, p.sounds.map(s => sources.get(s.asset))]);
  for (const track of p.tracks) {
    const lang = track.locale;
    const voice = add('voice/' + lang, [timeline.samples, timeline.slots,
      track.voice, track.lines, sources.get(track.recording)]);
    add('captions/' + lang, track.subtitles);
    const mix = add('mix/' + lang, null, [voice, bed]);
    add('mux/' + lang, null, [picture, mix]);
  }
  return jobs;
}

// Only accept receipts already verified by the future artifact store.
export function pending(jobs, verified) {
  return jobs.filter(j => verified.get(j.id) !== j.key).map(j => j.id);
}
