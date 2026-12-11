// Builds the public live site into live/site/: the town page in read-only mode plus a public state snapshot.
// The town page (../index.html) stays the single source. Run: node live/build.mjs [--sample]
//   --sample  fills the snapshot with 24 made-up residents, only to look at the site; never published.
//   --city instagram  builds Instad (instad.html, data/stadt-instagram.json) into site/instad/ instead (this PC only:
//                     the cloud has no Instad state; deploy.mjs keeps the published instad/ folder untouched).
// Site layout (Königreich Narrenfels, since 2026-12-10): site/index.html = realm start page (koenigreich.html),
// site/tubetal/ = Tubetal (YouTube), site/instad/ = Instad (Instagram).
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, copyFileSync, cpSync, rmSync } from 'fs';
const CITY = process.argv.includes('--city') ? process.argv[process.argv.indexOf('--city') + 1] : 'youtube';
const TOWN = { youtube: { page: 'index.html', data: 'data/stadt.json', dir: 'tubetal' },
  instagram: { page: 'instad.html', data: 'data/stadt-instagram.json', dir: 'instad' } }[CITY];
if (!TOWN) throw new Error(`unknown city ${CITY}`);
const root = new URL('../', import.meta.url), siteRoot = new URL('site/', import.meta.url), site = new URL(`site/${TOWN.dir}/`, import.meta.url);
mkdirSync(siteRoot, { recursive: true });
// files of the old single-town layout at the site root would be published next to the start page: remove them
for (const f of readdirSync(siteRoot)) if (!['tubetal', 'instad'].includes(f)) rmSync(new URL(f, siteRoot), { recursive: true, force: true });
copyFileSync(new URL('koenigreich.html', root), new URL('index.html', siteRoot));
mkdirSync(site, { recursive: true });

const page = readFileSync(new URL(TOWN.page, root), 'utf8');
if (!page.includes('<head>')) throw new Error(`${TOWN.page} has no <head>`);
writeFileSync(new URL('index.html', site), page.replace('<head>', '<head>\n<script>window.LIVE = true;</script>'));
// Dashboard: live view of the town data (fetches state.json and the Actions runs from this repo)
if (CITY === 'youtube') copyFileSync(new URL('Dashboard.html', root), new URL('Dashboard.html', site));
// job styles and yard props the town page loads next to itself (BERUFE-SPEC.md)
if (CITY === 'youtube') for (const f of ['berufe.json', 'deko.mjs', 'deko-a.mjs', 'deko-b.mjs']) if (existsSync(new URL(f, root))) copyFileSync(new URL(f, root), new URL(f, site));
if (CITY === 'instagram') for (const f of ['berufe-instad.json', 'geschichten-instad.json', 'deko.mjs', 'deko-a.mjs', 'deko-b.mjs', 'deko-instad.mjs']) if (existsSync(new URL(f, root))) copyFileSync(new URL(f, root), new URL(f, site));

// Public snapshot: only what the site shows. Comments are public YouTube comments, shown unmoderated: name, text, likes, date.
// Town comments (stadt.kommentare, job requests) stay private.
export function publicState(stadt, ids = {}, stand = new Date().toISOString(), { kommentare = [], abstimmung = null } = {}) {
  return {
    stand, stadt: CITY, tag: stadt.tag ?? 0, kasse: stadt.kasse ?? 0, glueck: stadt.glueck ?? 0,
    names: stadt.names ?? [], jobs: stadt.jobs ?? [], anonym: stadt.anonym ?? 0, alias: stadt.alias ?? [],
    register: (stadt.register ?? []).map(({ name, seit, bis }) => ({ name, seit, bis })),
    ids,
    kommentare: kommentare.map(({ name, text, likes, at }) => ({ name, text, likes, at })),
    // job wishes from commenters without a visible subscription: name and wished job only
    abstimmung: abstimmung && {
      aktuell: abstimmung.aktuell && (({ title, ende, top }) => ({ title, ende, top }))(abstimmung.aktuell),
      chronik: (abstimmung.chronik ?? []).slice(0, 10).map(({ title, ende, name, text, likes }) => ({ title, ende, name, text, likes })),
    },
  };
}

