import fs from 'node:fs';
import path from 'node:path';

export const root = path.resolve(import.meta.dirname, '..');

export function safeSlug(title, fallback) {
  const value = String(title || fallback || 'untitled-video')
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '').toLowerCase();
  return value || 'untitled-video';
}

export function projectId(dir) {
  return path.basename(path.resolve(dir));
}

export function publication(dir, fallbackTitle) {
  const file = path.join(dir, 'src', 'publication.json');
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const config = path.join(dir, 'config.json');
  if (fs.existsSync(config)) {
    const data = JSON.parse(fs.readFileSync(config, 'utf8'));
    return { title: data.youtubeTitle || data.title || fallbackTitle };
  }
  return { title: fallbackTitle };
}

export function temporaryDir(dir) {
  const target = path.join(root, 'temporary', projectId(dir));
  fs.mkdirSync(target, { recursive: true });
  return target;
}

export function resultDir(dir, title) {
  const data = publication(dir, title || projectId(dir));
  const target = path.join(root, 'results', safeSlug(data.title, projectId(dir)));
  fs.mkdirSync(target, { recursive: true });
  return target;
}

export function assertProjectPath(file, dir) {
  const base = path.resolve(dir) + path.sep;
  const resolved = path.resolve(file);
  if (!resolved.startsWith(base)) throw Error('Path escapes project: ' + file);
  return resolved;
}
