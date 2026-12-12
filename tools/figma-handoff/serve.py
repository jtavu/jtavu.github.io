"""Local server for the Figma round trip. Run from the repo root:
    python3 tools/figma-handoff/serve.py . tools/figma-handoff/out 47961
GET serves the site with clean URLs and CORS (so the Figma tab can read pages and photos),
POST /save?name=... writes captured JSON into the out folder."""
import http.server, os, sys, functools, urllib.parse
ROOT = os.path.abspath(sys.argv[1]); OUT = os.path.abspath(sys.argv[2]); PORT = int(sys.argv[3])
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "*")
        self.send_header("Access-Control-Allow-Private-Network", "true")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()
    def do_OPTIONS(self):
        self.send_response(204); self.end_headers()
    def send_head(self):
        p = self.path.split("?")[0].split("#")[0]
        fs = os.path.join(ROOT, p.lstrip("/"))
        if p != "/" and not os.path.splitext(p)[1] and os.path.isfile(fs + ".html"):
            self.path = p + ".html"
        return super().send_head()
    def do_POST(self):
        q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
        name = q.get("name", [""])[0]
        dest = os.path.abspath(os.path.join(OUT, name))
        if not name or not dest.startswith(OUT + os.sep):
            self.send_response(400); self.end_headers(); return
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        n = int(self.headers.get("Content-Length", 0))
        open(dest, "wb").write(self.rfile.read(n))
        self.send_response(200); self.end_headers(); self.wfile.write(b"ok")
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(H, directory=ROOT)).serve_forever()
