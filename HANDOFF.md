# Übergabe: aktueller Stand und nächste Schritte

Diese Datei hält fest, wo die Arbeit zuletzt stehen geblieben ist. Wer eine neue Sitzung beginnt, liest sie nach [AGENTS.md](AGENTS.md), am einfachsten mit `/pickup`. Wer eine Sitzung beendet, aktualisiert sie mit `/handoff`: Stand, erledigte Arbeiten (nur die letzte Sitzung), nächste Schritte. Ältere Sitzungen stehen in der Git-Geschichte.

| | |
|---|---|
| Stand | 20.12.2026, 22:10 |
| Von Rechner | fedora.fritz.box |
| Zweig | `modul-23` (Pull Request #1, CI grün, noch nicht zusammengeführt) |
| Nicht committet | nein |
| Chat-Protokoll | keins |

## Stand (20. Dezember 2026)

- Das Gerüst steht (Phase 0 in [PLANUNG.md](PLANUNG.md)): `%schaubild`-Magie, gemeinsame Bausteine, getestete Rechenfunktionen, Prüfskript, CI, Bau der Kursseite.
- Fertig sind Modul 00, 10, 12 und **neu 23 (Die Von-Neumann-Architektur)** mit zusammen 23 Schaubildern. Modul 23 liegt erst auf dem Zweig `modul-23`, auf `main` sind es noch 00, 10 und 12.
- Kursseite: https://fdoebbelin.github.io/IT-Grundlagen-interaktiv/ (wird bei jedem Push auf `main` neu gebaut).
- Testsuite `tests/`: 212 Tests, alle grün (mit lokal gebauter Kursseite). Kein TDG-Durchgang läuft, keine Worktrees.
- Arbeitsweise: **ein Modul pro Auftrag**, Sitzungen beginnen mit `/pickup` und enden mit `/handoff`.

## Letzte Sitzung (20. Dezember 2026)

- Umgebung auf fedora.fritz.box eingerichtet (`uv sync`, `npm ci`, Chromium für Playwright, Gruppe `pruefen`), Kursseite gebaut.
- **Modul 23** gebaut, Commit `e05950e`, Pull Request https://github.com/fdoebbelin/IT-Grundlagen-interaktiv/pull/1:
  - `23 Die Von-Neumann-Architektur.md` mit fünf Teilen: Bausteine (Karten zuordnen), Busse (Lesen/Schreiben), Busbreite und Adressraum, ein Speicher für Befehle und Daten, Gesamtbild Von Neumann gegen Harvard im Takt-Vergleich. Dazu der Trainer `23-trainer` (Adressen, Speichergröße, Adressleitungen, Zugriffe).
  - Schaubilder `schaubilder/23-*.js`. Neue Funktionen in `rechnen.js`: `adressen`, `groesseText`, `liesGroesse`, `zugriffe`, `PROGRAMME`, `befehlText`, `fuehreAus`.
  - Fachvertrag `tests/fachvertraege/23-von-neumann-architektur.md` (Entwurf), Browsertests `tests/schaubilder/23.spec.js`, Einheitentests ergänzt. README und PLANUNG nachgetragen.
  - Geprüft: `pruefen.py` für alle Module ohne Fehler, `npm test` 212 grün, CI grün. Bildschirmfotos der Schaubilder mit den „Probier aus“-Aufträgen verglichen.
- In der Pilotphase haben eine Sitzung Fachvertrag, Tests und Modul gebaut, wie in AGENTS.md vorgesehen.

Gelernt:

- Tausenderpunkt erst ab fünf Stellen: `groesseText(2 ** 40)` ist „1024 GiB“. Ein Test, der „1.024“ erwartete, war falsch, nicht die Funktion.
- p5 zeichnet erst beim nächsten Bild. Tests, die direkt nach einer Bedienung Zustand oder Klickziele lesen, sind wackelig. Die Bedienhilfen in `tests/hilfen/schaubild.js` warten deshalb mit `naechstesBild()`.
- Lösung und Prüfung eines Trainers dürfen nicht dieselbe Funktion als einzige Referenz haben. Jede Rechnung braucht eine unabhängige Referenz (in 23 etwa BigInt-Verschiebung und eine eigene Einheitentabelle im Test).
- Voici mit Pyodide braucht viel Speicher. Das Projekt `kursseite` läuft deshalb mit einem Worker.
- Playwright kann einen Schieberegler nicht mit `fill()` füllen. `stelle()` setzt den Wert und meldet `input`.
- Projekt-Skills lädt Claude Code nur aus dem Ordner, in dem die Sitzung gestartet wurde.
- In Cloud-Sitzungen weist der Proxy `gh pr list` ab. `gh api "repos/…/pulls?state=open"` geht. Dort `CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome` setzen.
- Playwright meldet auf Fedora „OS is not officially supported“ und lädt einen Ersatz-Build für Ubuntu. Der läuft trotzdem.

## Nächste Schritte

Nach Priorität:

1. **Pull Request #1 (Modul 23) sichten und zusammenführen** (Kursleitung). Vorher klären:
   - Lehrbuchverweis unter „Weiterlesen“: Kersken ohne genaue Abschnittsnummer, im Buch nachsehen und eintragen.
   - Taktmodell im Gesamtbild (ein Takt je Speicherzugriff, Rechnen kostenlos): so lassen?
   - Fachvertrag 23 freigeben („geprüft von“ eintragen).
2. **Pilot fortsetzen mit Modul 24 Die CPU bei der Arbeit** auf neuem Zweig `modul-24`. Entscheiden: Übernimmt der Mini-Rechner die Befehle LADE, ADDIERE, SUBTRAHIERE, SPEICHERE, HALT aus `Rechnen.PROGRAMME` (Modul 23)? Name des Mini-Rechners klären (PLANUNG.md, offene Frage 3). Flags für Übertrag und Überlauf aus Modul 12 aufgreifen.
3. Danach im Pilot: 26 CPU/GPU/NPU, 43 + 44 IPv4 und Subnetze (gegen Pythons `ipaddress` testen), 51 Compiler und Interpreter.
4. **Kursseite mit Lernenden ausprobieren**: Ladezeit auf Schulrechnern und Handys, Tempo, Textmenge.
5. **Entscheidungen der Kursleitung** (PLANUNG.md, offene Fragen): kaufmännische Themen, Fachrichtung.
6. **Fachverträge 00, 10, 12 und Kursseite prüfen und freigeben.**
7. TDG mit zwei Sitzungen einmal probeweise durchspielen (`tests/HERDR.md`), bevor die Pilotphase endet.
8. Optional: Browsertests in der CI (etwa wöchentlich oder von Hand gestartet).

## Nicht in Git

Auf fedora.fritz.box sind `.venv/`, `tests/node_modules/`, Chromium für Playwright und `_site/` jetzt vorhanden. Auf einem anderen Rechner fehlen sie gegebenenfalls: Befehle in AGENTS.md, Abschnitt „Befehle“.
