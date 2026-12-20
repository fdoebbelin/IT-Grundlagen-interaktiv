"""Zeilenmagie %schaubild für Jupyter: zeigt ein interaktives Schaubild an.

Laden im Notebook mit ``%load_ext schaubild``, danach in einer Zelle::

    %schaubild 10-stellenwerte

Der Name verweist auf die Datei ``schaubilder/10-stellenwerte.js``. Das ist
ein gewöhnlicher p5.js-Sketch (``setup``/``draw``), der die gemeinsamen
Bausteine aus ``schaubilder/gemeinsam.js`` und die Rechenfunktionen aus
``schaubilder/rechnen.js`` benutzen darf. So bleibt der Code aus der Lektion
heraus: Die Lernenden sehen nur Text und Schaubild.

Optional folgen Breite und Höhe des Anzeigebereichs (Standard 640 x 420)::

    %schaubild 10-stellenwerte 640 300

Das Schaubild läuft in einem abgeschotteten iframe mit p5.js 2 von jsDelivr.
Sobald es läuft, passt sich der Rahmen an Leinwand und Bedienelemente an.
Fehlermeldungen erscheinen in einer roten Zeile unter dem Schaubild.
"""

import argparse
import html
import json
import shlex
from pathlib import Path

from IPython.core.error import UsageError
from IPython.core.magic import Magics, line_magic, magics_class
from IPython.display import display

P5_VERSION = "2"
ORDNER = Path(__file__).resolve().parent / "schaubilder"
# Werden vor jedem Schaubild geladen, in dieser Reihenfolge.
GEMEINSAM_JS = ["rechnen.js", "gemeinsam.js"]
GEMEINSAM_CSS = "gemeinsam.css"
BREITE, HOEHE = 640, 420
RAND = 16

# Was das Schaubild im iframe darf: nur Skripte ausführen. Es bleibt von der
# Notebook-Seite getrennt (kein allow-same-origin).
SANDBOX = "allow-scripts"

_RAHMEN = """<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<style>
{css}
</style>
<script>
(function () {{
  const zuText = (wert) => {{
    if (typeof wert === "string") return wert;
    if (wert && wert.message) return (wert.name && wert.name !== "Error" ? wert.name + ": " : "") + wert.message;
    try {{ return JSON.stringify(wert); }} catch (e) {{ return String(wert); }}
  }};
  // Meldungen, bevor die Fehlerzeile existiert, warten, bis die Seite steht.
  const wartend = [];
  function schreibe(text) {{
    const ziel = document.getElementById("fehler");
    if (!ziel) {{ wartend.push(text); return; }}
    const zeile = document.createElement("div");
    zeile.className = "fehler";
    zeile.textContent = text;
    ziel.appendChild(zeile);
  }}
  // Schaubilder geben nichts aus. Fehler aber sollen sichtbar werden, auch
  // für die Prüfung (werkzeuge/pruefen.py).
  const fehler = console.error.bind(console);
  console.error = (...werte) => {{ fehler(...werte); schreibe("Fehler: " + werte.map(zuText).join(" ")); }};
  // p5.js 2 verschluckt Fehler aus setup(). Deshalb werden die Funktionen
  // des Schaubilds nach dem Laden umhüllt und melden ihre Fehler selbst.
  function melde(f) {{
    if (f && typeof f === "object") {{
      if (f.__gemeldet) return;
      f.__gemeldet = true;
    }}
    schreibe("Fehler: " + zuText(f));
  }}
  window.__melde = melde;
  window.__umhuelle = function () {{
    const namen = ["setup", "draw", "mousePressed", "mouseReleased", "mouseClicked",
      "mouseMoved", "mouseDragged", "doubleClicked", "mouseWheel", "keyPressed",
      "keyReleased", "keyTyped", "windowResized"];
    for (const name of namen) {{
      const fn = window[name];
      if (typeof fn !== "function") continue;
      window[name] = function (...args) {{
        try {{
          const ergebnis = fn.apply(this, args);
          if (ergebnis && typeof ergebnis.then === "function") return ergebnis.catch(melde);
          return ergebnis;
        }} catch (e) {{
          melde(e);
          if (typeof noLoop === "function") noLoop();
        }}
      }};
    }}
  }};
  window.addEventListener("error", (e) => {{
    if (e.error && e.error.__gemeldet) return;
    melde(e.error || e.message);
  }});
  window.addEventListener("unhandledrejection", (e) => melde(e.reason));
  window.addEventListener("DOMContentLoaded", () => {{
    for (const text of wartend.splice(0)) schreibe(text);
    if (typeof p5 === "undefined")
      schreibe("Fehler: p5.js konnte nicht geladen werden (keine Internetverbindung?)");
  }});
}})();
</script>
<script src="https://cdn.jsdelivr.net/npm/p5@{version}/lib/p5.min.js"></script>
{gemeinsam}
</head>
<body>
<div id="fehler"></div>
<script>
// Schaubild {name}
{code}
</script>
<script>window.__umhuelle();</script>
<script>
// Meldet der Notebook-Seite, wie groß das Schaubild tatsächlich ist,
// damit der Rahmen genau passt (siehe _ANPASSEN).
(function () {{
  let zuletzt = "";
  function melde() {{
    const groesse = {{
      schaubild: true,
      breite: Math.ceil(document.documentElement.scrollWidth),
      hoehe: Math.ceil(document.body.getBoundingClientRect().height),
    }};
    const text = JSON.stringify(groesse);
    if (text === zuletzt) return;
    zuletzt = text;
    parent.postMessage(groesse, "*");
  }}
  new ResizeObserver(melde).observe(document.body);
  new MutationObserver(melde).observe(document.body, {{ childList: true, subtree: true }});
}})();
</script>
</body>
</html>
"""

