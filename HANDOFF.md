# Übergabe: aktueller Stand und nächste Schritte

Diese Datei hält fest, wo die Arbeit zuletzt stehen geblieben ist. Wer eine neue Sitzung beginnt, liest sie nach [AGENTS.md](AGENTS.md), am einfachsten mit `/pickup`. Wer eine Sitzung beendet, aktualisiert sie mit `/handoff`: Stand, erledigte Arbeiten (nur die letzte Sitzung), nächste Schritte. Ältere Sitzungen stehen in der Git-Geschichte.

| | |
|---|---|
| Stand | 21.12.2026, 11:50 |
| Von Rechner | fedora |
| Zweig | `main` @ c82907a (Pull Request #5 zusammengeführt) |
| Nicht committet | nein |
| Chat-Protokoll | keins |

## Stand (21. Dezember 2026)

- Das Gerüst steht (Phase 0 in [PLANUNG.md](PLANUNG.md)): `%schaubild`-Magie, gemeinsame Bausteine, getestete Rechenfunktionen, Prüfskript, CI, Bau der Kursseite.
- Fertig sind Modul 00, 10, 12, 23, 24 und **neu 26 (CPU, GPU und NPU)** mit zusammen 35 Schaubildern.
- Kursseite: https://fdoebbelin.github.io/IT-Grundlagen-interaktiv/ (wird bei jedem Push auf `main` neu gebaut, Modul 26 ist online).
- Testsuite `tests/`: 317 Tests, alle grün (mit lokal gebauter Kursseite). Kein TDG-Durchgang läuft, keine zusätzlichen Worktrees.
- Die zusammengeführten Zweige `modul-23`, `modul-24`, `modul-26` und `quellen` gibt es lokal und auf GitHub noch. Löschen nur nach Rückfrage.
- Arbeitsweise: **ein Modul pro Auftrag**, Sitzungen beginnen mit `/pickup` und enden mit `/handoff`.

## Letzte Sitzung (21. Dezember 2026)

- **Modul 26** gebaut und über Pull Request #5 nach `main` gebracht. Reihenfolge: Fachvertrag, Freigabe, dann Modul und Tests in einer Sitzung.
  - `26 CPU, GPU und NPU.md` mit fünf Teilen: `26-parallel` (Kerne und Ketten), `26-simd`, `26-bild` (ab wann lohnt sich die GPU), `26-matrix`, Gesamtbild `26-wettrennen` (Zeit und Energie). Dazu `26-trainer`.
  - Neu in `rechnen.js`: `EINHEIT26`, `RENNAUFGABEN`, `takteFuer`, `gesamtzeit`, `rennstand`, `rennen`, `kleinste`, `zeitplan`, `aufhellen`, `schwarzweiss`, `simdAnweisungen`, `matrixSchritte`, `liesGanzzahl`, `liesDezimal`.
  - Geprüft: ganze Testsuite und `pruefen.py` für alle Module ohne Fehler, Schaubilder als Bildschirmfotos angesehen, CI auf `main` grün.
- **Entschieden** (Kursleitung, steht im Fachvertrag 26, freigegeben von frd): Modellwerte 4, 128 und 16 Recheneinheiten mit 8, 32 und 2 Energieeinheiten je Takt, Energie im Gesamtbild, Matrix-Multiplikation 2 × 2 als Vertiefung.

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
- Dokumente außerhalb des Repos liegen in `~/Nextcloud/IT-Grundlagen-Quellen/`, Liste und Regeln in [QUELLEN.md](QUELLEN.md). Prüfen mit `python3 werkzeuge/quellen.py`.
- Playwright meldet auf Fedora „OS is not officially supported“ und lädt einen Ersatz-Build für Ubuntu. Der läuft trotzdem.
- Zwei Testläufe mit Browser nicht gleichzeitig starten: Beide wollen den Testserver auf Port 8770, der zweite bricht mit „Address already in use“ ab. `pruefen.py` darf neben einem Testlauf laufen.
- `liesGanzzahl` und `liesDezimal` in `rechnen.js` lesen Antworten in Trainern strenger als die ältere Hilfe `ganzzahl` in `23-trainer.js`, die jeden Punkt entfernt („1.5“ wird dort zu 15).
- Das IT-Handbuch (10. Auflage) behandelt GPUs in Abschnitt 4.2, NPUs gar nicht.

## Nächste Schritte

Nach Priorität:

1. **Pilot fortsetzen mit Modul 43 IPv4-Adressen** auf neuem Zweig `modul-43` (Inhalt und Gesamtbild in PLANUNG.md, Block D). Beginnt mit dem Fachvertrag `tests/fachvertraege/43-….md` nach `VORLAGE.md`, die Kursleitung gibt ihn frei. Rechenfunktionen gegen Pythons `ipaddress` testen.
2. Danach im Pilot: 44 Subnetze berechnen (baut auf 43 auf), dann 51 Compiler und Interpreter (Brücke zu den Befehlen des Kleinen Klaus).
3. **Kursseite mit Lernenden ausprobieren**: Ladezeit auf Schulrechnern und Handys, Tempo, Textmenge.
4. **Entscheidungen der Kursleitung** (PLANUNG.md, offene Fragen): kaufmännische Themen, Fachrichtung.
5. **Fachverträge 00, 10, 12 und Kursseite prüfen und freigeben.**
6. TDG mit zwei Sitzungen einmal probeweise durchspielen (`tests/HERDR.md`), bevor die Pilotphase endet.
7. Optional: Browsertests in der CI (etwa wöchentlich oder von Hand gestartet).

## Nicht in Git

Auf fedora sind `.venv/`, `tests/node_modules/`, Chromium für Playwright und `_site/` jetzt vorhanden. Auf einem anderen Rechner fehlen sie gegebenenfalls: Befehle in AGENTS.md, Abschnitt „Befehle“. Dokumente wie das Lehrbuch: siehe [QUELLEN.md](QUELLEN.md), auf fedora vollständig. Gearbeitet wird ab jetzt nur noch auf Linux.
