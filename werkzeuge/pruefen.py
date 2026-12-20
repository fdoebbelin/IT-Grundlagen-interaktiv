"""Prüft die Module: Aufbau, als Notebook ausführen, jedes Schaubild im Browser laden.

Aufruf aus dem Kursordner:

    uv run --group pruefen playwright install chromium      # einmalig
    uv run --group pruefen python werkzeuge/pruefen.py [modul.md ...]
    uv run --group pruefen python werkzeuge/pruefen.py --seit origin/main

Ohne Dateinamen werden alle Module geprüft. Mit ``--seit`` nur die, die seit
dieser Version betroffen sind (Regeln in ``werkzeuge/auswahl.py``).

Schritt 1 prüft den Aufbau: Erlaubt sind nur Codezellen mit
``%load_ext schaubild`` oder einer einzelnen Zeile ``%schaubild name``.
Jedes Modul braucht ``## Lernziele``, und jedes ``<details>`` muss
geschlossen sein. Lesebeispiele gehören in ```javascript-Blöcke innerhalb
von ``<!-- #region -->``, sonst macht Jupytext ausführbare Zellen daraus.

Schritt 2 führt jedes Modul mit dem Python-Kernel aus, wie JupyterLab es täte.

Schritt 3 nimmt die Ausgabe jeder ``%schaubild``-Zelle, also genau das
iframe, das im Notebook erscheint, und lädt sie in Chromium. Dort fährt die
Maus über die Leinwand und klickt, einige Tasten werden gedrückt, jeder Knopf
wird angeklickt, jede Auswahl durchprobiert und jedes Eingabefeld mit einigen
Werten gefüllt. Als Fehler zählen Meldungen in der roten Fehlerzeile und eine
fehlende Leinwand (außer bei Schaubildern mit ``noCanvas()``).

Ein anderes Chromium als das von Playwright installierte gibt die
Umgebungsvariable ``CHROMIUM`` an (Pfad zur ausführbaren Datei).

Läuft das Skript in GitHub Actions, erscheinen Fehler als Anmerkungen an der
jeweiligen Datei, und eine Übersicht landet in der Zusammenfassung des Laufs.
Bilder der fehlerhaften Schaubilder liegen danach im Ordner ``pruefung/``.
"""

import argparse
import asyncio
import os
import re
import sys
import threading
import time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import jupytext
from nbclient import NotebookClient
from playwright.async_api import async_playwright

KURS = Path(__file__).resolve().parent.parent
BILDER = KURS / "pruefung"
SCHAUBILDER = KURS / "schaubilder"
MEDIEN_URL = re.compile(r"^https://cdn\.jsdelivr\.net/gh/[^/]+/IT-Grundlagen-interaktiv@main/(medien/.+)$", re.I)
ZELLE = re.compile(r"^%schaubild\s+(\S+)")
IN_ACTIONS = os.environ.get("GITHUB_ACTIONS") == "true"

# Gleichzeitig geöffnete Seiten: höchstens 4 und nicht mehr als Prozessorkerne.
PARALLEL = max(1, min(4, os.cpu_count() or 1))
# Höchstdauer für ein Schaubild. Hängt eines, zählt es als Fehler.
ZEITLIMIT = 120
# Werte, die in jedes Eingabefeld getippt werden: gültig, Grenzfall, Unsinn.
EINGABEN = ["45", "0", "1011", "99999999", "abc", ""]


# ---------- Schritt 1 und 2: Aufbau und Ausführung ----------

def aufbau_pruefen(text, notebook):
    fehler = []
    if "\n## Lernziele\n" not in text:
        fehler.append("Abschnitt „## Lernziele“ fehlt")
    if text.count("<details>") != text.count("</details>"):
        fehler.append("<details> und </details> sind nicht gleich oft vorhanden")
    for nummer, zelle in enumerate(notebook.cells):
        if zelle.cell_type != "code":
            continue
        quelle = zelle.source.strip()
        if quelle == "%load_ext schaubild":
            continue
        treffer = ZELLE.match(quelle)
        if treffer and "\n" not in quelle:
            if not (SCHAUBILDER / f"{treffer.group(1)}.js").is_file():
                fehler.append(f"Zelle {nummer}: Schaubild {treffer.group(1)!r} gibt es nicht")
            continue
        fehler.append(f"Zelle {nummer}: unerwartete Codezelle {quelle[:40]!r}")
    return fehler


