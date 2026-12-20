"""Kleiner Webserver für die Browsertests.

    /bereit                  antwortet mit „ja“, sobald der Server läuft
    /schaubild/NAME.html     das Schaubild NAME als eigene Seite, bei jedem
                             Abruf frisch aus schaubilder/ gebaut
    /seite/...               die gebaute Kursseite aus _site/

Playwright startet ihn selbst (siehe playwright.config.js). Von Hand:
    uv run python tests/hilfen/server.py 8770
"""

import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

KURS = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(KURS))
from schaubild import schaubild_html  # noqa: E402

SEITE = KURS / "_site"


class Anfrage(SimpleHTTPRequestHandler):
    def do_GET(self):
        pfad = self.path.split("?")[0]
        if pfad == "/bereit":
            return self.antworte(200, "text/plain", "ja")
        if pfad.startswith("/schaubild/") and pfad.endswith(".html"):
            name = pfad.removeprefix("/schaubild/").removesuffix(".html")
            try:
                return self.antworte(200, "text/html", schaubild_html(name))
            except Exception as fehler:  # noqa: BLE001  (unbekanntes Schaubild)
                return self.antworte(404, "text/plain", str(fehler))
        if pfad.startswith("/seite/"):
            self.path = self.path.removeprefix("/seite")
            return super().do_GET()
        return self.antworte(404, "text/plain", "unbekannt")

    def antworte(self, code, art, text):
        daten = text.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", f"{art}; charset=utf-8")
        self.send_header("Content-Length", str(len(daten)))
        self.end_headers()
        self.wfile.write(daten)

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8770
    ThreadingHTTPServer(("127.0.0.1", port), partial(Anfrage, directory=str(SEITE))).serve_forever()
