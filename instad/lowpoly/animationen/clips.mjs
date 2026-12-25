// Procedural animation clips for the shared figure rig (a.arms[0..1], a.legs[0..1]).
// Each clip sets limb rotations for local time u (s) and returns body offsets {dy, lean, shake, turn, face}.
// lean > 0 tips forward; turn is added to yaw; arms: rotation.x < 0 lifts forward, rotation.z per side (arms[0] +z / arms[1] -z = inward, across the body).
// One-shot gestures (nod, shake, jump, throw, bow) play once and then rest; holds (shrug, facepalm, carry, think, faint) ease in and stay until the anim ends.
const S = Math.sin;
const L = (a, al, ar, ll, lr, z = 0.12) => { a.arms[0].rotation.x = al; a.arms[1].rotation.x = ar; a.legs[0].rotation.x = ll; a.legs[1].rotation.x = lr; a.arms[0].rotation.z = z; a.arms[1].rotation.z = -z; };
export const ANIMS = {
  rage:   (a, u) => { L(a, -1.05 + S(u * 20) * 0.35, -1.05 + S(u * 20 + 2) * 0.35, S(u * 11) * 0.4, S(u * 11 + Math.PI) * 0.4, 0.35); return { dy: Math.abs(S(u * 11)) * 0.06, face: 'red' }; },
  pointup: (a, u) => { const k = Math.min(1, u / 0.3); L(a, -2.6 * k, 0, 0, 0); a.arms[0].rotation.z = 0.12 + 0.95 * k; return { lean: -0.06 * k }; },   // left arm: the hammer sits in the right hand
  paper:  (a, u) => { const k = Math.min(1, u / 0.3); L(a, 0, -1.9 * k + S(u * 14) * 0.03 * k, 0, 0); a.arms[1].rotation.z = -0.12 - 0.25 * k; return { lean: 0.03 * k }; },
  board:  (a, u) => { const k = Math.min(1, u / 0.3); L(a, 0, -1.5 * k, 0, 0); a.arms[1].rotation.z = -0.12 + 1.2 * k; return { turn: 0.3 * k }; },
  boss:   (a, u) => { L(a, -0.1, -1.35 + 0.2 * S(u * 9), 0, 0, 0.1); a.head?.rotation.set(0.12, 0, 0); return {}; },   // Kometzki gives orders (Tokmond day 11)
  fear:   (a, u) => { L(a, -1.9 + 0.08 * S(u * 30), -1.9 + 0.08 * S(u * 30 + 1), 0, 0, 0.45); a.head?.rotation.set(0.04 * S(u * 26), 0, 0.03 * S(u * 31)); return { shake: S(u * 45) * 0.008 }; },   // Tokmond day 12
  stare:  (a, u) => { L(a, -0.3, -0.3, 0, 0); a.head?.rotation.set(0.2, -0.1, 0.1); return {}; },   // Tokmond day 12
  idle:   (a, u) => { L(a, S(u * 1.6) * 0.05, -S(u * 1.6) * 0.05, 0, 0); return {}; },
  walk:   (a, u) => { const w = S(u * 9) * 0.7; L(a, w * 0.8, -w * 0.8, -w, w); return { dy: Math.abs(S(u * 9)) * 0.03 }; },
  run:    (a, u) => { const w = S(u * 14); L(a, w * 1.1, -w * 1.1, -w, w, 0.2); return { dy: Math.abs(S(u * 14)) * 0.07, lean: 0.18 }; },
  scared: (a, u) => { a.arms[0].rotation.x = -2.5 + S(u * 30) * 0.1; a.arms[1].rotation.x = -2.5 + S(u * 30 + 1) * 0.1; a.legs[0].rotation.x = S(u * 34) * 0.15; a.legs[1].rotation.x = S(u * 34 + 3) * 0.15; a.arms[0].rotation.z = 0.5; a.arms[1].rotation.z = -0.5; return { shake: S(u * 45) * 0.012, lean: -0.2, face: 'pale' }; },
  angry:  (a, u) => { L(a, -2.4 + S(u * 24) * 0.5, -2.4 + S(u * 24 + 2) * 0.5, S(u * 11) * 0.4, S(u * 11 + Math.PI) * 0.4, 0.3); return { dy: Math.abs(S(u * 11)) * 0.06, face: 'red' }; },
  talk:   (a, u) => { L(a, -0.55 + S(u * 3.2) * 0.25, -0.15, 0, 0); return {}; },
  wave:   (a, u) => { L(a, 0, -2.9 + S(u * 9) * 0.3, 0, 0, 0.12); a.arms[1].rotation.z = -0.35; return {}; },
  cheer:  (a, u) => { L(a, -2.9, -2.9, 0, 0, 0.4 + S(u * 8) * 0.2); return { dy: Math.abs(S(u * 8)) * 0.08 }; },
  point:  (a, u) => { L(a, 0, -1.55, 0, 0); return {}; },
  hammer: (a, u) => { L(a, 0, -1.2 + Math.max(0, S(u * 5)) * 1.1, 0, 0, 0.1); return {}; },
  sad:    (a, u) => { L(a, 0.1, 0.1, 0, 0, 0.05); return { lean: 0.3 }; },
  nod:    (a, u) => { L(a, 0, 0, 0, 0); return { lean: u < 0.8 ? Math.max(0, S(u * Math.PI / 0.4)) * 0.14 : 0 }; },
  shake:  (a, u) => { L(a, 0, 0, 0, 0); return { turn: u < 1 ? S(u * Math.PI * 4) * 0.35 * (1 - u * 0.5) : 0 }; },
  shrug:  (a, u) => { const k = Math.min(1, u / 0.25); L(a, -0.35 * k, -0.35 * k, 0, 0, 0.12 - 0.84 * k); return { dy: 0.03 * k }; },
  facepalm: (a, u) => { const k = Math.min(1, u / 0.3); L(a, 0.05, -2.4 * k, 0, 0); a.arms[1].rotation.z = -0.12 - 0.38 * k; return { lean: 0.18 * k + S(u * 1.5) * 0.02 * k }; },
  jump:   (a, u) => { const h = u < 0.45 ? S(u / 0.45 * Math.PI) : 0; L(a, -2.8 * h, -2.8 * h, 0.45 * h, 0.45 * h, 0.12 + 0.3 * h); return { dy: 0.35 * h }; },
  // carry: both hands forward at chest (prop grip), eases in and holds
  carry:  (a, u) => { const k = Math.min(1, u / 0.25); L(a, -1.25 * k, -1.25 * k, 0, 0, 0.12 + 0.3 * k); return { lean: -0.04 * k }; },
  // throw: right arm winds back, snaps forward (release ~0.4 s), then rests
  throw:  (a, u) => { const x = u < 0.3 ? 1.0 * (u / 0.3) : u < 0.45 ? 1.0 - 3.4 * ((u - 0.3) / 0.15) : u < 1 ? -2.4 * (1 - (u - 0.45) / 0.55) : 0; L(a, 0, x, 0, 0); return { lean: u < 0.3 ? -0.12 * (u / 0.3) : u < 1 ? 0.15 * S(Math.min(1, (u - 0.3) / 0.7) * Math.PI) : 0 }; },
  // eat: right hand to mouth, small bites, loops
  eat:    (a, u) => { const k = Math.min(1, u / 0.3); L(a, -0.3 * k, -2.25 * k + S(u * 7) * 0.22 * k, 0, 0); a.arms[1].rotation.z = -0.12 - 0.35 * k; return { lean: 0.05 * k }; },
  // think: right hand to chin, left forearm across the belly, slow sway
  think:  (a, u) => { const k = Math.min(1, u / 0.35); L(a, -0.8 * k, -2.3 * k, 0, 0); a.arms[0].rotation.z = 0.12 + 0.6 * k; a.arms[1].rotation.z = -0.12 - 0.4 * k; return { lean: 0.06 * k, turn: S(u * 1.3) * 0.12 * k }; },
  // laugh: hands on the belly, leans back, body bounces, loops
  laugh:  (a, u) => { const k = Math.min(1, u / 0.2), b = Math.abs(S(u * 11)); L(a, (-0.75 - b * 0.15) * k, (-0.75 - b * 0.15) * k, 0, 0, 0.12 + 0.5 * k); return { dy: b * 0.05 * k, lean: (-0.16 + S(u * 2.2) * 0.1) * k }; },
  // faint: sways, tips over backwards (on the ground at 0.9 s), one small bounce, stays down
  faint:  (a, u) => { const w = Math.min(1, u / 0.4), f = Math.min(1, Math.max(0, (u - 0.4) / 0.5)), d = f * f, b = u > 0.9 && u < 1.15 ? S((u - 0.9) / 0.25 * Math.PI) : 0; L(a, -0.5 * w - 0.9 * d, -0.5 * w - 0.9 * d, -0.1 * d, 0.1 * d, 0.12 - 1.1 * d); return { lean: 0.08 * S(w * Math.PI) - 1.5 * d + 0.12 * b, dy: 0.06 * d, face: 'pale' }; },
  // sneak: crouched lean, hands up in front, long slow steps, loops
  sneak:  (a, u) => { const w = S(u * 4); L(a, -1.1 + w * 0.2, -1.1 - w * 0.2, -w * 0.6, w * 0.6, 0.05); return { lean: 0.38, dy: Math.abs(w) * 0.02, turn: w * 0.08 }; },
  // bow: right arm across the belly, deep bow, back up at 1.5 s, then rests
  bow:    (a, u) => { const k = u < 0.45 ? S(u / 0.45 * Math.PI / 2) : u < 1 ? 1 : u < 1.5 ? 1 - S((u - 1) / 0.5 * Math.PI / 2) : 0; L(a, 0.5 * k, -0.9 * k, 0, 0); a.arms[1].rotation.z = -0.12 - 0.55 * k; return { lean: 0.95 * k }; },
  // dance: arms go up in turn, body swings left and right, loops
  dance:  (a, u) => { const w = S(u * 6); L(a, -1.6 - w * 1.2, -1.6 + w * 1.2, w * 0.35, -w * 0.35, 0.35); return { dy: Math.abs(S(u * 6)) * 0.07, turn: w * 0.45 }; },
  // Salute and listen hold a hand at the brow or ear.
  salute: (a, u) => { const k = Math.min(1, u / 0.28); L(a, 0, -2.35 * k, 0, 0); a.arms[1].rotation.z = -0.12 - 0.4 * k; return { lean: -0.05 * k }; },
  listen: (a, u) => { const k = Math.min(1, u / 0.35); L(a, 0, -1.65 * k, 0, 0); a.arms[1].rotation.z = -0.12 - 0.65 * k; return { turn: 0.22 * k, lean: 0.08 * k }; },
  scan: (a, u) => { L(a, 0, 0, 0, 0); return { turn: S(u * 1.8) * 0.75 }; },
  // Two claps, then rest.
  clap: (a, u) => { const k = u < 1 ? Math.abs(S(u * Math.PI * 4)) : 0; L(a, -1.35 * k, -1.35 * k, 0, 0); a.arms[0].rotation.z = 0.12 + 0.95 * k; a.arms[1].rotation.z = -0.12 - 0.95 * k; return {}; },
  stomp: (a, u) => { const k = u < 1 ? Math.max(0, S(u * Math.PI * 4)) : 0; L(a, -0.15 * k, -0.15 * k, 0, -0.75 * k); return { lean: 0.12 * k }; },
  // Look through imaginary binoculars; hold while observing.
  peer: (a, u) => { const k = Math.min(1, u / 0.4); L(a, -2.4 * k, -2.4 * k, 0, 0, 0.12 + 0.35 * k); return { lean: 0.12 * k, turn: S(u * 1.4) * 0.2 * k }; },
  present: (a, u) => { const k = Math.min(1, u / 0.4); L(a, -0.15, -1.1 * k, 0, 0); a.arms[1].rotation.z = -0.12 - 1.1 * k; return { turn: 0.2 * k }; },
  doubletake: (a, u) => { const k = u < 0.25 ? u / 0.25 : u < 0.55 ? 1 - (u - 0.25) / 0.3 : u < 0.75 ? (u - 0.55) / 0.2 : u < 1.3 ? 1 - (u - 0.75) / 0.55 : 0; L(a, -0.2 * k, -0.2 * k, 0, 0); return { turn: 0.8 * k, lean: -0.14 * k }; },
  inspect: (a, u) => { const k = Math.min(1, u / 0.4); L(a, -0.2, -0.65 * k, 0, 0); return { lean: 0.42 * k, turn: S(u * 2) * 0.12 * k }; },
  catchball: (a, u) => { const k = u < .35 ? u/.35 : u < .65 ? 1-(u-.35)/.3*.35 : Math.max(0,.65-(u-.65)/.7*.65); L(a,-1.7*k,-1.7*k,0,0,.12+.4*k); return { lean:-.12*k }; },
  row: (a, u) => { const w=S(u*3.4); L(a,-.9-w*.75,-.9-w*.75,0,0,.22); return { lean:w*.22 }; },
  brace: (a, u) => { const k=Math.min(1,u/.3);L(a,-.55*k,-.55*k,.15*k,-.15*k,.12+.23*k);return {lean:.42*k,shake:S(u*13)*.015*k}; },
  duck: (a, u) => { const k=u<.22?u/.22:u<.8?1:u<1.3?1-(u-.8)/.5:0;L(a,-2.1*k,-2.1*k,.1*k,.1*k,.12+.1*k);return {lean:.7*k}; },
  lookup: (a, u) => { const k=Math.min(1,u/.4);L(a,0,0,0,0);return {lean:-.4*k,turn:S(u*1.5)*.16*k}; }
};
