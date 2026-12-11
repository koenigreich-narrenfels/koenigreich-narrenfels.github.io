// Followerstadt sync: platforms -> town -> public site.
//   node connectors/sync.mjs            collect, apply to the town, rebuild live/site
//   node connectors/sync.mjs --dry-run  collect and print what would change; writes nothing
//
// The town rules (moving in, plots, cash, mood, job checks) live in index.html; this script drives that page
// headless through window.townApi, so the rules exist once. The page saves through server.py, which keeps backups.
// New followers only move in: no platform API gives a complete follower list, so nobody is moved out here.
import { readFileSync, writeFileSync, existsSync, mkdirSync, statSync, unlinkSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import * as youtube from './adapters/youtube.mjs';
import * as instagram from './adapters/instagram.mjs';
import * as instagramBrowser from './adapters/instagram-browser.mjs';
import * as tiktok from './adapters/tiktok.mjs';
import * as inbox from './adapters/inbox.mjs';
import { assignIds } from './ids.mjs';
import { updateVote } from './abstimmung.mjs';
import { applyBlocklist } from './sperre.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '..');
const STATE_DIR = join(HERE, 'state'), LOG = join(STATE_DIR, 'sync.log');
const ADAPTERS = { youtube, instagram, tiktok };
const CITIES_BUILT = ['youtube', 'instagram'];   // the TikTok town does not exist yet: its data waits in state/pending-tiktok.json
// town page + its save file per city (Instad = Instagram, since 2026-12-10)
const TOWNS = { youtube: ['index.html', 'stadt.json'], instagram: ['instad.html', 'stadt-instagram.json'] };
const DRY = process.argv.includes('--dry-run');
// --only <platform>: this PC runs Instagram alone (browser reader); YouTube stays with the cloud update
const ONLY = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : null;
const PORT = Number(process.env.FOLLOWERSTADT_SYNC_PORT || 8793);

const readJson = (f, d) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return d; } };
const writeJson = (f, v) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, JSON.stringify(v, null, 1)); };
const lines = [];
const log = (...a) => { const l = a.join(' '); lines.push(l); console.log(l); };

// Secrets: secrets.json, overridden by env vars FS_<PLATFORM>_<KEY> (e.g. FS_YOUTUBE_APIKEY). Never logged.
function loadSecrets() {
  const s = readJson(join(HERE, 'secrets.json'), {});
  for (const [k, v] of Object.entries(process.env)) {
    const m = k.match(/^FS_(YOUTUBE|INSTAGRAM|TIKTOK)_(\w+)$/); if (!m) continue;
    const p = m[1].toLowerCase(), want = m[2].toLowerCase();
    const keys = { youtube: ['apiKey', 'clientId', 'clientSecret', 'refreshToken'], instagram: ['accessToken'], tiktok: ['accessToken'] }[p];
    const key = keys.find(x => x.toLowerCase() === want); if (key) (s[p] ??= {})[key] = v;
  }
  return s;
}

async function collectAll(config, secrets) {
  const out = {};
  for (const [p, a0] of Object.entries(ADAPTERS)) {
    if (ONLY && p !== ONLY) continue;
    const a = p === 'instagram' && ONLY === 'instagram' ? instagramBrowser : a0;   // the browser reader runs only on this PC, never in the cloud
    const api = await a.collect({ config, secrets });
    const box = await inbox.collect({ platform: p });
    log(`[${p}] api: ${api.ok ? 'ok' : api.error}` + (api.followerCount != null ? `, ${api.followerCount} followers` : '') +
        `, ${api.followers.length} names, ${api.comments.length} comments; inbox: ${box.followers.length} names, ${box.comments.length} comments`);
    for (const n of [...api.notes, ...box.notes]) log(`[${p}] note: ${n}`);
    out[p] = { latestVideo: api.latestVideo ?? null, followerCount: api.followerCount, followers: [...api.followers, ...box.followers], comments: [...api.comments, ...box.comments] };
  }
  return out;
}

