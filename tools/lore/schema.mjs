import {stage,cameraMotion} from './stage-schema.mjs';
import { z } from 'zod';

const object = z.strictObject;
const text = z.string().trim().min(1);
const id = z.string().regex(/^[a-zA-Z][a-zA-Z0-9._-]{0,80}$/);
const tick = z.int().nonnegative();
const unit = z.number().min(0).max(1);
const language = z.string().refine(value => {
  try { return Intl.getCanonicalLocales(value)[0] === value; }
  catch { return false; }
}, 'Expected canonical language tag');
const interval = { in: tick, out: tick };
const slot = { inSample: tick, outSample: tick };
const point = { x: unit, y: unit };

export const camera = object({ ...point, ...cameraMotion, zoom: z.number().positive() });
export const animation = object({
  target: id, property: z.enum(['x', 'y', 'opacity', 'rotation', 'scale']),
  keys: z.array(object({ frame: tick, value: z.number() })).min(1)
});
export const shot = object({
  id, ...interval, action: text, layers: z.array(id), cast: z.array(id),
  camera, stage:stage.optional(), animation: z.array(animation)
});
export const scene = object({
  id, frames: z.int().positive(), shots: z.array(shot).min(1)
});
export const chapter = object({
  id, title: text, ...interval, scenes: z.array(scene).min(1)
});
export const character = object({ id, name: text, design: text, assets: z.array(id) });
export const asset = object({
  id, kind: z.enum(['image', 'audio']), source: text, rights: text,
  path: z.string().regex(/^(images|audio)\/[\w-]+(?:\/[\w-]+)*\.[a-zA-Z0-9]+$/),
  sha256: z.string().regex(/^[a-f0-9]{64}$/)
});
export const script = z.array(object({ id, scene: id, text, ...slot })).min(1);
export const sound = object({
  id, asset: id, bus: z.enum(['music', 'ambience', 'sfx']),
  ...slot, gainDb: z.number().min(-96).max(12)
});
export const subtitle = object({ line: id, ...slot, text });
export const localization = object({
  locale: language, voice: text.nullable(), recording: id.optional(),
  lines: z.array(object({ id, text })), subtitles: z.array(subtitle)
});
export const profile = object({
  presetId: id, width: z.int().positive(), height: z.int().positive(),
  fps: z.literal(30), sampleRate: z.literal(48000),
  minFrames: tick, maxFrames: tick,
  safeInsets: z.tuple([tick, tick, tick, tick]), layout: z.enum(['wide','vertical'])
});
export const project = object({
  schemaVersion: z.literal(1), presetId: id, seed: tick,
  width: tick, height: tick, fps: z.literal(30), sampleRate: z.literal(48000),
  chapters: z.array(chapter).min(1), script,
  characters: z.array(character), assets: z.array(asset), sounds: z.array(sound),
  tracks: z.array(localization).min(1)
});
