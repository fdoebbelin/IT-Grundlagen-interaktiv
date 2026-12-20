"""Baut die Kursseite, die komplett im Browser läuft.

Aufruf aus dem Kursordner:

    uv run --group lite python werkzeuge/lite_bauen.py

Die Markdown-Module werden mit Jupytext in .ipynb-Notebooks umgewandelt und
zusammen mit ``schaubild.py`` und dem Ordner ``schaubilder/`` in einen
Inhaltsordner gelegt. Daraus baut ``voici build`` eine statische Seite in
``_site/`` mit zwei Fassungen jedes Moduls:

- ``voici/render/NAME.html``: Voici führt das Notebook beim Öffnen
  automatisch aus und zeigt nur Text und Schaubilder, ohne Code und ohne
  Jupyter-Oberfläche. Das ist die Fassung für die Lernenden.
- ``lab/index.html?path=NAME.ipynb``: JupyterLab mit eingeklappten
  Codezellen, für alle, die sehen wollen, wie die Schaubilder entstehen.

Als Kernel dient in beiden Fällen Pyodide (Python im Browser). Danach
bekommen die Voici-Seiten einen Stil für eine lesbare Zeilenbreite und einen
Link zurück zur Startseite, und ``index.html`` wird durch eine Übersicht der
Module ersetzt. Titel und Inhalt der Module stammen aus der Modultabelle in
``README.md``.
"""

import html
import re
import shutil
import subprocess
import sys
from pathlib import Path
from urllib.parse import quote

import jupytext

KURS = Path(__file__).resolve().parent.parent
INHALT = KURS / "_lite_inhalt"
ZIEL = KURS / "_site"
TITEL = "IT-Grundlagen zum Anfassen"
GITHUB = "https://github.com/fdoebbelin/IT-Grundlagen-interaktiv"

# Name des Pyodide-Kernels in JupyterLite. Damit öffnet sich jedes Modul
# ohne Rückfrage nach dem Kernel.
KERNEL = {"name": "python", "display_name": "Python (Pyodide)", "language": "python"}

# Wird in jede Voici-Seite eingefügt: lesbare Zeilenbreite und ein Link
# zurück zur Übersicht.
VOICI_KOPF = """<style id="kursstil">
  /* Voici legt seine Oberfläche (#main) absolut über die ganze Seite.
     Sie rückt um die Höhe der Navigationsleiste nach unten. */
  #main { top: 40px !important; height: calc(100% - 40px) !important; }
  #rendered_cells .jp-Cell { max-width: 880px; margin-left: auto; margin-right: auto; }
  .kursnavi { position: fixed; top: 0; left: 0; right: 0; height: 40px; z-index: 10;
              box-sizing: border-box; padding: 0 20px; display: flex; align-items: center;
              background: #f6f6f4; border-bottom: 1px solid #ddd;
              font: 14px/1.4 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  .kursnavi div { width: 100%; max-width: 880px; margin: 0 auto; }
  .kursnavi a { color: #2f6fd6; text-decoration: none; }
  .kursnavi a:hover { text-decoration: underline; }
</style>
"""
VOICI_NAVI = '<nav class="kursnavi"><div><a href="../../index.html">← Alle Module</a></div></nav>\n'

STARTSEITE = """<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titel}</title>
{konfiguration}
<style>
  body {{ margin: 0; font: 16px/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
         color: #222; background: #f6f6f4; }}
  main {{ max-width: 880px; margin: 0 auto; padding: 32px 20px 48px; }}
  h1 {{ font-size: 30px; margin: 0 0 8px; }}
  .einleitung {{ color: #444; margin: 0 0 24px; }}
  .module {{ list-style: none; padding: 0; margin: 0; display: grid; gap: 12px; }}
  .module a {{ display: block; padding: 14px 18px; background: #fff; border: 1px solid #ddd;
              border-radius: 10px; color: inherit; text-decoration: none; }}
  .module a:hover, .module a:focus-visible {{ border-color: #2f6fd6; outline: none;
              box-shadow: 0 0 0 2px rgba(47, 111, 214, 0.25); }}
  .nr {{ font-variant-numeric: tabular-nums; color: #6b6b6b; margin-right: 8px; }}
  .name {{ font-weight: 600; font-size: 18px; }}
  .ap1 {{ float: right; color: #b88a00; letter-spacing: 1px; }}
  .inhalt {{ display: block; color: #555; font-size: 14px; margin-top: 4px; }}
  .hinweis {{ font-size: 14px; color: #555; margin-top: 28px; }}
  .hinweis a {{ color: #2f6fd6; }}
</style>
</head>
<body>
<main>
<h1>{titel}</h1>
<p class="einleitung">Grundlagen der IT zum Ausprobieren: Jedes Modul erklärt ein Thema und hat
interaktive Schaubilder zum Anklicken, Einstellen und Durchspielen. Ausgerichtet auf Teil 1 der
Abschlussprüfung für Fachinformatikerinnen und Fachinformatiker. Beim ersten Öffnen eines
Moduls dauert es einige Sekunden, bis die Schaubilder erscheinen.</p>
<ul class="module">
{module}
</ul>
<p class="hinweis">AP1-Bezug: ●●● kommt in der Prüfung häufig vor · ●● hilft beim Verstehen · ● Vertiefung<br>
Wie die Schaubilder programmiert sind, zeigt dieselbe Sammlung
<a href="lab/index.html?path={erstes}">in JupyterLab mit Code</a>.
Quelltext und Themenplan stehen auf <a href="{github}">GitHub</a>.</p>
</main>
</body>
</html>
"""


