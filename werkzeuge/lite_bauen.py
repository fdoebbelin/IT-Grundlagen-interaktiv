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
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path
from string import Template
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

# Umschalter „Warme Farben“ für Startseite und Modulseiten (Vorschlag aus
# Issue #16). Der Filter liegt über der ganzen Seite und färbt deshalb auch
# die Schaubilder in ihren iframes, ohne dass sie davon wissen. Der Browser
# merkt sich die Wahl. Das Skript steht im Kopf, damit nichts aufblitzt.
FARBSCHEMA = """<style id="farbschema">
  @media screen {
    html.warm::after { content: ""; position: fixed; inset: 0; z-index: 2147483647;
                       pointer-events: none; background: #ffedd1; mix-blend-mode: multiply; }
  }
  /* Halb gefüllter Kreis, gezeichnet, weil ◐ je nach Schriftart winzig ist */
  .halbkreis { display: inline-block; width: .8em; height: .8em; vertical-align: -.08em; box-sizing: border-box;
               border: 1.5px solid currentColor; border-radius: 50%;
               background: linear-gradient(90deg, currentColor 50%, transparent 50%); }
</style>
<script>
(() => {
  const NAME = "it-grundlagen-farben";
  // Ist der Speicher gesperrt, gilt die Wahl nur für diese Seite.
  const lies = () => { try { return localStorage.getItem(NAME); } catch (e) { return null; } };
  const merke = (wert) => { try { localStorage.setItem(NAME, wert); } catch (e) { /* gesperrt */ } };
  function zeige(warm) {
    document.documentElement.classList.toggle("warm", warm);
    for (const knopf of document.querySelectorAll("[data-farbschema]")) knopf.setAttribute("aria-pressed", warm);
  }
  const abgleichen = () => { const wert = lies(); if (wert) zeige(wert === "warm"); };
  abgleichen();
  document.addEventListener("DOMContentLoaded", abgleichen);
  window.addEventListener("pageshow", abgleichen); // Zurück-Knopf des Browsers
  window.addEventListener("storage", abgleichen); // andere Tabs
  document.addEventListener("click", (e) => {
    if (!e.target.closest("[data-farbschema]")) return;
    const warm = !document.documentElement.classList.contains("warm");
    merke(warm ? "warm" : "hell");
    zeige(warm);
  });
})();
</script>
"""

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
  .kursnavi div { width: 100%; max-width: 880px; margin: 0 auto; display: flex; gap: 16px; }
  .kursnavi .rueckmeldung { margin-left: auto; }
  .kursnavi a { white-space: nowrap; }
  .kursnavi button { font: inherit; padding: 0 8px; border: 1px solid #b8b8b8; border-radius: 6px;
                     background: #fff; color: #222; cursor: pointer; white-space: nowrap; }
  .kursnavi button[aria-pressed="true"] { background: #2f6fd6; border-color: #2f6fd6; color: #fff; }
  @media (max-width: 480px) {
    .kursnavi { padding: 0 8px; font-size: 13px; }
    .kursnavi div { gap: 8px; }
    .kursnavi button { padding: 0 5px; }
    .kursnavi button .wort { display: none; }
  }
  .kursnavi a { color: #2f6fd6; text-decoration: none; }
  .kursnavi a:hover { text-decoration: underline; }
</style>
"""
MITMACHEN = f"{GITHUB}/blob/main/MITMACHEN.md"


def voici_navi(modul):
    """Kopfleiste einer Modulseite: Rückweg und Fehlermeldung mit vorbelegtem Titel."""
    titel = quote(f"[Fehler] Modul {modul[:2]}: ")
    fehler = html.escape(f"{GITHUB}/issues/new?template=3-fehler.yml&title={titel}")
    return (
        '<nav class="kursnavi"><div><a href="../../index.html">← Alle Module</a>'
        f'<a class="rueckmeldung" href="{fehler}" target="_blank" rel="noopener">Fehler melden</a>'
        f'<a href="{MITMACHEN}" target="_blank" rel="noopener">Rückmeldung geben</a>'
        '<button type="button" data-farbschema aria-pressed="false" aria-label="Warme Farben" title="Warme Farben">'
        '<span class="halbkreis"></span><span class="wort"> Warm</span></button></div></nav>\n'
    )

# Vorlage der Startseite mit $-Platzhaltern (string.Template).
STARTSEITE = Path(__file__).resolve().parent / "startseite.html"

# Kennfarbe je Block auf der Startseite: Rand links, sonst nur Schmuck.
BLOCKFARBEN = {
    "Einstieg": "#8a8f98", "A": "#f2b705", "B": "#2f6fd6", "C": "#2a9d5c",
    "D": "#e0662b", "E": "#8a4fbf", "F": "#b3261e", "P": "#1d2633",
}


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
    """Fügt jeder Voici-Seite Stil, Rücklink, Links für Rückmeldungen und den Farbumschalter ein."""
    for seite in sorted((ZIEL / "voici" / "render").glob("*.html")):
        text = seite.read_text(encoding="utf-8")
        if 'id="kursstil"' in text:
            continue
        text = text.replace("</head>", FARBSCHEMA + VOICI_KOPF + "</head>", 1)
        text = re.sub(r"(<body[^>]*>)", lambda m: m.group(1) + "\n" + voici_navi(seite.stem), text, count=1)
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


def bloecke():
    """Liest die Blöcke aus PLANUNG.md: [(Kennung, Titel, [(Nummer, Name)])]."""
    ergebnis = []
    for zeile in (KURS / "PLANUNG.md").read_text(encoding="utf-8").splitlines():
        kopf = re.fullmatch(r"### (?:Block (\w) – )?(.+?) \(\d\d–\d\d\)", zeile.strip())
        if kopf:
            kennung, titel = kopf.groups()
            ergebnis.append((kennung or titel, titel, []))
            continue
        if zeile.startswith("### "):
            ergebnis.append(None)  # etwa „Vielleicht später“: Zeilen danach nicht zählen
            continue
        teile = [t.strip() for t in zeile.strip().strip("|").split("|")]
        nummer = re.fullmatch(r"(\d\d)(?: ★)?", teile[0]) if len(teile) > 2 else None
        if nummer and ergebnis and ergebnis[-1] is not None:
            ergebnis[-1][2].append((nummer.group(1), teile[1]))
    return [b for b in ergebnis if b is not None and b[2]]


def gesamtbild(pfad):
    """Name des Schaubilds für das Vorschaubild.

    Vorrang hat ein Kommentar ``<!-- vorschau: NAME -->`` im Modul, dann das
    Schaubild im Teil „Gesamtbild“, sonst das erste.
    """
    text = pfad.read_text(encoding="utf-8")
    wahl = re.search(r"<!-- vorschau: (\S+) -->", text)
    if wahl:
        return wahl.group(1)
    teil = re.search(r"^## Teil \d+: Gesamtbild.*?(?=^## )", text, re.M | re.S)
    treffer = re.search(r"^%schaubild (\S+)", teil.group(0) if teil else text, re.M)
    return treffer.group(1) if treffer else None


def vorschaubilder():
    """Fotografiert das Gesamtbild jedes Moduls für die Startseite.

    Braucht Playwright mit Chromium (Gruppe ``pruefen``). Fehlt es, bleiben
    die Karten ohne Bild. Ein Fehler hier hält den Bau nicht auf.
    """
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("Vorschaubilder übersprungen: Playwright fehlt (uv run --group lite --group pruefen …)")
        return {}
    sys.path.insert(0, str(KURS))
    from schaubild import schaubild_html

    ordner = ZIEL / "vorschau"
    ordner.mkdir(exist_ok=True)
    bilder = {}
    try:
        with sync_playwright() as pw:
            pfad = os.environ.get("CHROMIUM")
            browser = pw.chromium.launch(executable_path=pfad) if pfad else pw.chromium.launch()
            for modul in module():
                name = gesamtbild(modul)
                if not name:
                    continue
                # Je Schaubild eine frische Seite: p5.js startet nur beim ersten Laden.
                seite = browser.new_page(viewport={"width": 700, "height": 900}, device_scale_factor=2)
                try:
                    seite.set_content(schaubild_html(name), wait_until="load")
                    leinwand = seite.wait_for_selector("canvas", timeout=20000)
                    seite.wait_for_timeout(1200)
                    ziel = ordner / f"{modul.stem[:2]}.png"
                    leinwand.screenshot(path=str(ziel))
                    bilder[modul.stem[:2]] = f"vorschau/{ziel.name}"
                    print("Vorschaubild:", modul.stem[:2], name)
                except Exception as fehler:  # noqa: BLE001
                    print("Vorschaubild fehlgeschlagen:", modul.name, str(fehler).splitlines()[0])
                finally:
                    seite.close()
            browser.close()
    except Exception as fehler:  # noqa: BLE001
        print("Vorschaubilder übersprungen:", str(fehler).splitlines()[0])
    return bilder


def modul_url(pfad):
    return "voici/render/" + quote(f"{pfad.stem}.html")


def startseite_schreiben(bilder):
    tabelle = modultabelle()
    fertige = {pfad.stem[:2]: pfad for pfad in module()}
    abschnitte = []
    geplant = 0
    for kennung, titel, eintraege in bloecke():
        geplant += len(eintraege)
        karten, bald = [], []
        for nr, name in eintraege:
            if nr not in fertige:
                bald.append(f'<li><span class="nr">{nr}</span>{html.escape(name)}</li>')
                continue
            pfad = fertige[nr]
            name, inhalt, ap1 = tabelle.get(nr, (pfad.stem[3:], "", ""))
            bild = f'<img src="{bilder[nr]}" alt="" loading="lazy">' if nr in bilder else ""
            karten.append(
                f'<li><a href="{modul_url(pfad)}">{bild}<span class="text">'
                f'<span class="ap1" title="AP1-Bezug">{html.escape(ap1)}</span>'
                f'<span class="nr">{nr}</span><span class="name">{html.escape(name)}</span>'
                f'<span class="inhalt">{html.escape(inhalt)}</span></span></a></li>'
            )
        kopf = (f'<span class="kennung">Block {kennung}</span>' if len(kennung) == 1 else "") + html.escape(titel)
        teile = [f'<section class="block" style="--farbe: {BLOCKFARBEN.get(kennung, "#8a8f98")}">', f"<h2>{kopf}</h2>"]
        if karten:
            teile.append('<ul class="fertig">\n' + "\n".join(karten) + "\n</ul>")
        if bald:
            teile.append('<ul class="bald" aria-label="Diese Module entstehen noch">' + "".join(bald) + "</ul>")
        teile.append("</section>")
        abschnitte.append("\n".join(teile))

    erstes = module()[0]
    byte = fertige.get("10", erstes)
    # JupyterLab liest beim Start die Konfiguration aus der index.html darüber.
    # Den Block der ursprünglichen Startseite deshalb übernehmen.
    alt = (ZIEL / "index.html").read_text(encoding="utf-8")
    treffer = re.search(r'<script id="jupyter-config-data".*?</script>', alt, re.S)
    if not treffer:
        sys.exit("Konfigurationsblock in _site/index.html nicht gefunden")
    seite = Template(STARTSEITE.read_text(encoding="utf-8")).substitute(
        titel=TITEL,
        konfiguration=treffer.group(0),
        farbschema=FARBSCHEMA,
        start_url=modul_url(erstes),
        start_nr=erstes.stem[:2],
        byte_url=modul_url(byte),
        byte_nr=byte.stem[:2],
        fertig=len(fertige),
        geplant=geplant,
        bloecke="\n".join(abschnitte),
        lab_pfad=quote(f"{erstes.stem}.ipynb"),
        github=GITHUB,
        mitmachen=MITMACHEN,
    )
    (ZIEL / "index.html").write_text(seite, encoding="utf-8")
    print(f"Startseite: {len(fertige)} von {geplant} Modulen fertig, {len(bilder)} Vorschaubilder")


if __name__ == "__main__":
    inhalt_vorbereiten()
    bauen()
    voici_anpassen()
    startseite_schreiben(vorschaubilder())
    print("fertig:", ZIEL)
