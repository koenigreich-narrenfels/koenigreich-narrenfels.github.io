# Followerstadt connectors

Followers become residents (houses), comments set their jobs, and the public live site shows the result.
Spec of the adapters: [SPEC.md](SPEC.md).

## How it runs

```
platform APIs + inbox/*.txt  ->  connectors/sync.mjs  ->  index.html rules (headless)  ->  data/stadt.json (+ backups)
                                                                                    ->  live/build.mjs  ->  live/site/  ->  artifact
```

- `node connectors/sync.mjs --dry-run` shows what would change and writes nothing.
- `node connectors/sync.mjs` applies it. The scheduled task **followerstadt-live-sync** (every 3 hours, 09:00–23:00) runs it and republishes the live site artifact (slug `ff91dd66-2c8a-4f66-a30d-6bb30c01da79`) when the town changed.
- Followers only move in. Nobody is moved out automatically, because no platform API returns a complete follower list. Moving out stays manual (town page, button "Follower-Liste").
- Comment rules are the town page's own: only residents get a job, one change per day, "Bürgermeister" is refused.
- Each platform feeds its own town (`config.json` → `city`). Only the YouTube town (Tubetal) exists. Instagram and TikTok data waits in `state/pending-<platform>.json` until their towns are built, so nothing gets lost.
- Resident ids: `state/ids.json` (`yt_000001`, `ig_…`, `tt_…`, in order of first sight).
- Log: `state/sync.log`. Comments already handled: `state/<platform>-seen-comments.json`.

## Connecting a channel (once it exists)

Put keys into `connectors/secrets.json` (copy `secrets.example.json`). That file is never published. Env vars `FS_YOUTUBE_APIKEY` etc. override it. Then set `"enabled": true` for the platform in `config.json`.

### YouTube (followers + comments)
1. Google Cloud console → new project → enable **YouTube Data API v3** → create an **API key** → `youtube.apiKey`.
2. `config.json` → `platforms.youtube.channelId` = the channel id (`UC…`, YouTube Studio → Settings → Channel → Advanced).
3. Optional, for subscriber names: OAuth client (Desktop app) → `clientId`, `clientSecret`. Get a refresh token once for scope `https://www.googleapis.com/auth/youtube.readonly` while signed in as the channel → `refreshToken`.
   YouTube lists only subscribers whose subscriptions are public. Everyone else can be added through the inbox.
- Comments on all the channel's videos are read (newest first, `maxPages` × 100).

### Instagram (comments + follower count)
1. Instagram professional account (Creator or Business), linked to a Facebook page.
2. Meta developer app with Instagram Graph API → long-lived access token → `instagram.accessToken`. Instagram user id → `config.json` `platforms.instagram.igUserId`.
- Instagram gives no follower names. New followers go into `inbox/instagram-follower.txt` (from the notifications).

### TikTok (follower count)
1. TikTok developer app with Login Kit + Display API (`user.info.stats`) → user access token → `tiktok.accessToken`.
- TikTok gives normal apps neither follower names nor comments. Both go through the inbox files.
- No scraping: it breaks the platforms' terms and puts the account at risk.

## Inbox (manual input, all platforms)

`inbox/<platform>-follower.txt`: one name per line. `inbox/<platform>-kommentare.txt`: `Name: Kommentar` per line.
Processed lines move to `inbox/archiv/`.

## Tests

`cd connectors && node --test test/` (stubbed network, no real calls).

## Comment feed and community vote (YouTube)

Only comments that clearly propose an event (party, disaster, invasion, "es soll ..."; `isEvent` in abstimmung.mjs) enter the vote. Job wishes stay out.

- `sync.mjs` writes `state/kommentare-youtube.json` (newest 30 comments: name, text, likes, date) and `state/abstimmung-youtube.json`.
- `abstimmung.mjs` (pure, tested in `test/abstimmung.test.mjs`): comments on the newest video are event proposals. The top 5 by likes are shown. When the vote ends, the most-liked comment is the decided event and goes into `chronik`. A newer video closes the running vote early.
- Vote length: `config.json` → `abstimmung.dauerStunden` (72 h, set by the owner). The vote starts when the video is published.
- `live/build.mjs` puts both into the public `state.json`. The live page shows them in the panel "Das Volk entscheidet" (tabs: vote, comments), and the mayor announces a decision from the last 48 h. All comment text is set as text, never as markup. Comments are shown unmoderated.
- Google Cloud project: "Tubetal Live" (`genuine-polymer-517116-b7`). The API key is restricted to YouTube Data API v3. The OAuth client "Tubetal Sync" (desktop app) is in testing mode with one test user: its refresh token expires after 7 days. Production needs a homepage URL and a privacy policy URL on the branding page.

