#!/usr/bin/env python3
"""Local-only launcher for SharkGPT Linux light edition."""

import http.server
import os
import secrets
import shutil
import subprocess
import threading
import time
import urllib.parse
import webbrowser
from pathlib import Path


APP_DIR = Path(__file__).resolve().parent
SITE_DIR = APP_DIR / "site"
SESSION = secrets.token_urlsafe(24)
IDLE_LIMIT_SECONDS = 15 * 60


class SharkGPTServer(http.server.ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = False

    def __init__(self, address, handler):
        super().__init__(address, handler)
        self.started_at = time.monotonic()
        self.last_activity = self.started_at
        self.origin = "http://127.0.0.1:{}".format(self.server_port)
        self.host_header = "127.0.0.1:{}".format(self.server_port)
        self.closing = threading.Event()


class Handler(http.server.SimpleHTTPRequestHandler):
    server_version = "SharkGPTLinux/1.0"
    sys_version = ""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(SITE_DIR), **kwargs)

    def _local_request(self):
        return self.headers.get("Host", "").lower() == self.server.host_header.lower()

    def _send_empty(self, status):
        self.send_response(status)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def _send_bridge(self):
        token = SESSION
        script = """(() => {
  const token = %s;
  document.title = 'SharkGPT Linux v1.0';
  const heartbeat = () => fetch('/__sharkgpt/heartbeat?token=' + encodeURIComponent(token), {cache:'no-store', credentials:'same-origin'}).catch(() => {});
  heartbeat();
  const timer = setInterval(heartbeat, 20000);
  window.addEventListener('pagehide', () => {
    clearInterval(timer);
    const body = new URLSearchParams({token}).toString();
    navigator.sendBeacon('/__sharkgpt/close', new Blob([body], {type:'application/x-www-form-urlencoded'}));
  }, {once:true});
})();
""" % repr(token)
        body = script.encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "text/javascript; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _valid_token(self, value):
        return secrets.compare_digest(value or "", SESSION)

    def do_GET(self):
        if not self._local_request():
            self._send_empty(403)
            return

        parsed = urllib.parse.urlsplit(self.path)
        if parsed.path == "/__sharkgpt/bridge.js":
            self._send_bridge()
            return
        if parsed.path == "/__sharkgpt/heartbeat":
            token = urllib.parse.parse_qs(parsed.query).get("token", [""])[0]
            if not self._valid_token(token):
                self._send_empty(403)
                return
            self.server.last_activity = time.monotonic()
            self._send_empty(204)
            return
        if parsed.path == "/":
            self.send_response(302)
            self.send_header("Location", "/assistant.html?edition=linux-v1.0")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return

        if parsed.path == "/assistant.html":
            candidate = (SITE_DIR / "assistant.html").resolve()
            body = candidate.read_bytes()
            marker = b"</body>"
            bridge = b'<script src="/__sharkgpt/bridge.js" defer></script>'
            if marker in body:
                body = body.replace(marker, bridge + marker, 1)
            self.server.last_activity = time.monotonic()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Referrer-Policy", "no-referrer")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return

        self.server.last_activity = time.monotonic()
        super().do_GET()

    def do_HEAD(self):
        if not self._local_request():
            self._send_empty(403)
            return
        self.server.last_activity = time.monotonic()
        super().do_HEAD()

    def do_POST(self):
        parsed = urllib.parse.urlsplit(self.path)
        if (not self._local_request() or parsed.path != "/__sharkgpt/close"
                or self.headers.get("Origin") != self.server.origin):
            self._send_empty(403)
            return
        length = min(int(self.headers.get("Content-Length", "0") or "0"), 256)
        body = self.rfile.read(length).decode("utf-8", errors="replace")
        token = urllib.parse.parse_qs(body).get("token", [""])[0]
        if not self._valid_token(token):
            self._send_empty(403)
            return
        self._send_empty(204)
        self.server.closing.set()
        threading.Thread(target=self.server.shutdown, daemon=True).start()

    def list_directory(self, path):
        self.send_error(404)

    def translate_path(self, path):
        decoded = urllib.parse.unquote(urllib.parse.urlsplit(path).path)
        target = (SITE_DIR / decoded.lstrip("/")).resolve()
        if target != SITE_DIR and SITE_DIR not in target.parents:
            return str(SITE_DIR / "__blocked_path__")
        return str(target)

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        super().end_headers()

    def log_message(self, fmt, *args):
        if args and str(args[1] if len(args) > 1 else "").startswith("4"):
            super().log_message(fmt, *args)


def open_browser(url):
    if os.environ.get("SHARKGPT_NO_BROWSER") == "1":
        return False
    candidates = (
        "chromium", "chromium-browser", "google-chrome-stable", "google-chrome",
        "brave-browser", "microsoft-edge-stable", "microsoft-edge",
    )
    for name in candidates:
        executable = shutil.which(name)
        if executable:
            try:
                subprocess.Popen(
                    [executable, "--app=" + url, "--no-first-run", "--no-default-browser-check"],
                    stdin=subprocess.DEVNULL,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                    start_new_session=True,
                )
                return True
            except OSError:
                continue
    try:
        return bool(webbrowser.open_new(url))
    except Exception:
        return False


def stop_when_idle(server):
    while not server.closing.wait(15):
        if time.monotonic() - server.last_activity > IDLE_LIMIT_SECONDS:
            server.closing.set()
            threading.Thread(target=server.shutdown, daemon=True).start()
            return


def main():
    if not SITE_DIR.is_dir() or not (SITE_DIR / "assistant.html").is_file():
        raise SystemExit("Fichiers SharkGPT introuvables dans le dossier site.")
    server = SharkGPTServer(("127.0.0.1", 0), Handler)
    url = server.origin + "/assistant.html?edition=linux-v1.0"
    print("SharkGPT Linux v1.0 · assistant local prêt : " + url, flush=True)
    threading.Thread(target=stop_when_idle, args=(server,), daemon=True).start()
    open_browser(url)
    try:
        server.serve_forever(poll_interval=0.25)
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
        print("Serveur local SharkGPT arrêté.", flush=True)


if __name__ == "__main__":
    main()
