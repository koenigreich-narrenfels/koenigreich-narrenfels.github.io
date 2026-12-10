// Publish live/site to GitHub Pages: mirror it into the git checkout live/pages, commit, push.
// Run after connectors/sync.mjs (which rebuilds live/site). Never touches connectors/secrets.json.
import { cpSync, readdirSync, rmSync, existsSync } from 'fs';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const site = fileURLToPath(new URL('site/', import.meta.url));
const pages = fileURLToPath(new URL('pages/', import.meta.url));
const KEEP = new Set(['.git', '.gitignore', '.nojekyll', '.github', 'instad']);   // .github: the update workflow lives on the Pages branch;
// instad: built only on this PC (node live/build.mjs --city instagram), so the cloud run must not delete it
const git = (...a) => execFileSync('git', ['-C', pages, ...a], { encoding: 'utf8' }).trim();

if (!existsSync(pages + '.git')) throw new Error('live/pages is not a git checkout');
// guard: the published tree must never carry credentials
const bad = f => /secret|token|\.env$/i.test(f);
for (const f of readdirSync(site, { recursive: true })) if (bad(String(f))) throw new Error(`refusing to publish ${f}`);

for (const f of readdirSync(pages)) if (!KEEP.has(f)) rmSync(pages + f, { recursive: true, force: true });   // files removed from the site go too
cpSync(site, pages, { recursive: true });

git('add', '-A');
if (!git('status', '--porcelain')) { console.log('deploy: nothing changed'); process.exit(0); }
// fixed neutral identity: no real name or email in public history
execFileSync('git', ['-C', pages, '-c', 'user.name=Tubetal', '-c', 'user.email=tubetal@users.noreply.github.com',
  'commit', '-q', '-m', `Update ${new Date().toISOString()}`]);
git('push', '-q', 'origin', 'main');
console.log('deploy: pushed to GitHub Pages');
