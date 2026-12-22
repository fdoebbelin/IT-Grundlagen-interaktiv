# IT-Grundlagen zum Anfassen

> **Mitmachen:** Fehler gefunden, eine Idee oder in der Pilotphase dabei? **[So gibst du Rückmeldung über GitHub Issues](MITMACHEN.md)**, mit Einführung, Leitfaden für die Pilotphase und Formularen zum Ausfüllen.

Ein Kurs zu den Grundlagen der IT: Zahlensysteme, Rechnerarchitektur, Hardware, Netzwerke, Software und Sicherheit. Jedes Thema wird erklärt und lässt sich an **interaktiven Schaubildern** ausprobieren: Lampen anklicken, Regler verschieben, Abläufe Schritt für Schritt verfolgen. Programmieren muss man dafür nicht. Die Schaubilder sind kleine [p5.js](https://p5js.org/)-Programme, deren Code verborgen bleibt.

Der Kurs richtet sich an angehende Fachinformatikerinnen und Fachinformatiker und begleitet die Vorbereitung auf die technischen Themen von Teil 1 der Abschlussprüfung (AP1, „Einrichten eines IT-gestützten Arbeitsplatzes“). Er entsteht noch und ersetzt kein Lehrbuch: Viele Module fehlen bisher, und kaufmännische und organisatorische Themen der AP1 behandelt er nicht. Jedes Modul endet mit Übungen im Stil der Prüfung und, wo es passt, mit einem Trainer, der zufällige Aufgaben stellt und die Antwort prüft.

**[Kurs im Browser öffnen](https://fdoebbelin.github.io/IT-Grundlagen-interaktiv/)**, ohne Installation und ohne Anmeldung. Die Schaubilder erscheinen von selbst.

Die Module sind Markdown-Dateien, die JupyterLab als Notebook öffnet.

## Module

Fertig sind bisher die Module 00, 10, 12, 23, 24, 26, 43, 44 und 51. Der vollständige Themenplan steht in [PLANUNG.md](PLANUNG.md).

| Nr. | Modul | Gesamtbild | Inhalt | AP1 |
|---|---|---|---|---|
| 00 | So funktioniert dieser Kurs | Probe-Trainer | Schaubilder bedienen, Ablaufsteuerung, Trainer, Lösungen, EVA-Prinzip | ● |
| 10 | Stellenwertsysteme | Umrechner dezimal ↔ binär (16 Bit) | Ziffer, Stelle, Stellenwert, Basis, Zweiersystem, Bit und Byte, Restwert- und Subtraktionsmethode, 2ⁿ Werte | ●●● |
| 12 | Binär rechnen | Rechenwerk für 8 Bit mit beiden Deutungen | schriftliche Addition, Übertrag, feste Bitbreite und Überlauf, Zahlenring, Zweierkomplement, Subtraktion als Addition, Schieben | ●●● |
| 23 | Die Von-Neumann-Architektur | Von Neumann und Harvard im Takt-Vergleich | Steuerwerk, Rechenwerk, Speicherwerk, Ein-/Ausgabewerk, Adress-, Daten- und Steuerbus, Busbreite und Adressraum, gespeichertes Programm, Von-Neumann-Flaschenhals, Harvard-Architektur | ●●● |
| 24 | Die CPU bei der Arbeit | Mini-Rechner „Kleiner Klaus“ mit acht Befehlen | Befehlszähler, Befehlsregister, Akkumulator, Flags, Befehlscode und Adresse, Befehlszyklus Holen–Dekodieren–Ausführen, Sprünge und Schleifen | ●● |
| 26 | CPU, GPU und NPU | Wettrennen: CPU, GPU und NPU bei drei Aufgaben | Seriell und parallel, SIMD, GPU und Datentransport, Matrix-Multiplikation, Multiplizier-Addition, NPU, Rechenleistung pro Watt | ●● |
| 43 | IPv4-Adressen | Adresse, Maske und UND-Verknüpfung live mit allen Ergebnissen | 32 Bit, Netz- und Hostanteil, Subnetzmaske, CIDR, UND-Verknüpfung, Broadcast, Zahl der Hosts, Standardgateway, private Adressen | ●●● |
| 44 | Subnetze berechnen | Subnetz-Planer: ein Netz teilen und zusammenfassen, mit vollständigem Adressplan | Bits borgen, Zahl der Subnetze und Hosts, neue Präfixlänge, Schrittweite, Tabelle der Netzbereiche, Übertrag, VLSM | ●●● |
| 51 | Compiler und Interpreter | Wettrennen: Compiler und Interpreter bei Schleifen und mehreren Starts | Quelltext, Assemblersprache, Maschinencode, Compiler, Interpreter, formale und inhaltliche Fehler, Debugger, Linker, statisch und dynamisch binden, Bytecode, virtuelle Maschine, JIT, Plattform | ●●● |

**AP1-Bezug:** ●●● kommt in der AP1 häufig vor · ●● hilft beim Verstehen · ● Vertiefung

## Ein Modul öffnen

Voraussetzung ist [uv](https://docs.astral.sh/uv/). Die Schaubilder laden p5.js aus dem Netz (jsDelivr), eine Internetverbindung ist also nötig.

```sh
uv sync
uv run jupytext-config --settings-file .venv/etc/jupyter/labconfig/default_setting_overrides.json set-default-viewer markdown
uv run jupyter lab
```

Die zweite Zeile sorgt dafür, dass JupyterLab Markdown-Dateien per Doppelklick als Notebook öffnet. Die Einstellung liegt nur in der `.venv` dieses Kurses. Ohne sie geht es auch: Rechtsklick auf die Datei → *Öffnen mit* → *Jupytext Notebook*.

Damit die Schaubilder erscheinen, im Menü **Run → Run All Cells** wählen. Modul 00 erklärt die Bedienung.

### Im Browser ohne Installation

Die [Kursseite auf GitHub Pages](https://fdoebbelin.github.io/IT-Grundlagen-interaktiv/) braucht nur einen Browser. Sie zeigt eine Übersicht der Module. Jedes Modul öffnet sich mit [Voici](https://github.com/voila-dashboards/voici): Das Notebook läuft beim Öffnen von selbst, der Code und die Bedienelemente von Jupyter bleiben verborgen. Python kommt über [Pyodide](https://pyodide.org/) in den Browser, deshalb dauert der erste Start einige Sekunden.

Wer sehen will, wie die Schaubilder entstehen, öffnet dieselben Module über den Link auf der Kursseite in [JupyterLite](https://jupyterlite.readthedocs.io/), also JupyterLab im Browser. Dort sind die Codezellen eingeklappt, und die Schaubilder erscheinen nach **Run → Run All Cells**. Eigene Änderungen speichert der Browser lokal. Wer ein Modul auf den Originalzustand zurücksetzen will, löscht es in der Dateiliste. Danach erscheint wieder die Fassung vom Server.

Die Seite wird bei jedem Push auf `main` von `.github/workflows/jupyterlite.yml` neu gebaut. Lokal bauen und ansehen:

```sh
uv run --group lite --group pruefen python werkzeuge/lite_bauen.py
python -m http.server --directory _site
```

Die Startseite entsteht aus `werkzeuge/startseite.html`. Die Blöcke und geplanten Module liest sie aus [PLANUNG.md](PLANUNG.md), Inhalt und AP1-Bezug der fertigen Module aus der Tabelle oben. Ihr Vorschaubild ist ein Foto des Gesamtbilds, das Chromium beim Bau aufnimmt. Ohne die Gruppe `pruefen` bleiben die Karten ohne Bild.

## Wie die Schaubilder im Notebook erscheinen

Die Datei `schaubild.py` stellt die Zeilenmagie `%schaubild` bereit. Jedes Modul lädt sie in seiner ersten Codezelle:

```python
%load_ext schaubild
```

Danach zeigt eine einzelne Zeile ein Schaubild an:

```python
%schaubild 10-bitlampen 640 300
```

- Der Name verweist auf die Datei `schaubilder/10-bitlampen.js`, einen gewöhnlichen p5.js-Sketch mit `setup` und `draw`.
- Vor jedem Schaubild werden die gemeinsamen Dateien geladen: `schaubilder/rechnen.js` (Rechenfunktionen, getestet), `schaubilder/gemeinsam.js` (Farben, Bedienelemente, Bitlampen, Ablaufsteuerung, Trainer) und `schaubilder/gemeinsam.css`.
- Breite und Höhe sind optional (Standard 640 × 420). Sobald das Schaubild läuft, passt sich der Rahmen an.
- Jedes Schaubild läuft in einem eigenen, abgeschotteten iframe. Fehler erscheinen in einer roten Zeile darunter.
- Vorschau ohne Jupyter: `uv run python schaubild.py 10-bitlampen > vorschau.html`

## Prüfen

Diese Prüfungen laufen automatisch bei jedem Push und Pull Request (Workflow „Module prüfen“):

```sh
cd tests && npm ci && npx playwright test --project=einheit --project=aufbau && cd ..   # Rechenfunktionen und Aufbau
uv run --group pruefen playwright install chromium         # einmalig
uv run --group pruefen python werkzeuge/pruefen.py         # alle Module
uv run --group pruefen python werkzeuge/pruefen.py --seit origin/main   # nur betroffene, wie die CI
```

`pruefen.py` prüft den Aufbau jedes Moduls, führt es als Notebook aus und lädt jedes Schaubild in Chromium. Dort klickt es in die Zeichenfläche, drückt Tasten, klickt jeden Knopf, probiert jede Auswahl durch und tippt gültige und ungültige Werte in jedes Eingabefeld. Jede Fehlermeldung zählt. Bilder fehlerhafter Schaubilder landen in `pruefung/`. Ein anderes Chromium als das von Playwright gibt die Umgebungsvariable `CHROMIUM` an.

Geprüft wird nur, was eine Änderung betreffen kann (`werkzeuge/auswahl.py`): zentrale Dateien → alle Module, ein Modul → dieses, ein Schaubild → die Module, die es zeigen.

### Testsuite

Im Ordner [`tests/`](tests/README.md) steht die vollständige Testsuite mit [Playwright Test](https://playwright.dev/): Rechenfunktionen, Aufbau der Module, das Verhalten jedes Schaubilds im Browser und die gebaute Kursseite. Was jedes Modul können soll, beschreibt ein **Fachvertrag** in `tests/fachvertraege/`. Die Browsertests laufen nur lokal:

```sh
cd tests
npm ci
npx playwright install chromium
npm test              # alles, etwa 3 Minuten
npm run test:ui       # mit Oberfläche zum Zuschauen
```

Neue Module entstehen testgetrieben, mit getrennten Sitzungen für Tests und Umsetzung ([tests/TDG.md](tests/TDG.md)).

## Herkunft

Die Themenauswahl orientiert sich an der Ausbildungsverordnung, dem Rahmenlehrplan für Fachinformatiker/-innen (Lernfelder 1 bis 6), dem Prüfungskatalog der IHK-Aufgabenstelle ZPA und an gängigen Lehrbüchern. Texte, Schaubilder und Aufgaben dieses Kurses sind eigenständig geschrieben. Welche Dokumente beim Weiterschreiben helfen, steht in [QUELLEN.md](QUELLEN.md). Die technische Grundlage (Jupytext-Notebooks, iframe-Magie, Prüfskript) stammt aus dem Schwesterkurs [p5-Kreativ-Programmieren](https://github.com/fdoebbelin/p5-Kreativ-Programmieren).