const sample = process.argv.includes('--sample');
let state;
if (sample) {
  const names = ['lena', 'max_gamer', 'sophie.k', 'jonas', 'mia', 'ben2010', 'emma_art', 'paul', 'lea', 'finn', 'hanna', 'tim',
    'lina', 'noah', 'zoe', 'luca', 'anna', 'elias', 'clara', 'felix', 'ida', 'leon', 'maja', 'jan'];
  state = publicState({ tag: 3, kasse: 2400, glueck: 3100, names, anonym: 9, alias: [['sophie.k', 'Lia']],
    jobs: [['lena', 'Bäcker', '2026-12-08'], ['jonas', 'Feuerwehrmann', '2026-12-08'], ['mia', 'Tischler', '2026-12-08']],
    register: names.map(name => ({ name, seit: '2026-12-08', bis: null })) },
    Object.fromEntries(names.map((n, i) => [n, 'yt_' + String(i + 1).padStart(6, '0')])), undefined, {
      kommentare: [
        { name: 'lena', text: 'Der Bürgermeister soll endlich die Brücke reparieren!', likes: 12, at: '2026-12-08T15:00:00Z' },
        { name: 'max_gamer', text: 'Ein Drache landet auf dem Marktplatz', likes: 31, at: '2026-12-08T14:10:00Z' },
        { name: 'sophie.k', text: 'Ich will Bäckerin werden', likes: 2, at: '2026-12-08T13:30:00Z' },
      ],
      abstimmung: {
        aktuell: { title: 'Folge 3: Der Brunnen spricht', ende: Date.now() + 20 * 3600e3, top: [
          { name: 'max_gamer', text: 'Ein Drache landet auf dem Marktplatz', likes: 31 },
          { name: 'lena', text: 'Der Bürgermeister soll endlich die Brücke reparieren!', likes: 12 },
          { name: 'emma_art', text: 'Alle Häuser werden über Nacht pink', likes: 9 } ] },
        chronik: [{ title: 'Folge 2: Steuern!', ende: Date.now() - 4 * 3600e3, name: 'jonas', text: 'Manni wird Bürgermeister für einen Tag', likes: 44 }],
      },
    });
} else {
  const stadtFile = new URL(TOWN.data, root), idsFile = new URL('connectors/state/ids.json', root);
  const stadt = JSON.parse(readFileSync(stadtFile, 'utf8'));
  const idsAll = existsSync(idsFile) ? JSON.parse(readFileSync(idsFile, 'utf8')) : {};
  const st = f => { const u = new URL(`connectors/state/${f}`, root); return existsSync(u) ? JSON.parse(readFileSync(u, 'utf8')) : undefined; };
  state = publicState(stadt, idsAll[CITY] ?? {}, undefined, { kommentare: st(`kommentare-${CITY}.json`), abstimmung: st(`abstimmung-${CITY}.json`) });
}
// when the next scheduled sync is due; the page counts down to it
// The GitHub Actions workflow runs every 10 minutes at hh:05, hh:15 … hh:55, day and night (GitHub may start it late or skip one).
const SLOT = 10 * 60e3, OFF = 5 * 60e3, t = Date.parse(state.stand ?? new Date().toISOString());
let next = Math.ceil((t - OFF) / SLOT) * SLOT + OFF;
if (next - t < 3 * 60e3) next += SLOT;   // a run a few minutes late still points at the next slot
state.naechste = CITY === 'youtube' ? new Date(next).toISOString() : null;   // Instad is updated by hand with each day reel
// Daily log (Berlin days): one snapshot per day, updated by every run, kept privately in connectors/state/tageslog.json;
// the site gets it with the day's events derived from public data (who moved in/out, new jobs, comment count).
if (!sample) {
  const day = d => d && new Date(d).toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' });
  const logFile = new URL(`connectors/state/tageslog${CITY === 'youtube' ? '' : '-' + CITY}.json`, root);
  const log = existsSync(logFile) ? JSON.parse(readFileSync(logFile, 'utf8')) : {};
  const today = day(state.stand ?? Date.now());
  log[today] = { einwohner: state.names.length, anonym: state.anonym, kasse: state.kasse, glueck: state.glueck, tag: state.tag,
    updates: (log[today]?.updates ?? 0) + 1, letztes: state.stand };
  writeFileSync(logFile, JSON.stringify(log, null, 1));
  const days = [...new Set([...Object.keys(log), ...state.register.flatMap(r => [r.seit, r.bis]).filter(Boolean)])].sort().reverse();
  state.protokoll = days.slice(0, 60).map(d => ({ datum: d, ...(log[d] ?? {}),
    eingezogen: state.register.filter(r => r.seit === d).map(r => r.name),
    ausgezogen: state.register.filter(r => r.bis === d).map(r => r.name),
    berufe: state.jobs.filter(j => j[2] === d).map(([n, b]) => [n, b]),
    kommentare: state.kommentare.filter(c => day(c.at) === d).length }));
}
// move-in day (Tag N) per resident, kept by sync.mjs in connectors/state/<city>-einzuege.json (Instad)
const einzFile = new URL(`connectors/state/${CITY}-einzuege.json`, root);
if (!sample && existsSync(einzFile)) state.einzugstag = Object.fromEntries(Object.entries(JSON.parse(readFileSync(einzFile, 'utf8'))).map(([n, e]) => [n, e.tag]));
writeFileSync(new URL('state.json', site), JSON.stringify(state));
// sounds: the web formats only (flac masters stay out of the site)
mkdirSync(new URL('sfx/', site), { recursive: true });
for (const f of readdirSync(new URL('sfx/', root))) if (/\.(ogg|mp3)$/.test(f)) copyFileSync(new URL(`sfx/${f}`, root), new URL(`sfx/${f}`, site));
// three.js, vendored from the npm package three@0.160.0 (no CDN at runtime)
cpSync(new URL('vendor/', root), new URL('vendor/', site), { recursive: true });
// background music (normalized mp3, 128k); Instad has its own Nordic set in sfx/musik-instad/
mkdirSync(new URL('sfx/musik/', site), { recursive: true });
for (const f of readdirSync(new URL('sfx/musik/', root))) if (f.endsWith('.mp3')) copyFileSync(new URL(`sfx/musik/${f}`, root), new URL(`sfx/musik/${f}`, site));
for (const d of ['musik-instad'].filter(d => existsSync(new URL(`sfx/${d}/`, root)))) { mkdirSync(new URL(`sfx/${d}/`, site), { recursive: true }); for (const f of readdirSync(new URL(`sfx/${d}/`, root))) if (f.endsWith('.mp3')) copyFileSync(new URL(`sfx/${d}/${f}`, root), new URL(`sfx/${d}/${f}`, site)); }
console.log(`live/site/${TOWN.dir} built: ${state.names.length} residents${sample ? ' (SAMPLE, do not publish)' : ''}`);
