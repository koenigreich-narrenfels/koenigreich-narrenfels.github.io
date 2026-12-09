export const normHandle = (h) => String(h ?? '').trim().replace(/^@/, '');

// Strips secret values and credential query params from error text before it is logged.
export function safeError(err, secrets = {}) {
  let t = String(err?.message ?? err);
  for (const group of Object.values(secrets ?? {})) {
    for (const v of Object.values(group ?? {})) {
      if (typeof v === 'string' && v.length > 3) t = t.split(v).join('***');
    }
  }
  return t
    .replace(/\b(key|access_token|client_secret|refresh_token|client_id)=[^&\s"']+/gi, '$1=***')
    .slice(0, 300);
}

export const empty = (platform) => ({
  platform, ok: true, error: null, followerCount: null, followers: [], comments: [], notes: [],
});
export const fail = (platform, error) => ({ ...empty(platform), ok: false, error });

// Returns a failed result when the platform is off or a required value is missing, else null.
// required: [[keyName, value], ...]; only key names go into the error, never values.
export function precheck(platform, config, required) {
  if (config?.platforms?.[platform]?.enabled !== true) return fail(platform, 'disabled');
  const missing = required.filter(([, v]) => !v).map(([k]) => k);
  return missing.length ? fail(platform, `missing config/secret: ${missing.join(', ')}`) : null;
}

// Error text uses status + API message only, never the URL (it carries keys).
export async function getJson(fetch, url, init) {
  const res = await fetch(url, init);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = body?.error?.message ?? body?.error_description ?? (typeof body?.error === 'string' ? body.error : '');
    throw new Error(`HTTP ${res.status}${msg ? `: ${msg}` : ''}`);
  }
  return body;
}

export const qs = (base, params) => `${base}?${new URLSearchParams(params)}`;
