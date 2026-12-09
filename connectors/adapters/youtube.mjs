import { empty, precheck, getJson, safeError, normHandle, qs, fail } from './util.mjs';

const API = 'https://www.googleapis.com/youtube/v3';

// Follows nextPageToken up to maxPages and feeds every item to onItem.
async function paged(fetch, base, params, maxPages, init, onItem) {
  let token;
  for (let i = 0; i < maxPages; i++) {
    const d = await getJson(fetch, qs(base, token ? { ...params, pageToken: token } : params), init);
    (d.items ?? []).forEach(onItem);
    token = d.nextPageToken;
    if (!token) break;
  }
}

export async function collect({ config, secrets, fetch = globalThis.fetch } = {}) {
  const cfg = config?.platforms?.youtube ?? {};
  const s = secrets?.youtube ?? {};
  const bad = precheck('youtube', config, [['youtube.apiKey', s.apiKey], ['youtube.channelId', cfg.channelId]]);
  if (bad) return bad;
  const out = empty('youtube');
  const maxPages = cfg.maxPages ?? 3;
  try {
    const stats = await getJson(fetch, qs(`${API}/channels`, { part: 'statistics,contentDetails', id: cfg.channelId, key: s.apiKey }));
    const n = stats.items?.[0]?.statistics?.subscriberCount;
    out.followerCount = n == null ? null : Number(n);
    // newest upload = the video whose comments vote on the next event
    const uploads = stats.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
    if (uploads) {
      const pl = await getJson(fetch, qs(`${API}/playlistItems`, { part: 'snippet', playlistId: uploads, maxResults: 1, key: s.apiKey }));
      const v = pl.items?.[0]?.snippet;
      if (v?.resourceId?.videoId) out.latestVideo = { videoId: v.resourceId.videoId, title: v.title, publishedAt: v.publishedAt };
    }

    await paged(fetch, `${API}/commentThreads`, {
      part: 'snippet', allThreadsRelatedToChannelId: cfg.channelId, maxResults: 100, order: 'time', key: s.apiKey,
    }, maxPages, undefined, (it) => {
      const c = it.snippet?.topLevelComment?.snippet;
      if (c) out.comments.push({ id: it.id, handle: normHandle(c.authorDisplayName), channelId: c.authorChannelId?.value ?? null, text: c.textOriginal, publishedAt: c.publishedAt,
        likes: c.likeCount ?? 0, videoId: it.snippet?.videoId ?? c.videoId ?? null });
    });
  } catch (e) {
    return fail('youtube', safeError(e, secrets));
  }

  if (s.clientId && s.clientSecret && s.refreshToken) {
    // Subscriber names are optional: a failure here must not discard the count and comments.
    try {
      const tok = await getJson(fetch, 'https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          grant_type: 'refresh_token', client_id: s.clientId, client_secret: s.clientSecret, refresh_token: s.refreshToken,
        }).toString(),
      });
      await paged(fetch, `${API}/subscriptions`, { part: 'subscriberSnippet', mySubscribers: 'true', maxResults: 50 },
        maxPages, { headers: { authorization: `Bearer ${tok.access_token}` } }, (it) => {
          const t = normHandle(it.subscriberSnippet?.title);
          if (t) out.followers.push({ handle: t, name: t, channelId: it.subscriberSnippet?.channelId ?? null });   // channelId links subscriber title to comment @handle
        });
      // Comments show the @handle, subscriptions the channel title: look up each subscriber's @handle so both match.
      for (let i = 0; i < out.followers.length; i += 50) {
        const part = out.followers.slice(i, i + 50).filter(f => f.channelId);
        if (!part.length) continue;
        const ch = await getJson(fetch, qs(`${API}/channels`, { part: 'snippet', id: part.map(f => f.channelId).join(','), key: s.apiKey }));
        const byId = new Map((ch.items ?? []).map(c => [c.id, normHandle(c.snippet?.customUrl ?? '')]));
        for (const f of part) { const h = byId.get(f.channelId); if (h) { f.handle = h; f.name = h; } }
      }
      out.notes.push('YouTube lists only subscribers whose subscriptions are public');
    } catch (e) {
      out.notes.push(`YouTube subscriber names unavailable: ${safeError(e, secrets)}`);
    }
  } else {
    out.notes.push('No OAuth secrets (clientId, clientSecret, refreshToken): follower names unavailable, use inbox');
  }
  return out;
}