# Läuft in der Notebook-Seite und setzt die Größe jedes Rahmens auf die Werte,
# die das Schaubild meldet. Ohne dieses Skript bleibt der Rahmen so groß, wie
# %schaubild ihn anlegt.
_ANPASSEN = """<script>
(function () {
  if (window.__schaubildrahmen) return;
  window.__schaubildrahmen = true;
  window.addEventListener("message", (e) => {
    const d = e.data;
    if (!d || d.schaubild !== true) return;
    for (const rahmen of document.querySelectorAll("iframe.schaubild")) {
      if (rahmen.contentWindow !== e.source) continue;
      if (d.breite) rahmen.style.width = d.breite + "px";
      rahmen.style.height = d.hoehe + "px";
    }
  });
})();
</script>"""


def _sicher(code):
    """Verhindert, dass ein ``</script`` im Code das Skript-Element beendet."""
    return code.replace("</script", "<\\/script")


def vorhandene():
    """Namen aller Schaubilder im Ordner, ohne die gemeinsamen Dateien."""
    gemeinsam = {Path(n).stem for n in GEMEINSAM_JS}
    return sorted(p.stem for p in ORDNER.glob("*.js") if p.stem not in gemeinsam)


def schaubild_datei(name):
    datei = ORDNER / f"{name}.js"
    if not datei.is_file():
        bekannt = ", ".join(vorhandene()) or "keine"
        raise UsageError(f"Kein Schaubild {name!r} in {ORDNER}. Vorhanden: {bekannt}.")
    return datei


def schaubild_html(name, version=P5_VERSION):
    """Baut die vollständige HTML-Seite für ein Schaubild."""
    code = schaubild_datei(name).read_text(encoding="utf-8")
    gemeinsam = "".join(
        f"<script>\n// {datei}\n{_sicher((ORDNER / datei).read_text(encoding='utf-8'))}\n</script>\n"
        for datei in GEMEINSAM_JS
    )
    return _RAHMEN.format(
        css=(ORDNER / GEMEINSAM_CSS).read_text(encoding="utf-8"),
        version=version,
        gemeinsam=gemeinsam,
        name=name,
        code=_sicher(code),
    )


def schaubild_iframe(name, breite=BREITE, hoehe=HOEHE, version=P5_VERSION):
    """Bettet die Schaubild-Seite als iframe ein, wie sie im Notebook erscheint."""
    seite = html.escape(schaubild_html(name, version), quote=True)
    titel = html.escape(f"Schaubild {name}", quote=True)
    return (
        f'<iframe class="schaubild" title="{titel}" srcdoc="{seite}" '
        f'width="{breite + RAND}" height="{hoehe + RAND}" sandbox="{SANDBOX}" '
        'style="border: 0; display: block; max-width: 100%;"></iframe>'
        + _ANPASSEN
    )


def _argumente(zeile):
    parser = argparse.ArgumentParser(prog="%schaubild", add_help=False)
    parser.add_argument("name")
    parser.add_argument("breite", nargs="?", type=int, default=BREITE)
    parser.add_argument("hoehe", nargs="?", type=int, default=HOEHE)
    parser.add_argument("--version", default=P5_VERSION)
    try:
        return parser.parse_args(shlex.split(zeile))
    except SystemExit:
        raise UsageError("Aufruf: %schaubild name [breite] [hoehe] [--version X]") from None


@magics_class
class SchaubildMagics(Magics):
    @line_magic
    def schaubild(self, zeile):
        """%schaubild name [breite] [hoehe] [--version X]

        Zeigt das Schaubild aus schaubilder/<name>.js an.
        """
        args = _argumente(zeile)
        # Als rohes text/html ausgeben: IPython.display.HTML warnt bei jedem
        # Inhalt, der mit <iframe beginnt ("Consider using IFrame instead").
        display({"text/html": schaubild_iframe(args.name, args.breite, args.hoehe, args.version)},
                raw=True)


def load_ipython_extension(ipython):
    ipython.register_magics(SchaubildMagics)


if __name__ == "__main__":
    # Vorschau ohne Jupyter: python schaubild.py NAME > vorschau.html
    import sys

    print(schaubild_html(sys.argv[1]) if len(sys.argv) > 1 else json.dumps(vorhandene()))
