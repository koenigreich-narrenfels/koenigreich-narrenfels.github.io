import { empty, precheck, getJson, safeError, normHandle, qs, fail } from './util.mjs';

const API = 'https://graph.facebook.com/v21.0';

export async function collect({ config, secrets, fetch = globalThis.fetch } = {}) {
  const cfg = config?.platforms?.instagram ?? {};
  const token = secrets?.instagram?.accessToken;
  const bad = precheck('instagram', config, [['instagram.accessToken', token], ['instagram.igUserId', cfg.igUserId]]);
  if (bad) return bad;
  const out = empty('instagram');
  try {
    const u = await getJson(fetch, qs(`${API}/${cfg.igUserId}`, { fields: 'followers_count', access_token: token }));
    out.followerCount = u.followers_count ?? null;
    const m = await getJson(fetch, qs(`${API}/${cfg.igUserId}/media`, {
      fields: 'id,comments.limit(50){id,username,text,timestamp}', limit: cfg.mediaLimit ?? 10, access_token: token,
    }));
    for (const media of m.data ?? []) {
      for (const c of media.comments?.data ?? []) {
        out.comments.push({ id: c.id, handle: normHandle(c.username), text: c.text, publishedAt: c.timestamp });
      }
    }
  } catch (e) {
    return fail('instagram', safeError(e, secrets));
  }
  out.notes.push('Instagram gives no follower names: use inbox');
  return out;
}