// Comment authors are matched to residents by YouTube channel id first (titles and @handles differ), else by handle.
function prepare(p, data) {
  const channels = readJson(join(STATE_DIR, `${p}-channels.json`), {});
  for (const f of data.followers) if (f.channelId) channels[f.channelId] = f.handle;
  const seenFile = join(STATE_DIR, `${p}-seen-comments.json`), seen = new Set(readJson(seenFile, []));
  const fresh = data.comments.filter(c => c.id && !seen.has(c.id) && c.text?.trim());
  const names = [...new Set(data.followers.map(f => f.handle).filter(Boolean))];
  // every commenter moves in (no subscription check); wishes left from the old waiting list are released once
  const wartenFile = join(STATE_DIR, `warten-${p}.json`), warten = readJson(wartenFile, {});
  const batch = [
    ...fresh.map(c => ({ id: c.id, name: (c.channelId && channels[c.channelId]) || c.handle, text: c.text.replace(/\s+/g, ' ').trim(), at: c.publishedAt ?? null })),
    ...Object.entries(warten).filter(([id]) => !fresh.some(c => c.id === id)).map(([id, w]) => ({ id, name: w.name, text: w.text, at: w.at ?? null })),
  ];
  const kommentare = batch.map(c => `${c.name}: ${c.text}`);
  return { names, kommentare, batch, fresh, channels, seen, seenFile, wartenFile };
}

// Public comment feed and community vote for the live site (YouTube only). Names use the same channel mapping as the town.
// Returns true when the feed or the vote changed. A vote decided here is the event that "happens"; see abstimmung.mjs.
const FEED_MAX = 30;
function feedAndVote(data, config) {
  const channels = readJson(join(STATE_DIR, 'youtube-channels.json'), {});
  for (const f of data.followers) if (f.channelId) channels[f.channelId] = f.handle;
  const named = data.comments.filter(c => c.videoId && c.text?.trim())
    .map(c => ({ id: c.id, videoId: c.videoId, name: (c.channelId && channels[c.channelId]) || c.handle || 'Anonym',
      text: c.text.replace(/\s+/g, ' ').trim().slice(0, 300), likes: Number(c.likes) || 0, at: c.publishedAt ?? null }));
  const feedFile = join(STATE_DIR, 'kommentare-youtube.json'), oldFeed = readJson(feedFile, []);
  const byId = new Map(oldFeed.map(c => [c.id, c])); for (const c of named) byId.set(c.id, c);   // fresh likes win
  const feed = [...byId.values()].sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, FEED_MAX);
  const voteFile = join(STATE_DIR, 'abstimmung-youtube.json'), oldVote = readJson(voteFile, null);
  const { state: vote, decided } = updateVote(oldVote, { latestVideo: data.latestVideo, comments: named, now: Date.now(),
    durationHours: config.abstimmung?.dauerStunden ?? 24 });
  if (vote.aktuell) log(`[youtube] vote on "${vote.aktuell.title}" until ${new Date(vote.aktuell.ende).toISOString()}: ${vote.aktuell.top.length} proposals`);
  for (const d of decided) log(`[youtube] EVENT decided: ${d.name} (${d.likes} likes): ${d.text}`);
  const changed = JSON.stringify(feed) !== JSON.stringify(oldFeed) || JSON.stringify(vote) !== JSON.stringify(oldVote);
  if (!DRY) { writeJson(feedFile, feed); writeJson(voteFile, vote); }
  return changed;
}