def ausfuehren(modul):
    """Führt das Modul aus und liefert (Fehler, Liste der Schaubilder)."""
    text = modul.read_text(encoding="utf-8")
    notebook = jupytext.reads(text, fmt="md")
    fehler = aufbau_pruefen(text, notebook)
    # allow_errors: Eine fehlerhafte Zelle hält die übrigen nicht auf. Ihr
    # Fehler steht in ihrer Ausgabe und wird unten gemeldet.
    client = NotebookClient(notebook, timeout=60, allow_errors=True,
                            resources={"metadata": {"path": str(KURS)}})
    try:
        client.execute()
    except Exception as e:  # noqa: BLE001 – jede Ausnahme ist ein Prüffehler
        return fehler + [f"Ausführen gescheitert: {type(e).__name__}: {e}"[:300]], []
    schaubilder = []
    for nummer, zelle in enumerate(notebook.cells):
        if zelle.cell_type != "code":
            continue
        treffer = ZELLE.match(zelle.source.strip())
        for ausgabe in zelle.get("outputs", []):
            if ausgabe.get("output_type") == "error":
                fehler.append(f"Zelle {nummer}: {ausgabe['ename']}: {ausgabe['evalue']}")
            if ausgabe.get("output_type") == "stream" and ausgabe.get("name") == "stderr":
                fehler.append(f"Zelle {nummer}: stderr: {ausgabe['text'].strip()[:200]}")
        if not treffer:
            continue
        html = next((a["data"]["text/html"] for a in zelle.get("outputs", [])
                     if "text/html" in a.get("data", {})), None)
        if html is None:
            fehler.append(f"Zelle {nummer}: keine Ausgabe")
            continue
        datei = SCHAUBILDER / f"{treffer.group(1)}.js"
        code = datei.read_text(encoding="utf-8") if datei.is_file() else ""
        schaubilder.append({"zelle": nummer, "name": treffer.group(1), "html": html, "code": code})
    return fehler, schaubilder


# ---------- Schritt 3: im Browser ----------

class Seiten:
    """Kleiner Webserver für die Testseiten (echter Ursprung statt file://)."""

    def __init__(self, ordner):
        handler = partial(_StillerHandler, directory=str(ordner))
        self.server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
        threading.Thread(target=self.server.serve_forever, daemon=True).start()

    def url(self, name):
        return f"http://127.0.0.1:{self.server.server_port}/{name}"

    def schliessen(self):
        self.server.shutdown()


class _StillerHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


async def medien_umleiten(route):
    treffer = MEDIEN_URL.match(route.request.url)
    datei = KURS / treffer.group(1) if treffer else None
    if datei is None or not datei.is_file():
        await route.fulfill(status=404, body="nicht im Arbeitsordner")
        return
    await route.fulfill(path=str(datei), headers={"access-control-allow-origin": "*"})


def zusammenfassen(meldungen):
    """Gleiche Meldungen (etwa aus jedem Mausklick) nur einmal, mit Anzahl."""
    anzahl = {}
    for m in meldungen:
        anzahl[m] = anzahl.get(m, 0) + 1
    return [m if n == 1 else f"{m} ({n}×)" for m, n in anzahl.items()]