## Houses: named, commenters, anonymous (since 2026-12-08)

- Visible subscribers (public subscriptions, OAuth) move in by name.
- Every commenter moves in (since 2026-12-08, late evening; no subscription check, no waiting list). A clear job wish comes with the house; a second comment from the same person never builds a second house, it can only change the job (once a day). Nobody becomes mayor.
- Shared houses: residents with the same job (Bäcker = Bäckerin) live together, up to 4 per house (`MAX_WG`, `rebuildPlot`, `leavePlot` in index.html). The label lists all names; a leaver's flatmates keep the house. A shared house counts once for the house tax and Manni.
- Residents are dressed for their job (`dressFor`: hats, coats, props).
- A shared shop (2+ residents) takes two plots: the free row neighbour, else the plot behind (building turned 90°). Shop signs sit on the front roof slope.
- The live directory and the anonymous house card explain, with a wink, that private subscriptions hide names.
- Subscribing commenters move in with name and job only when the town recognises a job (job word, known workplace such as "in einem Nagelstudio arbeiten", "ich will ... werden"). "Ich heiße Lia" puts "Lia" on the house (the handle stays the id).
- Unclear comments (e.g. "Düsenjet") are held in `state/pruefen-youtube.json`. The owner decides in a chat; the decision goes to `state/entscheidungen-youtube.json` as `[{ "id": "...", "beruf": "Pilot" }]` or `{ "id": "...", "ablehnen": true }`, and the next sync applies it.
- Private subscribers: anonymous, modest houses in the edge quarter (farthest plots from the plaza). Count = subscriber count minus named residents, so a private subscriber who comments replaces one anonymous house.
- Workplaces (index.html `workKind`/`buildWorkplace`): the job picks the building. Nail studio (pink, polish bottle), fire station (takes a free neighbour plot in the same row, else a compact one), flight school (hangar + plane), building firm (site, scaffolding, crane), and a shop with a sign for other known jobs (Bäckerei, Polizei, Praxis, Friseur, Bistro, Werkstatt, …). Unknown jobs keep a normal house. Every workplace has a roof sign turned to the camera.
- The edge quarter carries a street sign "Pappnasen-Gasse" beside the first anonymous house.
- Blocklist: `sperrliste.json` (words, matched in author and text). Blocked comments are listed in `state/gesperrt-youtube.md`; to unblock, put the id under `freigegeben`.

## Taxes and days (since 2026-12-08)

