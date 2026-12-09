"""Followerstadt local server: serves the page and saves the town to data/stadt.json.

Run: python server.py [port]   (default 8792)
POST /save?city=<id>  body = town state JSON  -> data/stadt.json (youtube / Narrenfels)
                       or data/stadt-instagram.json, data/stadt-tiktok.json (atomic write)
A backup goes to data/backup/ at most once per hour, and ALWAYS before a save that
would shrink the follower register (so a reset or bug can never silently lose followers).
"""
import http.server, json, os, shutil, sys, time

ROOT = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(ROOT, "data")
BACKUP = os.path.join(DATA, "backup")
STATE = os.path.join(DATA, "stadt.json")
# one save file per region; the whitelist keeps a query value from naming any other path
FILES = {"youtube": STATE, "instagram": os.path.join(DATA, "stadt-instagram.json"), "tiktok": os.path.join(DATA, "stadt-tiktok.json"),
         "test": os.path.join(DATA, "stadt-test.json")}   # localhost sandbox; only the sync (index.html?echt) writes stadt.json
os.makedirs(BACKUP, exist_ok=True)


def backup(state, reason):
    if os.path.exists(state):
        name = os.path.splitext(os.path.basename(state))[0]
        dst = os.path.join(BACKUP, time.strftime(name + "-%Y%m%d-%H%M%S-") + reason + ".json")
        shutil.copy2(state, dst)


def last_backup_age(state):
    name = os.path.splitext(os.path.basename(state))[0] + "-2"   # "stadt-2…" must not match "stadt-tiktok-…"
    files = [os.path.join(BACKUP, f) for f in os.listdir(BACKUP) if f.startswith(name)]
    return time.time() - max((os.path.getmtime(f) for f in files), default=0)


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_POST(self):
        path, _, query = self.path.partition("?")
        city = dict(p.split("=", 1) for p in query.split("&") if "=" in p).get("city", "youtube")
        if path != "/save" or city not in FILES:
            return self.send_error(404)
        STATE = FILES[city]
        try:
            data = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))))
            if not isinstance(data, dict) or not isinstance(data.get("register"), list):
                raise ValueError("register missing")
        except Exception as e:
            return self.send_error(400, str(e))
        old_reg = 0
        if os.path.exists(STATE):
            try:
                old_reg = len(json.load(open(STATE, encoding="utf-8")).get("register", []))
            except Exception:
                old_reg = 10**9   # unreadable old file: keep a copy before overwriting
        if len(data["register"]) < old_reg:
            backup(STATE, "vor-verkleinerung")
        elif last_backup_age(STATE) > 3600:
            backup(STATE, "stuendlich")
        tmp = STATE + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=1)
        os.replace(tmp, STATE)
        self.send_response(204)
        self.end_headers()



port = int(sys.argv[1]) if len(sys.argv) > 1 else 8792
print(f"Followerstadt: http://localhost:{port}  (data: {STATE})")
http.server.ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
