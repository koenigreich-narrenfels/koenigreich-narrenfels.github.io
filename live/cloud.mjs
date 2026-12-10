// This PC <-> the cloud update (GitHub Actions on branch "quelle"). The cloud is the master of the town state.
//   node live/cloud.mjs pull   fetch branch quelle and unpack its state into data/ and connectors/ here
//   node live/cloud.mjs push   copy the code here into live/quelle, pack the state here, commit and push
//   node live/cloud.mjs init   first push only, when branch quelle does not exist on GitHub yet
// push refuses when the cloud changed the state since the last pull (pull first, then redo the change).
// Needs live/quelle = a git worktree of the Pages repo on branch quelle, and connectors/state-key.txt.
import { cpSync, existsSync, readFileSync, writeFileSync, readdirSync, rmSync, mkdirSync, copyFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { execFileSync } from 'child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), Q = join(ROOT, 'live', 'quelle');
const MARK = join(ROOT, 'connectors', 'state', '.cloud-pulled');   // state.enc commit we last pulled
const git = (...a) => execFileSync('git', ['-C', Q, ...a], { encoding: 'utf8' }).trim();
const node = (...a) => execFileSync(process.execPath, a, { cwd: ROOT, stdio: 'inherit' });
if (!existsSync(join(Q, '.git'))) throw new Error('live/quelle is missing (git -C live/pages worktree add ../quelle quelle)');

// code that the cloud needs; everything private travels only inside cloud/state.enc
const CODE = ['index.html', 'berufe.json', 'deko.mjs', 'deko-a.mjs', 'deko-b.mjs', 'BERUFE-SPEC.md', 'koenigreich.html', 'Dashboard.html','server.py', 'package.json', 'connectors/sync.mjs', 'connectors/ids.mjs', 'connectors/abstimmung.mjs',
  'connectors/sperre.mjs', 'connectors/youtube-auth.mjs', 'connectors/secrets.example.json', 'connectors/README.md', 'connectors/SPEC.md',
  'connectors/adapters', 'live/build.mjs', 'live/deploy.mjs', 'live/cloud-state.mjs', 'live/cloud.mjs', 'vendor'];
const lastStateCommit = () => git('log', '-1', '--format=%H', 'origin/quelle', '--', 'cloud/state.enc');

const cmd = process.argv[2], init = cmd === 'init';
if (!init) git('fetch', '-q', 'origin', 'quelle');
if (cmd === 'pull') {
  git('reset', '-q', '--hard', 'origin/quelle');
  copyFileSync(join(Q, 'cloud', 'state.enc'), join(ROOT, 'cloud', 'state.enc'));
  node('live/cloud-state.mjs', 'unpack');
  writeFileSync(MARK, lastStateCommit());
  console.log('pulled: the town here is now the cloud state');
} else if (cmd === 'push' || init) {
  if (!init) {
    const pulled = existsSync(MARK) ? readFileSync(MARK, 'utf8').trim() : '';
    if (pulled !== lastStateCommit()) throw new Error('the cloud changed the town since your last pull: run "node live/cloud.mjs pull" first');
    git('reset', '-q', '--hard', 'origin/quelle');
  }
  for (const f of CODE) { rmSync(join(Q, f), { recursive: true, force: true }); cpSync(join(ROOT, f), join(Q, f), { recursive: true }); }
  for (const d of ['sfx', 'sfx/musik']) {   // web sound formats only, like live/build.mjs
    mkdirSync(join(Q, d), { recursive: true });
    for (const f of readdirSync(join(ROOT, d))) if (/\.(ogg|mp3)$/.test(f)) copyFileSync(join(ROOT, d, f), join(Q, d, f));
  }
  node('live/cloud-state.mjs', 'pack');
  mkdirSync(join(Q, 'cloud'), { recursive: true }); copyFileSync(join(ROOT, 'cloud', 'state.enc'), join(Q, 'cloud', 'state.enc'));
  git('add', '-A');
  if (!git('status', '--porcelain')) { console.log('push: nothing changed'); process.exit(0); }
  execFileSync('git', ['-C', Q, '-c', 'user.name=Tubetal', '-c', 'user.email=tubetal@users.noreply.github.com', 'commit', '-q', '-m', `Code/state from PC ${new Date().toISOString()}`]);
  if (process.argv.includes('--no-push')) { console.log('committed, not pushed'); process.exit(0); }
  git('push', '-q', 'origin', 'HEAD:quelle');
  git('fetch', '-q', 'origin', 'quelle'); writeFileSync(MARK, lastStateCommit());
  console.log('pushed to branch quelle');
} else { console.log('usage: node live/cloud.mjs pull|push'); process.exitCode = 1; }
