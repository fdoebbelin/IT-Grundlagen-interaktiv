# Hinweise für KI-Agenten

Diese Datei richtet sich an Coding-Agenten (Claude Code, opencode u. a.), die an den Kursunterlagen weiterarbeiten. Was Lernende wissen müssen, steht in [README.md](README.md). Was geplant und erledigt ist, steht in [PLANUNG.md](PLANUNG.md). Vor größeren Arbeiten beide lesen.

## Sitzungen beginnen und beenden

- **Zu Beginn jeder Sitzung [HANDOFF.md](HANDOFF.md) lesen.** Dort stehen der aktuelle Stand, was zuletzt gemacht wurde, und die nächsten Schritte. Der Skill `/pickup` (`.claude/skills/pickup/`) erledigt das mit: Abgleich mit GitHub, offene Zweige und Worktrees, schnelle Tests, Vorschlag für den nächsten Schritt.
- **Dokumente außerhalb des Repos** (Lehrbuch, Rahmenlehrplan) stehen in [QUELLEN.md](QUELLEN.md). Zu Beginn der Hauptsitzung zeigt `python3 werkzeuge/quellen.py`, was auf diesem Rechner fehlt. Fehlendes melden und weiterarbeiten. Verweise, die sich nicht nachschlagen lassen, nicht raten, sondern als „nicht geprüft“ melden.
- **Am Ende einer Sitzung HANDOFF.md aktualisieren:** Stand mit Datum, was in dieser Sitzung erledigt wurde und die nächsten Schritte nach Priorität. Ältere Sitzungen nicht stapeln, die Git-Geschichte reicht. Was dauerhaft geplant ist, gehört in PLANUNG.md. Der Skill `/handoff` (`.claude/skills/handoff/`) führt durch Übergabe, Abgleich der Dokumentation, Prüfung und Push (nach Rückfrage).
- **Rollen:** `/pickup <rolle> [Modulnummer]` startet eine Sitzung mit fester Aufgabe. Rollen sind `fachvertrag`, `tests`, `bau` und `abnahme`, jede hat einen Skill `rolle-<rolle>` unter `.claude/skills/`. **Steht hinter `/pickup` eine Rolle, zuerst diesen Skill laden. Er ersetzt die Schritte von `/pickup`:** kein `git pull`, HANDOFF.md nur für die Zeile „Nächste Rolle“ (in der Rolle `bau` gar nicht) und keine „Relevanten Dateien“. Das gilt auch, wenn ein persönlicher Skill `/pickup` geladen wurde, denn er hat Vorrang vor dem gleichnamigen im Projekt. Auf einem Zweig, der auf `-bau` endet, gilt auch ohne Angabe die Rolle `bau`.
- **Übergabe an eine Rolle:** `/handoff` trägt in die Tabelle oben in HANDOFF.md die Zeile „Nächste Rolle“ ein: Rolle, Modul, Ordner und Startbefehl. HANDOFF.md nennt nie, was die Tests eines noch nicht gebauten Moduls prüfen.
- In der Test- und der Umsetzungssitzung nach TDG ändert niemand HANDOFF.md. Beide Skills erkennen die Rolle und halten sich an ihre Grenzen.

## Das Projekt in Kürze

- Deutschsprachiger Kurs „IT-Grundlagen zum Anfassen“ für angehende Fachinformatikerinnen und Fachinformatiker, ausgerichtet auf Teil 1 der Abschlussprüfung (AP1). Die Module sind Markdown-Dateien im Wurzelordner, die Jupytext als Notebook öffnet.
- **Die Lernenden programmieren nicht.** Sie lesen Erklärungen und probieren das Thema an interaktiven Schaubildern aus. p5.js ist nur das Werkzeug für die Schaubilder.
- `schaubild.py` stellt die Zeilenmagie `%schaubild name` bereit. Sie lädt `schaubilder/name.js` samt den gemeinsamen Dateien und zeigt das Ergebnis in einem abgeschotteten iframe mit p5.js 2 von jsDelivr. Der Code steht nie in der Lektion.
- Aufbau: Einstieg 00–01, Block A „Information und Zahlen“ 10–15, Block B „Vom Schalter zum Prozessor“ 20–26, Block C „Hardware des Arbeitsplatzes“ 30–35, Block D „Netzwerke“ 40–47, Block E „Software“ 50–54, Block F „Sicherheit“ 60–64, Block P „Prüfungstraining“ 90–92. Jeder Block beginnt bei einer runden Zahl.
- Die Themenauswahl folgt der Ausbildungsverordnung (§ 8, § 9: AP1 umfasst die ersten 18 Monate), dem Rahmenlehrplan (Lernfelder 1–6), dem Prüfungskatalog der ZPA (2. Auflage 2024, maßgeblich für die Frage „AP1 oder AP2?“) und gängigen Lehrbüchern. **Texte, Schaubilder und Aufgaben sind immer eigenständig geschrieben.** Nichts aus Lehrbüchern oder Original-Prüfungen übernehmen.

