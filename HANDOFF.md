# Übergabe: aktueller Stand und nächste Schritte

Diese Datei hält fest, wo die Arbeit zuletzt stehen geblieben ist. Wer eine neue Sitzung beginnt, liest sie nach [AGENTS.md](AGENTS.md), am einfachsten mit `/pickup`. Wer eine Sitzung beendet, aktualisiert sie mit `/handoff`: Stand, erledigte Arbeiten (nur die letzte Sitzung), nächste Schritte. Ältere Sitzungen stehen in der Git-Geschichte.

| | |
|---|---|
| Stand | 21.12.2026, 07:35 |
| Von Rechner | fedora.fritz.box |
| Zweig | `main` (Pull Request #3 zusammengeführt, Zweige `modul-23` und `modul-24` erledigt) |
| Nicht committet | nein |
| Chat-Protokoll | keins |

## Stand (21. Dezember 2026)

- Das Gerüst steht (Phase 0 in [PLANUNG.md](PLANUNG.md)): `%schaubild`-Magie, gemeinsame Bausteine, getestete Rechenfunktionen, Prüfskript, CI, Bau der Kursseite.
- Fertig sind Modul 00, 10, 12, 23 und **neu 24 (Die CPU bei der Arbeit)** mit zusammen 29 Schaubildern.
- Kursseite: https://fdoebbelin.github.io/IT-Grundlagen-interaktiv/ (wird bei jedem Push auf `main` neu gebaut).
- Testsuite `tests/`: 272 Tests, alle grün (mit lokal gebauter Kursseite). Kein TDG-Durchgang läuft, keine Worktrees.
- Arbeitsweise: **ein Modul pro Auftrag**, Sitzungen beginnen mit `/pickup` und enden mit `/handoff`.

## Letzte Sitzung (21. Dezember 2026)

- **Modul 24** gebaut und über Pull Request #3 nach `main` gebracht: Mini-Rechner „Kleiner Klaus“ mit 16 Zellen, 8-Bit-Registern und acht Befehlen.
  - `24 Die CPU bei der Arbeit.md` mit fünf Teilen: Register, Befehle als Bitmuster, Befehlszyklus, Sprünge und Flags, Gesamtbild mit fünf Programmen. Dazu der Trainer `24-trainer` (Muster, Akkumulator, Befehlszähler, Schleife).
  - Neu in `rechnen.js`: `BEFEHLE`, `kodiere`, `dekodiere`, `musterText`, `KLAUS` (Programme), `klausLauf`, `klausText`, `PHASEN`. Neu in `gemeinsam.js`: `registerfeld`, `zellenliste`, `zeichneKlaus`.
  - Geprüft: ganze Testsuite und `pruefen.py` für alle Module ohne Fehler, danach nur noch Text zu x86 ergänzt und dafür Einheit, Aufbau und `pruefen.py` für Modul 24 wiederholt. CI grün.
- **Entschieden** (Kursleitung): Befehle aus Modul 23 übernommen und um drei Sprünge ergänzt, Name „Kleiner Klaus“. Übertrag nach a − b heißt 1 = a ≥ b wie bei ARM, das umgekehrte Verhalten von x86 steht im Modultext.
- **Fachverträge 23 und 24 freigegeben** (frd).

Gelernt:

- `Rechnen.subtrahiere()` (Modul 12) meldet bei b = 0 keinen Übertrag, weil es das Zweierkomplement von 0 addiert. Für Flags deshalb wie in `klausLauf` rechnen: a + invertiertes b + 1.
- Playwright arbeitet eine Testdatei nur mit einem Worker ab. `npx playwright test --project=schaubilder --fully-parallel --workers=4` geht schneller, die Tests sind unabhängig. `pruefen.py` nicht mehrfach gleichzeitig starten (gemeinsamer Ordner `.pruefseiten/`).
- Tausenderpunkt erst ab fünf Stellen: `groesseText(2 ** 40)` ist „1024 GiB“. Ein Test, der „1.024“ erwartete, war falsch, nicht die Funktion.
- p5 zeichnet erst beim nächsten Bild. Tests, die direkt nach einer Bedienung Zustand oder Klickziele lesen, sind wackelig. Die Bedienhilfen in `tests/hilfen/schaubild.js` warten deshalb mit `naechstesBild()`.
- Lösung und Prüfung eines Trainers dürfen nicht dieselbe Funktion als einzige Referenz haben. Jede Rechnung braucht eine unabhängige Referenz (in 23 etwa BigInt-Verschiebung und eine eigene Einheitentabelle im Test).
- Voici mit Pyodide braucht viel Speicher. Das Projekt `kursseite` läuft deshalb mit einem Worker.
- Playwright kann einen Schieberegler nicht mit `fill()` füllen. `stelle()` setzt den Wert und meldet `input`.
- Projekt-Skills lädt Claude Code nur aus dem Ordner, in dem die Sitzung gestartet wurde.
- In Cloud-Sitzungen weist der Proxy `gh pr list` ab. `gh api "repos/…/pulls?state=open"` geht. Dort `CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome` setzen.
- Pull Request #1 wurde zusammengeführt, bevor zwei weitere Commits auf `modul-23` lagen. Die kamen über #2 nach. Vor weiteren Commits auf einen PR-Zweig prüfen, ob er schon zusammengeführt ist.
- Lehrbücher als PDF liegen in `~/Nextcloud/Books/` (auf jedem Rechner). Mit `pdftotext -layout` durchsuchbar. Abschnittsnummern zitieren, keine Seitenzahlen (die PDF-Zählung weicht ab). Nichts daraus in den Kurs übernehmen.
- Playwright meldet auf Fedora „OS is not officially supported“ und lädt einen Ersatz-Build für Ubuntu. Der läuft trotzdem.

## Nächste Schritte

Nach Priorität:

1. **Pilot fortsetzen mit Modul 26 CPU, GPU und NPU** auf neuem Zweig `modul-26` (Inhalt und Gesamtbild in PLANUNG.md, Block B). Beginnt mit dem Fachvertrag. Vorher den Vergleichsmaßstab für das Wettrennen festlegen (vereinfachtes Taktmodell wie in 23).
2. Danach im Pilot: 43 + 44 IPv4 und Subnetze (gegen Pythons `ipaddress` testen), 51 Compiler und Interpreter (Brücke zu den Befehlen des Kleinen Klaus).
3. **Kursseite mit Lernenden ausprobieren**: Ladezeit auf Schulrechnern und Handys, Tempo, Textmenge.
4. **Entscheidungen der Kursleitung** (PLANUNG.md, offene Fragen): kaufmännische Themen, Fachrichtung.
5. **Fachverträge 00, 10, 12 und Kursseite prüfen und freigeben.**
6. TDG mit zwei Sitzungen einmal probeweise durchspielen (`tests/HERDR.md`), bevor die Pilotphase endet.
7. Optional: Browsertests in der CI (etwa wöchentlich oder von Hand gestartet).

## Nicht in Git

Auf fedora.fritz.box sind `.venv/`, `tests/node_modules/`, Chromium für Playwright und `_site/` jetzt vorhanden. Auf einem anderen Rechner fehlen sie gegebenenfalls: Befehle in AGENTS.md, Abschnitt „Befehle“. Die Lehrbuch-PDFs liegen außerhalb des Repos in `~/Nextcloud/Books/`. Gearbeitet wird ab jetzt nur noch auf Linux.
