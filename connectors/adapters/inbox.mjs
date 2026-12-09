import { readFileSync, writeFileSync, appendFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { empty, normHandle } from './util.mjs';

export const INBOX_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'inbox');
const KINDS = ['follower', 'kommentare'];

const file = (dir, platform, kind) => join(dir, `${platform}-${kind}.txt`);
const read = (f) => (existsSync(f) ? readFileSync(f, 'utf8').split(/\r?\n/) : []);
const isSkip = (l) => !l.trim() || l.trim().startsWith('#');
const parseComment = (l) => l.match(/^\s*([^:]+?)\s*:\s*(.+?)\s*$/);

export async function collect({ platform, dir = INBOX_DIR, now = new Date() } = {}) {
  const out = empty(platform);
  const seen = new Set();
  for (const line of read(file(dir, platform, 'follower'))) {
    if (isSkip(line)) continue;
    for (const part of line.split(',')) {
      const handle = normHandle(part);
      if (handle && !seen.has(handle.toLowerCase())) {
        seen.add(handle.toLowerCase());
        out.followers.push({ handle, name: handle });
      }
    }
  }
  for (const line of read(file(dir, platform, 'kommentare'))) {
    if (isSkip(line)) continue;
    const m = parseComment(line);
    if (!m) { out.notes.push(`inbox line without "Name: text" skipped: ${line.trim().slice(0, 40)}`); continue; }
    out.comments.push({
      id: `inbox:${createHash('sha1').update(line.trim()).digest('hex')}`,
      handle: normHandle(m[1]), text: m[2], publishedAt: now.toISOString(),
    });
  }
  return out;
}

// Moves processed lines to archiv/<platform>-<date>.txt and keeps '#' header lines, blanks
// and unparseable lines in place. Returns the number of moved lines.
export function archiveInbox(platform, { dir = INBOX_DIR, now = new Date() } = {}) {
  let moved = 0;
  for (const kind of KINDS) {
    const f = file(dir, platform, kind);
    const keep = [], take = [];
    for (const l of read(f)) {
      (isSkip(l) || (kind === 'kommentare' && !parseComment(l)) ? keep : take).push(l);
    }
    if (!take.length) continue;
    const arch = join(dir, 'archiv');
    mkdirSync(arch, { recursive: true });
    // Archive first, rewrite the inbox only after that succeeded: no user text is lost on error.
    appendFileSync(join(arch, `${platform}-${now.toISOString().slice(0, 10)}.txt`),
      `# ${kind} ${now.toISOString()}\n${take.join('\n')}\n`);
    writeFileSync(f, keep.join('\n').replace(/\n*$/, '\n'));
    moved += take.length;
  }
  return moved;
}