## Wichtige Dateien

| Pfad | Zweck |
|---|---|
| `NN Titel.md` | Module (Jupytext-Markdown) |
| `schaubild.py` | Zeilenmagie `%schaubild`: iframe-Sandbox, Fehlerzeile, Größenanpassung |
| `schaubilder/NN-name.js` | ein Schaubild (p5.js-Sketch), Präfix = Modulnummer |
| `schaubilder/gemeinsam.js` | Farbsprache `FARBE`, Bedienelemente (`leiste`, `knopf`, `regler`, `auswahl`, `eingabefeld`), `zeichneBit`, `kasten`, `pfeil`, `Bitreihe`, `Ablauf`, `Trainer`, Testschnittstelle `beschreibe`, `klickziel` |
| `schaubilder/gemeinsam.css` | Stil der Bedienelemente und des Trainers |
| `schaubilder/rechnen.js` | alle Rechenfunktionen, ohne p5.js, in Node getestet |
| `MITMACHEN.md` | Rückmeldungen über GitHub Issues: Einführung, Leitfaden für die Pilotphase, Links zu den Vorlagen |
| `.github/ISSUE_TEMPLATE/` | Formulare für Issues: Rückmeldung zu einem Modul, Abschluss Pilot, Fehler, Vorschlag |
| `QUELLEN.md` | Dokumente außerhalb des Repos: was gebraucht wird, wohin es gehört, Regeln |
| `.claude/skills/` | Skills `pickup` und `handoff` für Beginn und Ende einer Sitzung, `rolle-…` für die Rollen im TDG-Ablauf |
| `tests/` | Testsuite mit Playwright Test: Einheit (`rechnen.js`), Aufbau der Module, Browsertests je Schaubild und der Kursseite, Fachverträge, TDG-Kontexte. Siehe `tests/README.md` und `tests/TDG.md` |
| `werkzeuge/pruefen.py` | Prüft Aufbau, führt Notebooks aus, lädt und bedient jedes Schaubild in Playwright |
| `werkzeuge/auswahl.py` | Wählt per `git diff` die Module aus, die eine Änderung betrifft |
| `werkzeuge/quellen.py` | Zeigt, welche Dokumente aus `QUELLEN.md` auf diesem Rechner vorhanden sind |
| `werkzeuge/rueckmeldungen.py` | Holt die Issues mit `gh` und fasst die Formulare zu einem Bericht zusammen (Mittelwerte je Modul, Verteilungen, Freitexte, offene Fehler). Issues mit dem Label `invalid` zählen nicht. Bericht nach `auswertung/`, nicht einchecken |
| `werkzeuge/lesebeispiele.py` | Fasst ```` ```javascript ````-Blöcke in `<!-- #region -->` ein |
| `werkzeuge/lite_bauen.py` | Baut die Kursseite nach `_site/`: Startseite mit Lernkarte und Vorschaubildern, Module in Voici (läuft selbst, ohne Code), dieselben Module in JupyterLab mit eingeklappten Codezellen |
| `werkzeuge/startseite.html` | Vorlage der Startseite (`$`-Platzhalter), mit dem Byte zum Anklicken im Kopf |
| `.github/workflows/pruefen.yml` | CI „Module prüfen“ bei jedem PR und Push auf `main` |
| `.github/workflows/jupyterlite.yml` | Baut die Kursseite und veröffentlicht sie auf GitHub Pages bei jedem Push auf `main` |

`*.ipynb`, `_site/`, `_lite_inhalt/`, `pruefung/`, `.pruefseiten/` und `auswertung/` sind erzeugt und stehen in `.gitignore`. Notebooks nie einchecken.

## Befehle

