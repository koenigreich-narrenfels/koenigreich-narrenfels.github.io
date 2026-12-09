# Followerstadt connectors: spec

Goal: bring followers (houses) and comments (job wishes) from YouTube, Instagram and TikTok into the town,
without scraping (forbidden by the platforms' terms; see Notion "Konzept: Follower Stadt").

## Pieces

| File | Role |
|---|---|
| `config.json` | Which platform is on, its account ids, which city it feeds. No secrets. |
| `secrets.json` | API keys and tokens (created by the user when a channel exists). Never published, never logged. Env vars override it. |
| `adapters/youtube.mjs`, `adapters/instagram.mjs`, `adapters/tiktok.mjs` | Read one platform through its official API. |
| `adapters/inbox.mjs` | Manual input: names and comments pasted into `inbox/` text files (the fallback for what an API cannot give). |
| `ids.mjs` | Stable resident ids per platform: `yt_000001`, `ig_000001`, `tt_000001`, in order of first sight. Stored in `state/ids.json`. |
| `sync.mjs` | Runs the adapters, applies the result to the town through the page's own rules, exports the public snapshot. |

## Adapter contract

Every adapter exports `async function collect({ config, secrets, fetch = globalThis.fetch, now = new Date() })` and returns

```js
{
  platform: 'youtube' | 'instagram' | 'tiktok',
  ok: true,                    // false when the platform is disabled, misconfigured or the API failed
  error: null | 'text',        // German-free English message for the log; never contains a secret
  followerCount: null | number,
  followers: [{ handle, name }],   // only names the API really gives (new followers to move in)
  comments: [{ id, handle, text, publishedAt }],   // newest first is fine; sync dedupes by id
  notes: ['text']              // limits worth logging, e.g. "Instagram gives no follower names"
}
```

Rules:
- A disabled platform (`config.platforms.<p>.enabled !== true`) returns `ok:false, error:'disabled'` without any network call.
- Missing credentials return `ok:false` with a clear error naming the missing key (not its value).
- Network/API errors never throw out of `collect`; they become `ok:false, error`.
- No dependencies: Node 22+ built-ins and global `fetch` only. ES modules (`.mjs`).
- Handles are normalised: trim, strip a leading `@`.

## Platform specifics (official APIs only)

- **YouTube Data API v3**
  - followerCount: `channels?part=statistics&id=<channelId>&key=<apiKey>` → `subscriberCount`.
  - comments: `commentThreads?part=snippet&allThreadsRelatedToChannelId=<channelId>&maxResults=100&order=time&key=<apiKey>`; handle = `authorDisplayName`, text = `textOriginal`, id = thread id, follow `nextPageToken` up to `maxPages` (config, default 3).
  - followers (names): `subscriptions?part=subscriberSnippet&mySubscribers=true&maxResults=50` with an OAuth access token from a refresh token (`https://oauth2.googleapis.com/token`, grant_type=refresh_token, client_id, client_secret, refresh_token). Only subscribers with public subscriptions are listed: put that in `notes`. Without OAuth secrets, followers = [] and a note.
- **Instagram Graph API** (professional account linked to a Facebook page)
  - followerCount: `https://graph.facebook.com/v21.0/<igUserId>?fields=followers_count&access_token=<token>`.
  - comments: `<igUserId>/media?fields=id,comments.limit(50){id,username,text,timestamp}&limit=<mediaLimit default 10>`.
  - followers: the API gives no follower names → `followers: []` + note "use inbox".
- **TikTok** (Display API v2)
  - followerCount: `https://open.tiktokapis.com/v2/user/info/?fields=follower_count` with `Authorization: Bearer <accessToken>`.
  - comments and follower names: not available to normal apps → empty + note "use inbox".

## Inbox (manual)

Files in `inbox/`, one per platform and kind: `youtube-follower.txt`, `youtube-kommentare.txt`, `instagram-…`, `tiktok-…`.
- follower file: one handle per line (commas also split). Lines starting with `#` are comments.
- kommentare file: `Name: text` per line, the same format the town page already reads.
- `collect` returns their content (comments get id `inbox:<sha1 of line>`), and `archiveInbox(platform)` moves processed lines to `inbox/archiv/<platform>-<date>.txt` and leaves the header lines. Never delete user text.