async def bedienen(rahmen, seite):
    """Klickt jeden Knopf, probiert jede Auswahl und füllt jedes Eingabefeld."""
    auswahlen = rahmen.locator("select")
    for i in range(await auswahlen.count()):
        liste = auswahlen.nth(i)
        for wert in await liste.locator("option").evaluate_all("(os) => os.map((o) => o.value)"):
            await liste.select_option(wert)
            await seite.wait_for_timeout(80)
    felder = rahmen.locator("input[type=text]")
    for i in range(await felder.count()):
        for wert in EINGABEN:
            await felder.nth(i).fill(wert)
            await felder.nth(i).press("Enter")
            await seite.wait_for_timeout(40)
    regler = rahmen.locator("input[type=range]")
    for i in range(await regler.count()):
        for taste in ["End", "Home", "ArrowRight", "ArrowRight"]:
            await regler.nth(i).press(taste)
            await seite.wait_for_timeout(40)
    knoepfe = rahmen.locator("button")
    for _ in range(2):
        for i in range(await knoepfe.count()):
            await knoepfe.nth(i).click()
            await seite.wait_for_timeout(120)


async def schaubild_pruefen(kontext, seiten, name, schaubild):
    seite = await kontext.new_page()
    fehler = []
    seite.on("pageerror", lambda e: fehler.append(f"Ausnahme: {e}"))
    try:
        await seite.goto(seiten.url(name))
        rahmen = seite.frame_locator("iframe.schaubild")
        await seite.wait_for_timeout(1500)
        leinwand = rahmen.locator("canvas").first
        if await leinwand.count():
            box = await leinwand.bounding_box()
            if box:
                for fx, fy in [(0.2, 0.3), (0.5, 0.5), (0.8, 0.7), (0.6, 0.2)]:
                    await seite.mouse.move(box["x"] + fx * box["width"], box["y"] + fy * box["height"], steps=4)
                    await seite.mouse.down()
                    await seite.wait_for_timeout(100)
                    await seite.mouse.up()
                for taste in ["ArrowUp", "ArrowLeft", "ArrowRight", "ArrowDown", " ", "1", "0"]:
                    await seite.keyboard.press(taste)
                    await seite.wait_for_timeout(60)
        elif "noCanvas()" not in schaubild["code"]:
            fehler.append("keine Leinwand")
        await bedienen(rahmen, seite)
        await seite.wait_for_timeout(1000)
        fehler += await rahmen.locator("#fehler .fehler").all_text_contents()
        fehler = zusammenfassen(fehler)
        if fehler:
            BILDER.mkdir(exist_ok=True)
            await seite.screenshot(path=str(BILDER / f"{Path(name).stem}.png"), full_page=True)
    finally:
        try:
            await asyncio.wait_for(seite.close(run_before_unload=False), 10)
        except Exception:  # noqa: BLE001 – eine hängende Seite bleibt eben offen
            pass
    return fehler


async def im_browser(aufgaben):
    """aufgaben: Liste von (modul, schaubild). Liefert {(modul, zelle): fehler}."""
    ordner = KURS / ".pruefseiten"
    ordner.mkdir(exist_ok=True)
    namen = []
    for i, (modul, schaubild) in enumerate(aufgaben):
        name = f"{modul.name[:2]}_{schaubild['zelle']:02d}_{schaubild['name']}_{i}.html"
        (ordner / name).write_text(
            '<!doctype html><meta charset="utf-8"><body style="margin:0">' + schaubild["html"],
            encoding="utf-8",
        )
        namen.append(name)
    seiten = Seiten(ordner)
    ergebnisse = {}
    try:
        async with async_playwright() as pw:
            pfad = os.environ.get("CHROMIUM")
            browser = await pw.chromium.launch(executable_path=pfad) if pfad else await pw.chromium.launch()
            kontext = await browser.new_context(viewport={"width": 1000, "height": 900})
            await kontext.route(MEDIEN_URL, medien_umleiten)
            sperre = asyncio.Semaphore(PARALLEL)
            fertig = 0

            async def eins(name, modul, schaubild):
                nonlocal fertig
                async with sperre:
                    try:
                        f = await asyncio.wait_for(schaubild_pruefen(kontext, seiten, name, schaubild), ZEITLIMIT)
                    except asyncio.TimeoutError:
                        f = [f"Zeitüberschreitung: keine Reaktion nach {ZEITLIMIT} s (Endlosschleife?)"]
                        print(f"  Zeitüberschreitung: {modul.name}, {schaubild['name']}", flush=True)
                    except Exception as e:  # noqa: BLE001
                        f = [f"Prüfung gescheitert: {str(e).splitlines()[0]}"]
                    ergebnisse[(modul, schaubild["zelle"])] = f
                    fertig += 1
                    if fertig % 10 == 0 or fertig == len(namen):
                        print(f"  {fertig}/{len(namen)} Schaubilder geprüft", flush=True)

            await asyncio.gather(*(eins(n, m, s) for n, (m, s) in zip(namen, aufgaben)))
            try:
                await asyncio.wait_for(browser.close(), 30)
            except Exception:  # noqa: BLE001
                pass
    finally:
        seiten.schliessen()
        for name in namen:
            (ordner / name).unlink(missing_ok=True)
        ordner.rmdir()
    return ergebnisse