```sh
uv sync                                                    # Umgebung einrichten
uv run jupyter lab                                         # Kurs lokal öffnen
uv run --group pruefen playwright install chromium         # einmalig
uv run --group pruefen python werkzeuge/pruefen.py         # alle Module prüfen
uv run --group pruefen python werkzeuge/pruefen.py "10 Stellenwertsysteme.md"
uv run --group pruefen python werkzeuge/pruefen.py --seit origin/main
uv run python schaubild.py 10-bitlampen > vorschau.html    # Schaubild ohne Jupyter ansehen
uv run --group lite --group pruefen python werkzeuge/lite_bauen.py   # Kursseite bauen (Voici + JupyterLite)
python3 werkzeuge/quellen.py                               # Dokumente außerhalb des Repos prüfen
uv run python werkzeuge/rueckmeldungen.py --ausgabe auswertung/bericht.md   # Rückmeldungen aus Issues auswerten
cd tests && npm ci && npx playwright install chromium     # Testsuite einrichten, einmalig
cd tests && npm test                                       # ganze Testsuite (ca. 3 min)
cd tests && npm run test:einheit                           # nur Rechenfunktionen (1 s)
cd tests && npm run test:ui                                # Testsuite mit Oberfläche
```

Passt die Chromium-Version von Playwright nicht zur Umgebung (etwa in Cloud-Sitzungen mit vorinstalliertem Browser), gibt `CHROMIUM=/pfad/zu/chrome` die ausführbare Datei an.