// Blocklist: see sperre.mjs. Blocked comments are listed in state/gesperrt-<p>.md for the owner.
function reportBlocked(p, blocked) {
  const f = join(STATE_DIR, `gesperrt-${p}.json`), all = readJson(f, {});
  for (const c of blocked) all[c.id] ??= { name: c.handle, text: c.text, wort: c.wort, at: c.publishedAt ?? null };
  if (DRY) return;
  writeJson(f, all);
  const md = ['# Gesperrte Kommentare (' + p + ')', '', 'Freigeben: die ID in connectors/sperrliste.json unter "freigegeben" eintragen.', '',
    '| ID | Name | Kommentar | Wort |', '|---|---|---|---|',
    ...Object.entries(all).map(([id, c]) => `| ${id} | ${c.name} | ${String(c.text).replace(/[|\n]/g, ' ')} | ${c.wort} |`)];
  writeFileSync(join(STATE_DIR, `gesperrt-${p}.md`), md.join('\n') + '\n');
}

// Move-in day per resident (Instagram): Tag N = the episode reel online when they followed or commented.
// Episodes: state/<p>-tage.json = [{ tag, ab: ISO post time }] (add one per new day reel). First sighting wins.
function recordDays(p, data, batch) {
  const tage = readJson(join(STATE_DIR, `${p}-tage.json`), []);
  if (!tage.length) return;
  const f = join(STATE_DIR, `${p}-einzuege.json`), ein = readJson(f, {});
  const tagOf = (at) => tage.filter(t => !at || t.ab <= at).at(-1)?.tag ?? tage[0].tag;
  const seen = [...data.followers.map(x => [x.handle, x.at, 'folgt']), ...batch.map(c => [c.name, c.at, 'kommentiert'])];
  for (const [name, at, wie] of seen) if (name && !ein[name]) ein[name] = { seit: at ?? new Date().toISOString(), tag: tagOf(at), wie };
  writeJson(f, ein);
  const byTag = {};
  for (const [n, e] of Object.entries(ein)) (byTag[e.tag] ??= []).push(`- ${n} (${e.wie}, ${e.seit.slice(0, 16).replace('T', ' ')} UTC)`);
  const md = [`# Einzüge ${p}`, '', ...Object.keys(byTag).sort((a, b) => a - b).flatMap(t => [`## Tag ${t} (${byTag[t].length})`, ...byTag[t].sort(), ''])];
  writeFileSync(join(STATE_DIR, `einzuege-${p}.md`), md.join(String.fromCharCode(10)));
}

async function waitFor(fn, ms, what) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { try { if (await fn()) return; } catch {} await new Promise(r => setTimeout(r, 250)); }
  throw new Error(`timeout waiting for ${what}`);
}

