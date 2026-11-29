import mimetypes
import os
import pathlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote, urlsplit

HERE = pathlib.Path(__file__).resolve().parent
DIST = HERE / "dist"
SEGMENTS = HERE / "segments"


class D5Handler(BaseHTTPRequestHandler):
    server_version = "d5"

    def log_message(self, *args):
        pass

    def do_GET(self):
        self.serve(False)

    def do_HEAD(self):
        self.serve(True)

    def send_missing(self):
        self.send_response(404)
        self.end_headers()

    def serve(self, head_only):
        raw = unquote(urlsplit(self.path).path)
        if raw.startswith("/segments/"):
            base = SEGMENTS
            target = SEGMENTS / raw[len("/segments/"):]
        else:
            base = DIST
            target = DIST / (raw.lstrip("/") or "index.html")
        try:
            resolved = target.resolve()
            anchored = base.resolve()
        except OSError:
            return self.send_missing()
        if resolved != anchored and anchored not in resolved.parents:
            return self.send_missing()
        if resolved.is_dir():
            resolved = resolved / "index.html"
        if not resolved.is_file():
            return self.send_missing()
        body = resolved.read_bytes()
        mime, _ = mimetypes.guess_type(str(resolved))
        self.send_response(200)
        self.send_header("Content-Type", mime or "application/octet-stream")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        if not head_only:
            self.wfile.write(body)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "3000"))
    print("d5 serving on port " + str(port))
    ThreadingHTTPServer(("0.0.0.0", port), D5Handler).serve_forever()
