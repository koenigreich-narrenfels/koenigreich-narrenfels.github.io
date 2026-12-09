// Community vote: comments on the newest video are event proposals; the most-liked one happens when the vote ends.
// Pure: updateVote(state, input) returns { state, decided } and never touches files or the network.
//   state  = { aktuell: { videoId, title, start, ende, top: [{ name, text, likes }] } | null, chronik: [{ videoId, title, ende, name, text, likes }] }
//   input  = { latestVideo: { videoId, title, publishedAt } | null, comments: [{ videoId, name, text, likes }], now: ms, durationHours }
const TOP = 5, CHRONIK_MAX = 50;

const clean = t => String(t ?? '').replace(/\s+/g, ' ').trim().slice(0, 200);

// Only comments that clearly propose something that HAPPENS in the town take part (an event, a disaster, a celebration).
// Job wishes ("Ich wäre gerne Feuerwehr") and loose words ("Düsenjet") do not. Unsure means no: better a short list than noise.
// Words count only as whole words (letters incl. umlauts around them), so "Feuerwehr" is not "Feuer".
const W = String.raw`\p{L}*`;
const EVENT = new RegExp(String.raw`(?<!\p{L})(` + [
  `${W}fest`, 'feste', `${W}feier${W}`, `party${W}`, `${W}konzert${W}`, `festival${W}`, 'markt', `${W}flohmarkt`, 'weihnachtsmarkt', 'jahrmarkt',
  'kirmes', 'zirkus', `parade${W}`, 'umzug', `feuerwerk${W}`, `hochzeit${W}`, `turnier${W}`, `wettbewerb${W}`, `${W}rennen`, `olympia${W}`,
  `meisterschaft${W}`, 'wahl', 'wahlen', `${W}sturm${W}`, `gewitter${W}`, 'unwetter', `blitz${W}`, `tornado${W}`, `hurrikan${W}`, `erdbeben${W}`,
  `vulkan${W}`, 'ausbruch', `${W}flut${W}`, `überschwemmung${W}`, 'hochwasser', `lawine${W}`, 'hitzewelle', 'schneechaos', 'eiszeit', 'dürre',
  `meteor${W}`, `komet${W}`, `${W}brand`, `brände`, `explosion${W}`, `explodier${W}`, 'stromausfall', `einbruch${W}`, `${W}überfall${W}`,
  'invasion', `angriff${W}`, `ufo${W}`, `alien${W}`, `zombie${W}`, `drache${W}`, `monster${W}`, 'godzilla', 'apokalypse', 'weltuntergang',
  `streik${W}`, 'demo', `demonstration${W}`, 'revolution', 'aufstand', 'skandal', `weihnacht${W}`, 'silvester', 'halloween', 'ostern',
  'karneval', 'fasching', 'oktoberfest',
].join('|') + String.raw`)(?!\p{L})`, 'iu');
const HAPPEN = /(?<!\p{L})(passier\p{L}*|geschehen|soll(?:te)? es|es soll|lass(?:t)? es \p{L}+|event\p{L}*|ereignis\p{L}*|katastrophe\p{L}*)(?!\p{L})/iu;
export const isEvent = text => { const t = clean(text); return EVENT.test(t) || HAPPEN.test(t); };

function ranked(comments, videoId) {
  return comments
    .filter(c => c.videoId === videoId && clean(c.text) && isEvent(c.text))
    .map(c => ({ name: c.name || 'Anonym', text: clean(c.text), likes: Number(c.likes) || 0 }))
    .sort((a, b) => b.likes - a.likes)   // stable sort: equal likes keep API order (newest first)
    .slice(0, TOP);
}

function decide(aktuell) {
  const w = aktuell.top[0];
  return w ? { videoId: aktuell.videoId, title: aktuell.title, ende: aktuell.ende, name: w.name, text: w.text, likes: w.likes } : null;
}

export function updateVote(prev, { latestVideo, comments = [], now, durationHours }) {
  const state = { aktuell: prev?.aktuell ? { ...prev.aktuell } : null, chronik: [...(prev?.chronik ?? [])] };
  const ms = durationHours * 3600e3;
  const decided = [];
  const close = () => {
    const d = decide(state.aktuell);
    if (d) { state.chronik.unshift(d); decided.push(d); }
    state.chronik.length = Math.min(state.chronik.length, CHRONIK_MAX);
    state.aktuell = null;
  };
  // a changed vote length applies to the running vote too
  if (state.aktuell) state.aktuell.ende = state.aktuell.start + ms;
  // re-rank on every sync, also the one that closes the vote: likes count up to that sync (runs every few hours)
  if (state.aktuell) {
    const top = ranked(comments, state.aktuell.videoId);
    // no comments in this run (API hiccup) keeps the old list, without anything that is not an event
    state.aktuell.top = top.length ? top : (state.aktuell.top ?? []).filter(c => isEvent(c.text));
  }
  if (state.aktuell && now >= state.aktuell.ende) close();
  // a newer video ends the old vote early and starts a new one
  if (state.aktuell && latestVideo?.videoId && latestVideo.videoId !== state.aktuell.videoId) close();
  const done = new Set(state.chronik.map(c => c.videoId));
  if (!state.aktuell && latestVideo?.videoId && !done.has(latestVideo.videoId)) {
    const start = Date.parse(latestVideo.publishedAt) || now;
    if (now < start + ms) state.aktuell = { videoId: latestVideo.videoId, title: clean(latestVideo.title), start, ende: start + ms, top: ranked(comments, latestVideo.videoId) };
  }
  return { state, decided };
}