// Runs the town page headless against its own server (on PORT), applies names and comments, waits for the save.
async function applyToTown(city, names, kommentare, abonnenten = null, freigaben = [], nurFollower = null) {
  const [townPage, saveFile] = TOWNS[city];
  const stateFile = join(ROOT, 'data', saveFile);
  const before = existsSync(stateFile) ? statSync(stateFile).mtimeMs : 0;
  const require = createRequire(import.meta.url);
  // this PC: vendored copy + system Edge (the Windows task cannot see %APPDATA% installs made inside the Claude app, MSIX-virtualized);
  // GitHub Actions: playwright-core from npm + the runner's Chrome (FS_BROWSER_CHANNEL=chrome)
  const vendored = join(ROOT, 'tools', 'playwright-core');
  const pw = require(existsSync(vendored) ? vendored : 'playwright-core');
  const browser = await pw.chromium.launch({ channel: process.env.FS_BROWSER_CHANNEL || 'msedge', args: ['--use-angle=swiftshader', '--headless=new'] });
  // spawn the server only after playwright loaded: a failed load must not leave a python child that keeps node (and update.log) alive
  let server;
  try {
    server = spawn(process.env.PYTHON || 'python', [join(ROOT, 'server.py'), String(PORT)], { cwd: ROOT, stdio: 'ignore' });
    await waitFor(async () => (await fetch(`http://127.0.0.1:${PORT}/index.html`)).ok, 15000, 'server');
    const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
    page.on('dialog', d => d.dismiss());   // a confirm() means "no"
    await page.goto(`http://127.0.0.1:${PORT}/${townPage}?echt`);   // ?echt: the real town; a plain visit is the test sandbox
    await page.waitForFunction('window.townApi', null, { timeout: 30000 });
    const r = { einzug: null, kommentare: '' };
    if (names.length) r.einzug = await page.evaluate(n => window.townApi.einziehen(n), names);
    // complete follower list (Instagram): non-followers move out before comments are judged
    if (nurFollower?.length) r.raus = await page.evaluate(n => window.townApi.nurFollower ? window.townApi.nurFollower(n) : [], nurFollower);
    if (kommentare.length) r.kommentare = await page.evaluate(t => window.townApi.kommentare(t), kommentare.join('\n'));
    r.freigaben = [];
    for (const f of freigaben) r.freigaben.push(await page.evaluate(([n, b, a]) => window.townApi.zuziehen(n, b, a), [f.name, f.beruf, f.alias ?? null]));
    if (abonnenten != null) r.anonym = await page.evaluate(n => window.townApi.abonnenten(n), abonnenten);
    r.stand = await page.evaluate(() => window.townApi.stand());
    // the page also saves once on load (debounced), so wait for a save that holds the new resident count, not just any save
    await waitFor(() => existsSync(stateFile) && statSync(stateFile).mtimeMs > before &&
      (readJson(stateFile, {}).names?.length ?? -1) === r.stand.einwohner && (readJson(stateFile, {}).anonym ?? 0) === r.stand.anonym &&
      (readJson(stateFile, {}).jobs ?? []).map(([n, b]) => `${n}=${b}`).join('|') === r.stand.jobs &&   // the load-time save has the same counts, so jobs must match too
      freigaben.every(f => !f.alias || (readJson(stateFile, {}).alias ?? []).some(([n, a]) => n.toLowerCase() === f.name.toLowerCase() && a === f.alias)),   // an alias-only change moves no count
      10000, `save to data/${saveFile}`);
    return r;
  } finally { server?.kill(); await browser.close().catch(() => {}); }
}

