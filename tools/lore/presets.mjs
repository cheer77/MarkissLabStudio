import fs from 'node:fs';
import { profile } from './schema.mjs';

export const presets = ['lore-longform-v1', 'lore-shorts-v1', 'lore-preview-v1', 'lore-survival-v1'];
export function presetFile(name, file) {
  if (!presets.includes(name)) throw Error('Unknown Lore preset: ' + name);
  return JSON.parse(fs.readFileSync(new URL('../../presets/' + name + '/' + file, import.meta.url)));
}
export function preset(name) {
  const p = profile.parse(presetFile(name, 'profile.json'));
  if (p.presetId !== name || p.minFrames > p.maxFrames) throw Error('Invalid preset ' + name);
  return p;
}
