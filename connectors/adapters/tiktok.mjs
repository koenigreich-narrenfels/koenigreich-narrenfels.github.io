import { empty, precheck, getJson, safeError, fail } from './util.mjs';

export async function collect({ config, secrets, fetch = globalThis.fetch } = {}) {
  const token = secrets?.tiktok?.accessToken;
  const bad = precheck('tiktok', config, [['tiktok.accessToken', token]]);
  if (bad) return bad;
  const out = empty('tiktok');
  try {
    const d = await getJson(fetch, 'https://open.tiktokapis.com/v2/user/info/?fields=follower_count', {
      headers: { authorization: `Bearer ${token}` },
    });
    out.followerCount = d.data?.user?.follower_count ?? null;
  } catch (e) {
    return fail('tiktok', safeError(e, secrets));
  }
  out.notes.push('TikTok gives no comments or follower names to normal apps: use inbox');
  return out;
}
