// The town's private state (data/stadt.json, connectors/state, config, blocklist, inbox) travels with the code on the
// public branch "quelle" only as one AES-256-GCM encrypted file: cloud/state.enc. The key is never in the repo:
// GitHub Actions gets it as the secret TUBETAL_STATE_KEY, this PC keeps it in connectors/state-key.txt (git-ignored).
//   node live/cloud-state.mjs pack     local files -> cloud/state.enc (rewritten only when the content changed)
//   node live/cloud-state.mjs unpack   cloud/state.enc -> local files
//   node live/cloud-state.mjs newkey   writes a fresh key to connectors/state-key.txt (refuses to overwrite one)
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { createCipheriv, createDecipheriv, randomBytes, createHash } from 'crypto';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ENC = join(ROOT, 'cloud', 'state.enc'), KEYFILE = join(ROOT, 'connectors', 'state-key.txt');
const SKIP = new Set(['last-sync.json']);   // changes every run: not state
// Instad (Instagram) runs only on this PC: its state must never travel to the cloud nor be overwritten by the cloud's stale copy
const LOCAL_ONLY = f => /instagram/i.test(f);

function files() {
  const out = ['data/stadt.json', 'connectors/config.json', 'connectors/sperrliste.json'];
  const dir = (d, re) => existsSync(join(ROOT, d)) ? readdirSync(join(ROOT, d)).filter(f => re.test(f) && !SKIP.has(f)).map(f => `${d}/${f}`) : [];
  return [...out, ...dir('connectors/state', /\.(json|md)$/), ...dir('connectors/inbox', /\.txt$/)].filter(f => existsSync(join(ROOT, f)) && !LOCAL_ONLY(f));
}
function key() {
  const k = process.env.TUBETAL_STATE_KEY || (existsSync(KEYFILE) ? readFileSync(KEYFILE, 'utf8') : '');
  const b = Buffer.from(k.trim(), 'base64');
  if (b.length !== 32) throw new Error('no state key: set TUBETAL_STATE_KEY or create connectors/state-key.txt (node live/cloud-state.mjs newkey)');
  return b;
}
function decrypt(buf, k) {
  const d = createDecipheriv('aes-256-gcm', k, buf.subarray(0, 12)); d.setAuthTag(buf.subarray(12, 28));
  return JSON.parse(Buffer.concat([d.update(buf.subarray(28)), d.final()]).toString('utf8'));
}
const digest = o => createHash('sha256').update(JSON.stringify(o)).digest('hex');

const cmd = process.argv[2];
if (cmd === 'newkey') {
  if (existsSync(KEYFILE)) throw new Error('connectors/state-key.txt exists: refusing to overwrite the key');
  writeFileSync(KEYFILE, randomBytes(32).toString('base64') + '\n');
  console.log('key written to connectors/state-key.txt (copy it into the GitHub secret TUBETAL_STATE_KEY)');
} else if (cmd === 'pack') {
  const k = key(), bundle = Object.fromEntries(files().map(f => [f, readFileSync(join(ROOT, f), 'utf8')]));
  if (existsSync(ENC) && digest(decrypt(readFileSync(ENC), k)) === digest(bundle)) { console.log('state: unchanged'); process.exit(0); }
  const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', k, iv);
  const body = Buffer.concat([c.update(JSON.stringify(bundle), 'utf8'), c.final()]);
  mkdirSync(dirname(ENC), { recursive: true });
  writeFileSync(ENC, Buffer.concat([iv, c.getAuthTag(), body]));
  console.log(`state: packed ${Object.keys(bundle).length} files`);
} else if (cmd === 'unpack') {
  const bundle = decrypt(readFileSync(ENC), key());
  for (const [f, text] of Object.entries(bundle)) {
    if (f.includes('..') || f.startsWith('/')) throw new Error(`bad path in state: ${f}`);
    if (LOCAL_ONLY(f)) continue;   // older bundles still carry Instagram files: keep the local ones
    mkdirSync(dirname(join(ROOT, f)), { recursive: true }); writeFileSync(join(ROOT, f), text);
  }
  console.log(`state: unpacked ${Object.keys(bundle).length} files`);
} else {
  console.log('usage: node live/cloud-state.mjs pack|unpack|newkey'); process.exitCode = 1;
}