# ---------- Bericht ----------

def anmerkung(modul, text):
    if IN_ACTIONS:
        sauber = text.replace("%", "%25").replace("\r", "").replace("\n", "%0A")
        print(f"::error file={modul.name},title=Prüfung::{sauber}")


def zusammenfassung(zeilen, fehler_gesamt, dauer):
    datei = os.environ.get("GITHUB_STEP_SUMMARY")
    if not datei:
        return
    kopf = "✅ Alle Module in Ordnung" if not fehler_gesamt else f"❌ {fehler_gesamt} Fehler"
    text = [f"### Module prüfen: {kopf}", "",
            f"Dauer: {dauer:.0f} s", "", "| Modul | Schaubilder | Fehler |", "|---|---|---|"]
    text += [f"| {m} | {s} | {f or ''} |" for m, s, f in zeilen]
    with open(datei, "a", encoding="utf-8") as z:
        z.write("\n".join(text) + "\n")


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("module", nargs="*", type=Path)
    parser.add_argument("--seit", metavar="REF",
                        help="nur Module prüfen, die seit REF betroffen sind (siehe auswahl.py)")
    args = parser.parse_args()
    if args.seit:
        from auswahl import auswaehlen
        module, grund = auswaehlen(args.seit)
        print(f"Auswahl: {grund}", flush=True)
        if not module:
            return 0
    else:
        module = args.module or sorted(KURS.glob("[0-9][0-9] *.md"))
    start = time.monotonic()

    fehler = {}
    aufgaben = []
    for modul in module:
        f, schaubilder = ausfuehren(modul)
        fehler[modul] = f
        aufgaben += [(modul, s) for s in schaubilder]
        print(f"{modul.name}: {len(schaubilder)} Schaubilder ausgeführt"
              + (f", {len(f)} Fehler" if f else ""), flush=True)

    print(f"\nBrowser: {len(aufgaben)} Schaubilder …", flush=True)
    ergebnisse = asyncio.run(im_browser(aufgaben)) if aufgaben else {}

    gesamt = 0
    zeilen = []
    for modul in module:
        eigene = [(s["name"], ergebnisse.get((modul, s["zelle"]), []))
                  for m, s in aufgaben if m == modul]
        meldungen = list(fehler[modul])
        meldungen += [f"Schaubild {n}: {m}" for n, liste in eigene for m in liste]
        gesamt += len(meldungen)
        zeilen.append((modul.name, len(eigene), len(meldungen)))
        for m in meldungen:
            print(f"  FEHLER {modul.name}: {m}")
            anmerkung(modul, m)

    dauer = time.monotonic() - start
    zusammenfassung(zeilen, gesamt, dauer)
    print(f"\nErgebnis: {gesamt} Fehler in {len(module)} Modulen ({dauer:.0f} s)")
    return 1 if gesamt else 0


if __name__ == "__main__":
    sys.exit(main())