async function main() {
  const config = readJson(join(HERE, 'config.json'), { platforms: {} });
  log(`--- sync ${new Date().toISOString()}${DRY ? ' (dry run)' : ''}`);
  const all = await collectAll(config, loadSecrets());
  let changed = false;
  const sperr = readJson(join(HERE, 'sperrliste.json'), { woerter: [], freigegeben: [] });
  for (const [p, data] of Object.entries(all)) {
    const { pass, blocked } = applyBlocklist(data.comments, sperr);
    if (blocked.length) { log(`[${p}] blocked ${blocked.length} comments (see state/gesperrt-${p}.md)`); reportBlocked(p, blocked); }
    data.comments = pass;
    const prep = prepare(p, data);
    if (p === 'instagram' && !DRY) writeJson(join(STATE_DIR, 'kommentare-instagram.json'),
      data.comments.map(c => ({ id: c.id, name: c.handle, text: c.text, likes: c.likes ?? 0, at: c.publishedAt ?? null })));   // Instad comment list for the site
    if (!CITIES_BUILT.includes(config.city?.[p] ?? p)) {
      if (prep.names.length || prep.kommentare.length) {
        const f = join(STATE_DIR, `pending-${p}.json`), q = readJson(f, { names: [], kommentare: [] });
        q.names = [...new Set([...q.names, ...prep.names])]; q.kommentare.push(...prep.kommentare);
        log(`[${p}] town not built yet: ${prep.names.length} names, ${prep.kommentare.length} comments kept in pending-${p}.json`);
        if (!DRY) { writeJson(f, q); for (const c of prep.fresh) prep.seen.add(c.id); writeJson(prep.seenFile, [...prep.seen]); inbox.archiveInbox(p); }
      }
      continue;
    }
    // owner decisions: state/entscheidungen-<p>.json = [{ id, beruf, alias? } | { id, ablehnen: true } | { name, beruf?, alias? }]
    const pruefFile = join(STATE_DIR, `pruefen-${p}.json`), pruef = readJson(pruefFile, {});
    const entFile = join(STATE_DIR, `entscheidungen-${p}.json`), ent = readJson(entFile, []);
    const freigaben = ent.filter(e => pruef[e.id] && e.beruf).map(e => ({ name: pruef[e.id].name, beruf: e.beruf, alias: e.alias }))
      .concat(ent.filter(e => !e.id && e.name && (e.beruf || e.alias)).map(e => ({ name: e.name, beruf: e.beruf ?? null, alias: e.alias })));   // owner sets a job and/or alias for a resident by name
    const countFile = join(STATE_DIR, `${p}-abonnenten.json`), lastCount = readJson(countFile, null);
    const countChanged = data.followerCount != null && data.followerCount !== lastCount;
    // Instagram reads the whole follower list: then only followers may live in the town
    const alle = p === 'instagram' && data.followerCount != null && data.followers.length >= data.followerCount ? data.followers.map(f => f.handle ?? f.name) : null;
    const town = alle && readJson(join(ROOT, 'data', TOWNS[config.city?.[p] ?? p][1]), {}).names;
    const fremde = alle && Array.isArray(town) ? town.filter(n => !alle.some(a => a?.toLowerCase() === n.toLowerCase())) : [];
    if (!prep.names.length && !prep.kommentare.length && !freigaben.length && !countChanged && !ent.length && !fremde.length) { log(`[${p}] nothing new`); continue; }
    if (fremde.length) log(`[${p}] not following, move out: ${fremde.join(', ')}`);
    log(`[${p}] to apply: ${prep.names.length} names, ${prep.kommentare.length} comments, ${freigaben.length} approvals, subscribers ${data.followerCount}`);
    if (DRY) { prep.kommentare.forEach(k => log(`  ${k}`)); continue; }
    assignIds(p, prep.names);
    const r = await applyToTown(config.city?.[p] ?? p, prep.names, prep.kommentare, data.followerCount ?? null, freigaben, alle);
    log(`[${p}] town: ${JSON.stringify(r.einzug)} ${r.kommentare.replace(/\n/g, ' | ')} ${r.freigaben.join(' | ')} -> ${JSON.stringify(r.stand)}`);
    // comments the town could not judge wait for the owner (result lines follow the input lines in order)
    const res = r.kommentare.split('\n');
    prep.batch.forEach((c, i) => { if (res[i]?.endsWith(': prüfen')) pruef[c.id] = { name: c.name, text: c.text, at: c.at }; });
    if (existsSync(prep.wartenFile)) unlinkSync(prep.wartenFile);   // the waiting list is gone for good
    for (const e of ent) delete pruef[e.id];
    const offen = Object.keys(pruef).length;
    if (offen) log(`[${p}] REVIEW: ${offen} comments wait for a decision (state/pruefen-${p}.json)`);
    writeJson(pruefFile, pruef); writeJson(entFile, []);
    if (data.followerCount != null) writeJson(countFile, data.followerCount);
    for (const c of prep.fresh) prep.seen.add(c.id);
    writeJson(prep.seenFile, [...prep.seen]); writeJson(join(STATE_DIR, `${p}-channels.json`), prep.channels);
    inbox.archiveInbox(p);
    recordDays(p, data, prep.batch);
    changed = true;
  }
  if (!ONLY && all.youtube && feedAndVote(all.youtube, config)) { log('[youtube] comment feed or vote changed'); changed = true; }
  if (!DRY && !ONLY) {
    execFileSync(process.execPath, [join(ROOT, 'live', 'build.mjs')], { stdio: 'inherit' });
    writeJson(join(STATE_DIR, 'last-sync.json'), { at: new Date().toISOString(), changed });
  }
  log(changed ? 'site rebuilt with changes: publish live/site' : 'no town change');
}

main().catch(e => { log(`ERROR ${e.message}`); process.exitCode = 1; })
  .finally(() => { mkdirSync(STATE_DIR, { recursive: true }); writeFileSync(LOG, lines.join('\n') + '\n', { flag: 'a' }); process.exit(process.exitCode ?? 0); });