Die Versionen der Gruppe `lite` in `pyproject.toml` sind bewusst festgelegt: `voici-core` 0.10 verlangt `jupyterlite-core` 0.7, und `jupyterlite-pyodide-kernel` ab 0.7.1 bricht unter Voici ab („Shared module @jupyterlab/pluginmanager doesn't exist“). Nach einem Update beide Seiten im Browser testen: ein Voici-Modul (Schaubilder erscheinen von selbst) und `lab/index.html` (Notebook öffnet sich). Die eigene Startseite muss den Block `jupyter-config-data` der ursprünglichen behalten, sonst startet JupyterLab nicht. Die Meldung „getter for the shared module is not a function“ in der Konsole stammt von der Jupytext-Erweiterung und ist harmlos.

## Format einer Moduldatei

Jede Datei beginnt mit diesem Jupytext-Kopf (unverändert übernehmen):

```yaml
---
jupyter:
  jupytext:
    text_representation:
      extension: .md
      format_name: markdown
  kernelspec:
    display_name: Python 3
    language: python
    name: python3
---
```

Erlaubte Codezellen (das prüft `pruefen.py`):

- genau eine ```` ```python ````-Zelle mit `%load_ext schaubild` direkt nach den Lernzielen
- ```` ```python ````-Zellen mit genau einer Zeile `%schaubild name [breite] [hoehe]`

Alles andere ist Text. Auch ein Codeblock ohne Sprachangabe zählt als Codezelle und ist nicht erlaubt. Kurze Programme als Tabelle oder Inline-Code zeigen. Lösungen stehen in `<details><summary>Lösung anzeigen</summary>` … `</details>` mit Leerzeilen davor und danach, damit Markdown darin funktioniert.

## Neue Module testgetrieben bauen (TDG)

In der Pilotphase bringt jedes neue Modul seinen Fachvertrag und seine Tests mit. Nach der Pilotphase entsteht jedes neue Modul nach `tests/TDG.md`:

1. Fachvertrag `tests/fachvertraege/NN-titel.md` nach der Vorlage. Die Kursleitung gibt ihn frei, bevor es weitergeht.
2. Eine Sitzung schreibt nur die Tests (`tests/tdg/pruefkontext.md`), die Kursleitung prüft sie.
3. Eine **andere** Sitzung baut das Modul (`tests/tdg/umsetzungskontext.md`), ohne die Tests zu lesen.
4. Diff sichten, dann `cd tests && npm test`. Die Umsetzung bekommt bei Rot nur das Fehlerprotokoll (`node tests/hilfen/fehlerprotokoll.js`). Rot heißt: Ursache suchen (Umgebung, dann Schaubild, dann Test oder Fachvertrag). Nie Test und Code im selben Schritt ändern.

Zwei Sitzungen nebeneinander mit herdr und Git-Worktree: `tests/HERDR.md`.

Die Rollen starten mit `/pickup <rolle>`, siehe „Sitzungen beginnen und beenden“.

Wer in einer Sitzung gebeten wird, ein Modul zu bauen, fragt zuerst, welche Rolle diese Sitzung hat. Hat sie die Umsetzungsrolle, liest sie unter `tests/` nur den Fachvertrag und `tests/tdg/umsetzungskontext.md`.

## Aufbau eines Moduls

Vorbild ist Modul 10:

1. `# NN Titel` und eine kurze Einleitung mit Alltagsbezug
2. eine Zeile **Lernfeld(er) · AP1 ●●●** (●●● häufig in der AP1, ●● hilfreich, ● Vertiefung)
3. `## Lernziele` als Liste mit „Du …“-Sätzen
4. Zelle `%load_ext schaubild`
5. Überblick über die Teile (nummerierte Liste)
6. `## Teil 1: …` bis `## Teil N: …`, jeder Teil: Erklärung → `%schaubild` → **Probier aus:** mit zwei bis vier Beobachtungsaufträgen, die man nur mit dem Schaubild beantwortet → `> **Merke:** …`
7. letzter Teil `## Teil N: Gesamtbild: …`, danach „Drei Dinge lohnen einen genaueren Blick:“
8. `## Auf einen Blick`: Spickzettel mit Tabellen, Formeln, Begriffen
9. `## Übungen`: vier Aufgaben im AP1-Stil (rechnen, zuordnen, begründen, Praxissituation), die vierte als „**Bonus:**“, jede mit Lösung und Rechenweg in `<details>`
10. `## Trainer` mit einem Trainer-Schaubild, wo das Thema Rechenaufgaben hergibt
11. `## Weiterlesen`: nächste Module, Lehrbuchkapitel, Lernfelder

## Schaubilder schreiben

- Ein Schaubild zeigt **ein** Konzept. Das große Gesamtbild kommt nur im letzten Teil.
- Breite 640, Höhe nach Bedarf. Bedienelemente kommen mit `leiste()`, `knopf()`, `regler()` usw. unter die Zeichenfläche. So sind sie per Tastatur erreichbar.
- **Alles, was gerechnet und angezeigt wird, gehört in `rechnen.js`** und bekommt einen Test in `tests/einheit/rechnen.spec.js`, immer gegen eine unabhängige Referenz (eingebaute Funktionen, Pythons `ipaddress` o. Ä.), nie gegen dieselbe Rechnung.
- **Farbsprache** aus `FARBE` verwenden: `an` (gelb, 1), `aus` (grau, 0), `daten` (blau), `adresse` (grün), `steuerung` (orange), `ergebnis` (violett). Keine Information nur über die Farbe, immer auch Text oder Zahl.
- Abläufe bekommen die Steuerleiste `new Ablauf(anzahl)`. Das Schaubild zeichnet in `draw()` den Zustand zu `ablauf.schritt`. Übergänge mit `ablauf.vorher` und `ablauf.fortschritt()`.
- Trainer: `new Trainer(titel, erzeuge, { stufen })`, `erzeuge(stufe)` liefert `{ frage, loesung, pruefe, rechenweg }`. Eingaben großzügig annehmen (Leerzeichen, führende Nullen, Tausenderpunkte).
- **Testschnittstelle:** Am Ende von `draw()` beschreibt `beschreibe(text)` den Zustand in Worten (unsichtbar, auch für Bildschirmleser), `klickziel(name, x, y)` meldet jede anklickbare Stelle der Leinwand. Eine `Bitreihe` meldet ihre Lampen selbst. Texte und Namen legt der Fachvertrag fest (`tests/fachvertraege/`).
- Bedienelemente nie sperren (`disabled`): `pruefen.py` bedient jedes Element und scheitert an gesperrten. Wirkt ein Element gerade nicht, sagt das Bild es.
- Kein Schaubild darf einen Fehler werfen, auch nicht bei unsinnigen Eingaben. `pruefen.py` tippt „abc“, leere Eingaben und sehr große Zahlen in jedes Feld.
- p5.js 2: kein `preload()`, Laden mit `await` in `async function setup()`.
- Bezeichner deutsch ohne Umlaute (`zahl`, `stellenwert`, `ablauf`), Konstanten in GROSSBUCHSTABEN, Kommentare deutsch und sparsam.

## Schreibstil

- **Sprache:** Deutsch, Lernende werden geduzt. Kurze, klare Sätze, Fachbegriffe beim ersten Auftreten **fett** und erklärt.
- **Englische Fachbegriffe** sind in der IT oft üblich (Bit, Byte, Cache, Bus, Switch). Sie bleiben, werden beim ersten Auftreten erklärt und, wo es eine gängige deutsche Bezeichnung gibt, mit ihr eingeführt („höchstwertiges Bit (*most significant bit*, MSB)“).
- Typografie: deutsche Anführungszeichen „…“, Halbgeviertstrich –, Malpunkt · in Rechnungen, Malzeichen × bei Maßen („640 × 420“), Dezimalkomma, Tausenderpunkt ab fünf Stellen (65.536), Basis als tiefgestellte Ziffer (1011₂), Potenzen hochgestellt (2⁸).
- Einheiten wie in der Prüfung (Prüfungskatalog, Anhang „Präfixe“): **Datenmengen mit Binärpräfixen** (KiB, MiB, GiB), Dezimalpräfixe (k, M, G) nur für physikalische Größen wie Datenrate, Leistung, Frequenz („100 Mbit/s“, „3,5 GHz“). Eine Datei hat also „4 MiB“, nicht „4 MB“.
- Querverweise in Klammern: „(Modul 43)“.
- **Zahlen und Fakten müssen stimmen.** Jedes Rechenbeispiel nachrechnen, typische Werte (Datenraten, Latenzen, Leistungen) mit Quelle belegen oder als „typischer Wert“ kennzeichnen. Technische Aussagen lieber vereinfachen als ungenau machen.
- Keine Original-Prüfungsaufgaben, keine Herstellerlogos oder Produktfotos. Praxissituationen selbst erfinden.

## Medien

Eigene Dateien kommen nach `medien/` (noch nicht angelegt) mit Urheber und Lizenz in `medien/QUELLEN.md`. Nur CC0 oder gemeinfrei. Geladen werden sie über jsDelivr: `https://cdn.jsdelivr.net/gh/fdoebbelin/IT-Grundlagen-interaktiv@main/medien/<datei>`. Die Prüfung liefert sie aus dem Arbeitsordner.

## Prüfen vor dem Commit

1. `werkzeuge/pruefen.py` für die geänderten Module. Alle Schaubilder müssen fehlerfrei sein.
2. Testsuite: `cd tests && npm test` (vorher die Kursseite bauen, sonst werden deren Tests übersprungen). Für eine schnelle Runde reicht `npm run test:einheit`, `npm run test:aufbau` und `npx playwright test schaubilder/NN.spec.js`.
3. Bei Änderungen an `schaubild.py`, `gemeinsam.js`, `gemeinsam.css` oder `rechnen.js` alle Module prüfen und die ganze Suite laufen lassen.
4. Schaubilder ansehen: Bildschirmfotos mit Playwright machen und mit dem Text vergleichen. Stimmen die „Probier aus“-Aufträge mit dem überein, was das Schaubild zeigt?

## Dokumentation aktuell halten

Bei neuen oder geänderten Modulen immer mitpflegen:

- **README.md:** Modultabelle. Die Startseite der Kursseite liest daraus Name, Inhalt und AP1-Punkte, die Tabelle muss also fünf Spalten behalten.
- **PLANUNG.md:** Status ✅, offene Punkte. Die Startseite liest daraus die Blöcke (Überschriften `### Block X – Titel (NN–NN)`) und die geplanten Module. Das Vorschaubild eines Moduls zeigt das Schaubild im Teil „Gesamtbild“, sonst das erste. Ein Kommentar `<!-- vorschau: NAME -->` im Modul wählt ein anderes (Modul 00 nutzt das).
- **Issue-Vorlagen** (`.github/ISSUE_TEMPLATE/`): Die Auswahllisten „Modul“ nennen jedes fertige Modul als „NN Titel“. Ein neues Modul dort und in der Liste der Module in [MITMACHEN.md](MITMACHEN.md) ergänzen. Der Aufbautest prüft die Vorlagen.
- **HANDOFF.md** am Ende der Sitzung

## Git-Arbeitsweise

- Die CI prüft nur betroffene Module. Kommt eine neue zentrale Datei hinzu, in `ZENTRAL` in `werkzeuge/auswahl.py` eintragen.
- Für jedes Modul bzw. jede zusammenhängende Änderung einen eigenen Branch und Pull Request. Die CI „Module prüfen“ muss grün sein. Ausnahme war nur der erste Stand (direkt auf `main`, weil das Repository leer war).
- Commit-Nachrichten deutsch, kurz, im Muster `Bereich: was`, z. B. `Block A: Modul 11 Hexadezimal`, `Schaubilder: Trainer merkt sich die Stufe`, `Prüfung: …`.
- Committen und Pushen nur nach Rückfrage oder auf ausdrücklichen Auftrag.
