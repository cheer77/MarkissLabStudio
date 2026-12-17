import fs from 'node:fs';
import path from 'node:path';

export const root = path.resolve(import.meta.dirname, '../..');
export function safeSlug(title, fallback) {
  const value = String(title || fallback || 'untitled-video').normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '').toLowerCase();
  return value || 'untitled-video';
}
export function projectId(dir) { return path.basename(path.resolve(dir)); }
export function publication(dir, fallbackTitle) {
  const file = path.join(dir, 'src', 'publication.json');
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  return { title: fallbackTitle };
}
export function temporaryDir(dir) {
  const target = path.join(root, 'temporary', projectId(dir));
  fs.mkdirSync(target, { recursive: true });
  return target;
}
export function resultDir(dir, title) {
  const target = path.join(root, 'results', safeSlug(title, projectId(dir)));
  fs.mkdirSync(target, { recursive: true });
  return target;
}