- Every house (named and anonymous) pays 10 Taler per real calendar day (`HAUSSTEUER`), every working resident another 10 (`STEUER_PRO_ARBEITER`).
- The day counter follows the calendar: when the sync opens the town page, each day since `tagDatum` (saved in data/stadt.json) runs once (`tageNachholen` in index.html). The first run only stores today; nothing is back-charged. The daily mood rules (no newcomer, nobody working) apply on each of these days too.
- Pilots: a jet (with the pilot's name above it in flight) takes off from a flight school every 1.5 to 3.5 minutes, loops round the world and lands again (live page only, not in film renders).

## Sound (since 2026-12-08)

- Files in `sfx/` (made with earshot from public-domain recordings, free to use; `sfx/spec.json` remakes them): ambience (birds, loop), fountain (water, loop, louder when zoomed in), jet (flyby, at takeoff and overhead), einzug (hammer) + willkommen (marimba) + muenzen (coins) when someone moves in, muenzen on a tax day, klick on a house.
- Off by default (browsers need a click first); the "Ton" button bottom centre switches it, the choice is kept in localStorage. `live/build.mjs` copies the ogg/mp3 files into live/site/sfx; publishing index.html + state.json alone keeps them.

### Jet engine and background music

- The jet flies silently (jet sounds removed on user request).
- Background music: `sfx/musik/track1-4.mp3` (normalized to -16 LUFS, 128k; from the user's Pixabay downloads), shuffled, endless, `volume 0.1`. It plays only while the sound switch is on.
- `live/build.mjs` copies `sfx/musik/` into the site.

### Public website (GitHub Pages)

- Public URL (since 2026-12-10, realm site): https://koenigreich-narrenfels.github.io/ = start page (koenigreich.html), /tubetal/ = Tubetal, /instad/ = Instad (account `koenigreich-narrenfels`, repo `koenigreich-narrenfels.github.io`, branch `main`, root). The old URL tubetalstadt.github.io/tubetal/ is gone.
- Automatic: Windows Task Scheduler task "Tubetal Update" runs `live/update.cmd` hourly at hh:30: `connectors/sync.mjs` (YouTube data, rebuild) then `live/deploy.mjs` (mirror `live/site` into `live/pages`, commit, push). Log: `live/update.log`. Needs the PC on and the cached GitHub login (Git Credential Manager).
- The page reads `state.json` every 60 s (cache-busted) and applies newcomers, jobs, comments and the vote without a reload; it shows a countdown to `naechste` (stand + `SYNC_MINUTES`, default 30).
- three.js is vendored in `vendor/three` from the npm package three@0.160.0 (sha512 DLU8lc0z…uDhng==); no CDN at runtime.
- Manual deploy: `node live/build.mjs` then `node live/deploy.mjs`. Commit author is `Tubetal <tubetal@users.noreply.github.com>`; never use a real name or email.
- The site is static and read-only. It holds no keys or tokens and cannot reach the YouTube channel. `connectors/secrets.json` stays local and is listed in `.gitignore`.

## Treasury goal: town hall (Rathaus)

- The money line shows `🏛️ Ziel Rathaus: <kasse> / 10.000` with a gold progress bar (`RATHAUS_ZIEL` in index.html).
- At 10,000 Taler the town hall appears at the back of the plaza (columns, gable roof, clock tower, gold dome, flag). It replaces the two back market stalls. The money is not spent.
- The mayor announces it only when the goal is crossed while the page is open, not on page load.
- Once built it stays for the session, even if the treasury drops.

## Local test sandbox

- A plain visit to http://localhost:8792 is a test town. It starts as a copy of the real town and saves only to `data/stadt-test.json`. A purple "TESTSTADT" badge shows this.
- Only the sync opens `index.html?echt` and writes the real `data/stadt.json`, which the live site is built from.
- To start the test town fresh from the real state, delete `data/stadt-test.json`. The Reset button in the sandbox empties only the test town.

## Performance

- `mergeStatic(root, skip)` merges static leaf meshes per material into one mesh. It runs on the world once before the town loads, and on every house and resident figure when they are built. Animated or swapped parts are skipped: water, fountain spray, swaying trees, smoke, the pilot plane, labels, and the resident inside the house group.
- Measured with 72 houses: 7262 draw calls became about 2200, and the plain render went from about 77 ms to about 12 ms per frame.
- Pixel ratio is capped at 2. Auto quality: if frames average over 28 ms (after the intro), the AO pass turns off first, then the page renders at 1x with a 2048 shadow map.
- New 3D parts that move or change after build must be added to the skip lists, or they get baked in.

## Job wishes from comments

- `findJob` joins "X laden" into "Xladen". A workplace word counts on its own (comment of 3 words or less) or next to a verb (arbeiten, jobben, sein, werden, haben, eröffnen, aufmachen, betreiben, gehen). Examples: "Bundeswehr" gives Soldat. "bei denn DÖNER laden arbeiten" and "will einen Dönerladen haben" give Dönerverkäufer.
- New jobs: Dönerverkäufer (Döner shop, apron and wrap) and Soldat (own workplace kind `bw` on one plot: camo hut with low gable and porch, BUNDESWEHR sign, cross emblem, German flag, antenna, sandbags, red/white barrier; camo uniform and green beret).
- Youtuber gets workplace kind `yt` (`workKind` matches youtuber): glass two-floor house with neon strips, purple tower with play button, YOUTUBER HAUS sign, satellite dish, antenna, solar panels, ON AIR sign, red sports car, fence, tree, parcels, tripod camera. Template image people (fans, cutter, postman) are not built.
- More own workplace kinds: `esport` (E-Sportler: dark block with neon, LED screen, E-SPORT sign, giant controller and trophy on the roof).
- Workplaces grow with their workers: one plot per worker with the same job (1 plot, a pair, then a 2x2 block corner), max 4 (`MAX_WG`); the 5th worker opens a new building. `applyWorkplace` keeps the current plot if the shape fits, else moves the whole workplace to the free spot nearest the plaza; with no room anywhere the building stays smaller. Extra plots are owned by `#annex` (`c.annex` = list of plot ids on the first resident). A fire station always takes two plots.
- Template buildings drawn for 1-4 plots: `auto` (Autohändler: glass showroom with cars inside, service garage, car rows, ramp with a red sports car, bunting, fence), `werk` (Mechaniker/KFZ/Werkstatt: corrugated hall with roller doors, office, lift with a raised car, tyres, barrels, engine crane, tow truck, parking), `pc` (PC-Bauer/Computer: open-top shop with desks, monitors, RGB towers, sign tower COMPUTER GESCHÄFT, SALE/GAMING PC flags, delivery van, garden). Other kinds on 2+ plots get an annex hall and yards.
- Sync waits for a save whose job list equals the page's (`townApi.stand().jobs`); the load-time save has the same resident counts, so counts alone let job changes get lost.
- `applyToTown` spawns `server.py` only after Playwright loaded, and sync ends with `process.exit`: a failed Playwright load once left node and python running all night, which locked `live/update.log` and made every scheduled run fail.
- Owner sets a job by name: `connectors/state/entscheidungen-youtube.json` = `[{ "name": "...", "beruf": "..." }]`. The next sync applies it.
- Fire truck patrol: every 45 to 105 s the fire station's truck drives one loop round the streets of its block and parks again (`truckStep`). Debug: `__dbg.truck()`. While out it carries a name tag of the station's residents. Rule: every vehicle shows its driver's name.

## Update schedule

- Task "Tubetal Update": daily from 07:30, hourly (since 09.12.), last run 21:30 (repetition 14h31m). No updates from 21:30 to 07:30.
- sync.mjs loads playwright-core from `tools/playwright-core` (vendored copy) and launches system Edge (`channel: msedge`): the scheduled task cannot see `%APPDATA%` npm packages installed from inside the Claude app (MSIX-virtualized), which broke every scheduled run from 08.12. 19:49 to 09.12. 11:00.
- build.mjs moves `naechste` to 07:30 when the next run would fall in the night pause. The page then shows "Nachtruhe 🌙 Nächstes Update um 07:30 Uhr".

## Cloud update (GitHub Actions, since 2026-12-09)

- Workflow `.github/workflows/update.yml` on branch `main` of koenigreich-narrenfels/koenigreich-narrenfels.github.io runs every 10 minutes at hh:05, hh:15 … hh:55, day and night (no night pause; since 10.12., was hourly at hh:30, which GitHub ran only every ~2 h). The live page and Dashboard.html reload state.json every minute.
- Branch `quelle` holds the code and `cloud/state.enc`: the private town state (data/stadt.json, connectors/state, config, blocklist, inbox), AES-256-GCM encrypted. Key: repo secret `TUBETAL_STATE_KEY`, locally `connectors/state-key.txt` (never published).
- Repo secrets: `FS_YOUTUBE_APIKEY`, `FS_YOUTUBE_CLIENTID`, `FS_YOUTUBE_CLIENTSECRET`, `FS_YOUTUBE_REFRESHTOKEN`, `TUBETAL_STATE_KEY`.
- The cloud is the master of the town state. On this PC: `node live/cloud.mjs pull` before working on the town (decisions in state/entscheidungen-youtube.json, code changes), then `node live/cloud.mjs push` (code + state; refuses if the cloud changed the state since the pull).
- `live/quelle` = git worktree of `live/pages` on branch `quelle`.

## Instagram -> Instad (since 2026-12-10, this PC only)
- No Meta app (owner decision). `instagram-auto.mjs` opens Instagram headless in a private Edge profile (`%USERPROFILE%\.followerstadt\instagram-profil`), runs `instagram-lesen.js` on the notification panel (filters "Neue Follower" and "Kommentare"), writes `inbox/instagram-lesung.json`, then runs `sync.mjs --only instagram` (Instad: `instad.html` -> `data/stadt-instagram.json`; YouTube, vote and site build are skipped).
- Windows task "Instad Instagram Update" runs `instagram-auto.cmd` every hour. Log: `state/instagram-auto.log`.
- Logged out (log shows "not logged in"): `node connectors/instagram-auto.mjs --login`, then log in in the Edge window.
- Move-in day: `state/instagram-tage.json` = [{ tag, ab }] (add one entry per new day reel); result `state/einzuege-instagram.md`.
- Risk accepted by the owner: automated reading breaks Instagram's terms and can restrict the account.
