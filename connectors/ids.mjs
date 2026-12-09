import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { normHandle } from './adapters/util.mjs';

const here = dirname(fileURLToPath(import.meta.url));
export const IDS_FILE = join(here, 'state', 'ids.json');
const PREFIX = { youtube: 'yt', instagram: 'ig', tiktok: 'tt' };

export function loadIds(file = IDS_FILE) {
  try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return {}; }
}

// Ids are numbered in order of first sight per platform; handle match ignores case.
// Returns Map(handle as given, normalised -> id).
export function assignIds(platform, handles, file = IDS_FILE) {
  const prefix = PREFIX[platform];
  if (!prefix) throw new Error(`unknown platform: ${platform}`);
  const all = loadIds(file);
  const book = (all[platform] ??= {});
  let changed = false;
  const map = new Map();
  for (const raw of handles) {
    const h = normHandle(raw);
    if (!h) continue;
    const key = h.toLowerCase();
    if (!book[key]) {
      book[key] = `${prefix}_${String(Object.keys(book).length + 1).padStart(6, '0')}`;
      changed = true;
    }
    map.set(h, book[key]);
  }
  if (changed) {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(all, null, 2));
  }
  return map;
}
