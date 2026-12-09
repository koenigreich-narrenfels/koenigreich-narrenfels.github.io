// One-time sign-in for YouTube subscriber names: gets an OAuth refresh token and stores it in secrets.json.
// Needs youtube.clientId + youtube.clientSecret (OAuth client of type "Desktop app") in secrets.json.
// Run: node connectors/youtube-auth.mjs   -> open the printed link, sign in AS THE TUBETAL CHANNEL, allow read access.
// The token never appears on screen; only secrets.json receives it.
import { createServer } from 'http';
import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { randomBytes } from 'crypto';

const FILE = fileURLToPath(new URL('secrets.json', import.meta.url));
const secrets = JSON.parse(readFileSync(FILE, 'utf8'));
const yt = secrets.youtube ?? {};
if (!yt.clientId || !yt.clientSecret) {
  console.error('secrets.json: youtube.clientId and youtube.clientSecret are missing (OAuth client, type "Desktop app").');
  process.exit(1);
}
const state = randomBytes(16).toString('hex');   // ties the answer to this request
const server = createServer(async (req, res) => {
  const u = new URL(req.url, 'http://127.0.0.1');
  if (u.pathname !== '/callback') { res.writeHead(404).end(); return; }
  const code = u.searchParams.get('code');
  if (u.searchParams.get('state') !== state || !code) {
    res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' }).end('Abgebrochen oder ungültige Antwort.');
    console.error('Sign-in failed:', u.searchParams.get('error') ?? 'state mismatch'); server.close(); return;
  }
  try {
    const r = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ code, client_id: yt.clientId, client_secret: yt.clientSecret, redirect_uri: redirect, grant_type: 'authorization_code' }).toString(),
    });
    const t = await r.json();
    if (!r.ok || !t.refresh_token) throw new Error(`${r.status} ${t.error ?? 'no refresh_token (remove the app under myaccount.google.com/permissions and run again)'}`);
    secrets.youtube = { ...yt, refreshToken: t.refresh_token };
    writeFileSync(FILE, JSON.stringify(secrets, null, 2) + '\n');
    res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' }).end('Fertig. Tubetal darf jetzt die Abonnenten lesen. Dieses Fenster kann zu.');
    console.log('Refresh token saved to secrets.json.');
  } catch (e) {
    res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' }).end('Fehler beim Token-Tausch, siehe Konsole.');
    console.error('Token exchange failed:', e.message);
  }
  server.close();
});
let redirect;
server.listen(0, '127.0.0.1', () => {
  redirect = `http://127.0.0.1:${server.address().port}/callback`;
  const url = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
    client_id: yt.clientId, redirect_uri: redirect, response_type: 'code', state,
    scope: 'https://www.googleapis.com/auth/youtube.readonly', access_type: 'offline', prompt: 'consent',
  });
  console.log('Open this link, sign in as the Tubetal channel and allow access:\n\n' + url + '\n');
});