def module():
    return sorted(KURS.glob("[0-9][0-9] *.md"))


def einklappen(notebook):
    """Klappt alle Codezellen ein: In JupyterLab sieht man nur deren Ausgabe."""
    for zelle in notebook.cells:
        if zelle.cell_type == "code":
            zelle.metadata.setdefault("jupyter", {})["source_hidden"] = True
            zelle.metadata["tags"] = sorted(set(zelle.metadata.get("tags", [])) | {"hide-input"})


def inhalt_vorbereiten():
    shutil.rmtree(INHALT, ignore_errors=True)
    INHALT.mkdir()
    for pfad in module():
        notebook = jupytext.read(pfad)
        notebook.metadata.pop("jupytext", None)
        notebook.metadata["kernelspec"] = KERNEL
        einklappen(notebook)
        jupytext.write(notebook, INHALT / f"{pfad.stem}.ipynb")
        print("umgewandelt:", pfad.name)
    shutil.copy(KURS / "schaubild.py", INHALT / "schaubild.py")
    shutil.copytree(KURS / "schaubilder", INHALT / "schaubilder")


def bauen():
    shutil.rmtree(ZIEL, ignore_errors=True)
    subprocess.run(
        [
            str(Path(sys.executable).parent / "voici"), "build",
            "--contents", str(INHALT),
            "--output-dir", str(ZIEL),
            "--lite-dir", str(KURS / "lite"),
            "--apps", "lab",
            "--apps", "voici",
        ],
        cwd=KURS,
        check=True,
    )
    # GitHub Pages soll Ordner mit Unterstrich nicht ausfiltern.
    (ZIEL / ".nojekyll").touch()


def voici_anpassen():
    """Fügt jeder Voici-Seite Stil und Rücklink ein."""
    for seite in sorted((ZIEL / "voici" / "render").glob("*.html")):
        text = seite.read_text(encoding="utf-8")
        if 'id="kursstil"' in text:
            continue
        text = text.replace("</head>", VOICI_KOPF + "</head>", 1)
        text = re.sub(r"(<body[^>]*>)", lambda m: m.group(1) + "\n" + VOICI_NAVI, text, count=1)
        seite.write_text(text, encoding="utf-8")
        print("angepasst:", seite.name)


def modultabelle():
    """Liest aus README.md: {Nummer: (Name, Inhalt, AP1)}."""
    zeilen = (KURS / "README.md").read_text(encoding="utf-8").splitlines()
    tabelle = {}
    for zeile in zeilen:
        teile = [t.strip() for t in zeile.strip().strip("|").split("|")]
        if len(teile) == 5 and re.fullmatch(r"\d\d", teile[0]):
            tabelle[teile[0]] = (teile[1], teile[3], teile[4])
    return tabelle


def startseite_schreiben():
    tabelle = modultabelle()
    eintraege = []
    for pfad in module():
        nr, name = pfad.stem[:2], pfad.stem[3:]
        _, inhalt, ap1 = tabelle.get(nr, (name, "", ""))
        url = "voici/render/" + quote(f"{pfad.stem}.html")
        eintraege.append(
            f'<li><a href="{url}"><span class="ap1" title="AP1-Bezug">{html.escape(ap1)}</span>'
            f'<span class="nr">{nr}</span><span class="name">{html.escape(name)}</span>'
            f'<span class="inhalt">{html.escape(inhalt)}</span></a></li>'
        )
    erstes = quote(f"{module()[0].stem}.ipynb")
    # JupyterLab liest beim Start die Konfiguration aus der index.html darüber.
    # Den Block der ursprünglichen Startseite deshalb übernehmen.
    alt = (ZIEL / "index.html").read_text(encoding="utf-8")
    treffer = re.search(r'<script id="jupyter-config-data".*?</script>', alt, re.S)
    if not treffer:
        sys.exit("Konfigurationsblock in _site/index.html nicht gefunden")
    (ZIEL / "index.html").write_text(
        STARTSEITE.format(
            titel=TITEL, konfiguration=treffer.group(0), module="\n".join(eintraege),
            erstes=erstes, github=GITHUB,
        ),
        encoding="utf-8",
    )
    print("Startseite mit", len(eintraege), "Modulen geschrieben")


if __name__ == "__main__":
    inhalt_vorbereiten()
    bauen()
    voici_anpassen()
    startseite_schreiben()
    print("fertig:", ZIEL)
