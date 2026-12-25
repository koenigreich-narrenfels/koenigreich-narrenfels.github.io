// Follower goal for the next landmark the viewers choose (owner, 2026-12-24), shown in the vote panel of every town.
// Tubetal set the pattern on day 16: 100 residents -> the viewers choose a landmark. So every full 100 is the next goal.
export const SCHRITT = 100;
export const naechstesZiel = n => (Math.floor(n / SCHRITT) + 1) * SCHRITT;
export function zielBox(n, wort) {
  const ziel = naechstesZiel(n), rest = ziel - n, d = document.createElement('div'); d.className = 'done ziel';
  const b = document.createElement('b'); b.textContent = `🏛️ Wahrzeichen bei ${ziel} ${wort}: `;
  const bar = document.createElement('div'); bar.style.cssText = 'height:9px;margin:6px 0 2px;border-radius:5px;background:#ddd;overflow:hidden';
  const i = document.createElement('i'); i.style.cssText = `display:block;height:100%;border-radius:5px;background:#d4a83a;width:${Math.max(3, n % SCHRITT / SCHRITT * 100)}%`; bar.append(i);
  bar.setAttribute('role', 'img'); bar.setAttribute('aria-label', `${n} von ${ziel}`);
  d.append(b, `Ihr bestimmt, was gebaut wird. ${n} sind da, noch ${rest}!`, bar); return d;
}
