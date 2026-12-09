// Owner wishes from the dashboard (Desktop\Tubetal\Dashboard.html), applied by the hourly cloud update.
// The dashboard opens a GitHub issue titled "Wunsch" whose body is "tubetal-wunsch:v1:<base64 iv|tag|ciphertext>",
// AES-256-GCM with the key TUBETAL_WISH_KEY (repo secret; locally connectors/wish-key.txt). The public sees only ciphertext.
// Only issues opened by the repo owner that decrypt count; anything else is ignored.
//   node live/wishes.mjs fetch   open wishes -> appended to connectors/state/entscheidungen-youtube.json, numbers kept in .wishes-applied.json
//   node live/wishes.mjs close   after a successful update: comment and close those issues
// Wish = { name, beruf, alias? }: the same owner decision sync.mjs already applies (window.townApi.zuziehen).
import { readFileSync, writeFileSync, existsSync, unlinkSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { createDecipheriv } from 'crypto';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = process.env.GITHUB_REPOSITORY || 'tubetalstadt/tubetal', OWNER = REPO.split('/')[0];
const ENT = join(ROOT, 'connectors', 'state', 'entscheidungen-youtube.json'), DONE = join(ROOT, 'connectors', 'state', '.wishes-applied.json');
const KEYFILE = join(ROOT, 'connectors', 'wish-key.txt');
const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error('GITHUB_TOKEN missing');
const api = async (method, path, body) => {
  const r = await fetch(`https://api.github.com${path}`, { method, body: body && JSON.stringify(body),
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'tubetal-update' } });
  if (!r.ok) throw new Error(`${method} ${path}: HTTP ${r.status}`);
  return r.status === 204 ? null : r.json();
};
const key = Buffer.from((process.env.TUBETAL_WISH_KEY || (existsSync(KEYFILE) ? readFileSync(KEYFILE, 'utf8') : '')).trim(), 'base64');
if (key.length !== 32) throw new Error('no wish key (TUBETAL_WISH_KEY)');

export function decryptWish(body) {
  const m = /tubetal-wunsch:v1:([A-Za-z0-9+/=]+)/.exec(body ?? ''); if (!m) return null;
  const b = Buffer.from(m[1], 'base64');
  try {
    const d = createDecipheriv('aes-256-gcm', key, b.subarray(0, 12)); d.setAuthTag(b.subarray(12, 28));
    const w = JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8'));
    const s = (v, n) => typeof v === 'string' && v.trim() && v.length <= n ? v.trim() : null;
    const name = s(w.name, 80), beruf = s(w.beruf, 40), alias = w.alias ? s(w.alias, 40) : undefined;
    return name && beruf && alias !== null ? { name, beruf, ...(alias ? { alias } : {}) } : null;
  } catch { return null; }   // wrong key or tampered: not a wish
}

const cmd = process.argv[2];
if (cmd === 'fetch') {
  const issues = (await api('GET', `/repos/${REPO}/issues?state=open&creator=${OWNER}&per_page=50`)).filter(i => !i.pull_request && i.title === 'Wunsch');
  const ent = existsSync(ENT) ? JSON.parse(readFileSync(ENT, 'utf8')) : [], used = [];
  for (const i of issues.sort((a, b) => a.number - b.number)) {
    const w = decryptWish(i.body);
    if (!w) { console.log(`wish #${i.number}: not readable, skipped`); continue; }
    ent.push(w); used.push(i.number);
  }
  writeFileSync(ENT, JSON.stringify(ent, null, 1)); writeFileSync(DONE, JSON.stringify(used));
  console.log(`wishes: ${used.length} to apply`);   // names and jobs stay out of the public log
} else if (cmd === 'close') {
  const used = existsSync(DONE) ? JSON.parse(readFileSync(DONE, 'utf8')) : [];
  for (const n of used) {
    await api('POST', `/repos/${REPO}/issues/${n}/comments`, { body: 'Umgesetzt im Update.' });
    await api('PATCH', `/repos/${REPO}/issues/${n}`, { state: 'closed', state_reason: 'completed' });
  }
  if (existsSync(DONE)) unlinkSync(DONE);
  console.log(`wishes: ${used.length} closed`);
} else { console.log('usage: node live/wishes.mjs fetch|close'); process.exitCode = 1; }
