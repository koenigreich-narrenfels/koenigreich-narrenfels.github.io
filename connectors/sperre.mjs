// Blocklist (sperrliste.json): a comment whose text or author contains a blocked word never reaches the town, the feed or the vote.
// Comment ids listed under "freigegeben" pass anyway (the owner unblocked them).
export function applyBlocklist(comments, liste) {
  const words = (liste.woerter ?? []).map(w => w.toLowerCase()).filter(Boolean), ok = new Set(liste.freigegeben ?? []);
  const hit = c => words.find(w => `${c.handle ?? ''} ${c.text ?? ''}`.toLowerCase().includes(w));
  const pass = [], blocked = [];
  for (const c of comments) { const w = !ok.has(c.id) && hit(c); if (w) blocked.push({ ...c, wort: w }); else pass.push(c); }
  return { pass, blocked };
}
