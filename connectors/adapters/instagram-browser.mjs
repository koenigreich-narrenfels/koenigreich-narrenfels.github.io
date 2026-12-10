// Instagram without a Meta app (owner decision 2026-12-10): Claude reads the notification list (filters "Neue Follower"
// and "Kommentare") in its own logged-in browser pane and writes connectors/inbox/instagram-lesung.json:
//   { at, followerCount, followers: [{ name, at }], comments: [{ name, text, at }] }   (at = ISO time, to the hour)
// This adapter only turns that file into the usual adapter result; sync.mjs --only instagram applies it to Instad.
// The file is .json, so the cloud state (inbox/*.txt only) never carries it.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { empty, fail, normHandle } from './util.mjs';

export const LESUNG = join(dirname(fileURLToPath(import.meta.url)), '..', 'inbox', 'instagram-lesung.json');

// Notifications carry no comment id: name + text is stable across readings, so a comment is applied once.
const commentId = (name, text) => 'ig_' + createHash('sha1').update(`${name}\n${text}`).digest('hex').slice(0, 16);

export async function collect() {
  if (!existsSync(LESUNG)) return fail('instagram', 'no reading yet: Claude reads the notifications into inbox/instagram-lesung.json');
  let l;
  try { l = JSON.parse(readFileSync(LESUNG, 'utf8')); } catch (e) { return fail('instagram', `instagram-lesung.json unreadable: ${e.message}`); }
  const out = empty('instagram');
  out.followerCount = l.followerCount ?? null;
  out.followers = (l.followers ?? []).map(f => ({ handle: normHandle(f.name), at: f.at ?? null }));
  out.comments = (l.comments ?? []).filter(c => c.name && c.text)
    .map(c => ({ id: commentId(normHandle(c.name), c.text), handle: normHandle(c.name), text: c.text, publishedAt: c.at ?? null }));
  out.notes.push(`reading from ${l.at ?? 'unknown time'}`);
  return out;
}
