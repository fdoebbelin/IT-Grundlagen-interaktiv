# Übergabe: aktueller Stand und nächste Schritte

Diese Datei hält fest, wo die Arbeit zuletzt stehen geblieben ist. Wer eine neue Sitzung beginnt, liest sie nach [AGENTS.md](AGENTS.md), am einfachsten mit `/pickup`. Wer eine Sitzung beendet, aktualisiert sie mit `/handoff`: Stand, erledigte Arbeiten (nur die letzte Sitzung), nächste Schritte. Ältere Sitzungen stehen in der Git-Geschichte.

| | |
|---|---|
| Stand | 22.12.2026 |
| Von Rechner | fedora |
| Zweig | `main` @ aecb33c (Pull Request #9 zusammengeführt) |
| Nicht committet | nein |
| Chat-Protokoll | keins |

## Stand (22. Dezember 2026)

- Das Gerüst steht (Phase 0 in [PLANUNG.md](PLANUNG.md)): `%schaubild`-Magie, gemeinsame Bausteine, getestete Rechenfunktionen, Prüfskript, CI, Bau der Kursseite.
- **Der Pilot (Phase 1) ist abgeschlossen.** Fertig sind Modul 00, 10, 12, 23, 24, 26, 43, 44 und **neu 51 (Compiler und Interpreter)** mit zusammen 58 Schaubildern (davon 9 Trainer).
- Kursseite: https://fdoebbelin.github.io/IT-Grundlagen-interaktiv/ (wird bei jedem Push auf `main` neu gebaut).
- Testsuite `tests/`: 475 Tests, alle grün (mit lokal gebauter Kursseite). `pruefen.py` für alle 9 Module ohne Fehler. Kein TDG-Durchgang läuft, keine zusätzlichen Worktrees.
- **Quellen:** QUELLEN.md listet jetzt sechs Dokumente, darunter den Prüfungskatalog der ZPA (2. Auflage 2024). Er ist maßgeblich für die Frage „AP1 oder AP2?“ (AGENTS.md).
- Die zusammengeführten Zweige `modul-23`, `modul-24`, `modul-26`, `modul-43`, `modul-44`, `modul-51`, `quellen` und `quellen-pruefungskatalog` gibt es lokal und auf GitHub noch. Löschen nur nach Rückfrage.
- Arbeitsweise: **ein Modul pro Auftrag**, Sitzungen beginnen mit `/pickup` und enden mit `/handoff`.

## Letzte Sitzung (22. Dezember 2026)

- **Neue Quellen** gesichtet und eingetragen (Pull Request #8): Prüfungskatalog Anwendungsentwicklung 2024, Prüfungsvorbereitung AP1 (Scan von 2022 ohne Titelseite, Herausgeber nicht geprüft), Kersken „Daten- und Prozessanalyse“, Wolf „Computergeschichte(n)“. Dazu Regeln in QUELLEN.md, in AGENTS.md der Katalog als Maßstab und Binärpräfixe für Datenmengen. Der Abgleich Katalog ↔ Themenplan steht als offene Frage 4 in PLANUNG.md.
- **Modul 51** gebaut und über Pull Request #9 nach `main` gebracht: Fachvertrag, Freigabe, dann Modul und Tests in einer Sitzung.
  - Sieben Teile: `51-ebenen`, `51-compiler`, `51-interpreter`, `51-fehler`, `51-linker`, `51-plattform`, Gesamtbild `51-vergleich` (Wettrennen im Taktmodell). Dazu `51-trainer`.
  - Neu in `rechnen.js`: eine kleine Beispielsprache (`zerlegeZeile`, `kompiliere` für den Kleinen Klaus, `befehlsanzahl`, `werteNach`), `compilerSchritte`, `interpreterSchritte`, `fehlerVergleich`, `linkerErgebnis`, `laeuftAuf`, `uebersetzerZeit`, `uebersetzerStand`, `uebersetzerRennen`.
  - Neu in `gemeinsam.js`: `zeichneQuelltext`, `zeichneVariablen`.
  - Geprüft: ganze Testsuite, `pruefen.py` für alle Module, Bildschirmfotos aller Schaubilder, CI am Pull Request grün. Lehrbuchverweis (IT-Handbuch 1.2.3 und 7.2) nachgeschlagen.
- **Entschieden** (Kursleitung, steht im Fachvertrag 51): sieben Teile, AP1 ●●● (Katalog nennt Compiler, Linker, Interpreter), JIT nur im Text, für den Linker nur der Prüfungskatalog als Bezug.

Gelernt:

- p5.js 2 misst mit `textWidth` reine Leerzeichen als 0. Wer Textteile nebeneinander setzt, braucht einen festen Abstand (siehe `51-ebenen`).
- `pruefen.py` bedient jede Auswahlliste. Eine gesperrte (`disabled`) Auswahl lässt es mit einer Zeitüberschreitung scheitern. Bedienelemente deshalb nie sperren, sondern im Bild sagen, dass sie gerade nicht wirken.
- Ein Codeblock ohne Sprache (```` ``` ````) zählt im Modul als unerlaubte Codezelle. Kurze Programme als Tabelle oder Inline-Code zeigen.
- Der Prüfungskatalog 2024 verschiebt RAID und SQL in die AP2 und streicht Struktogramm und Programmablaufplan. Die Prüfungsvorbereitung von 2022 ist da veraltet.
- Gescannte PDFs ohne Textebene (Prüfungsvorbereitung) liest man seitenweise mit `pdftoppm -r 80 -png -f N -l N`. Buchseite 96 ist dort PDF-Seite 93.
- Tausende einzelne `expect`-Aufrufe in einer Schleife machen einen Einheitentest sehr langsam (Planer: 1,5 Minuten). Mit `abweichungen()` sammeln und einmal prüfen, dann sind es Millisekunden.
- `getByLabel(…, { exact: true })` findet die Auswahllisten nicht. In eigenen Fotoskripten `getByRole("combobox", …)` nehmen, wie `stelle()` in den Testhilfen.
- Bitoperatoren in JavaScript rechnen mit Vorzeichen. Bei Adressen ab 128.0.0.0 macht erst `>>> 0` das Ergebnis wieder positiv.
- Die Einheitentests zu Modul 43 rufen `python3` auf und nehmen `ipaddress` als Referenz. Die zu 44 machen es genauso.
- Fehleingaben von Adressen im Test mit `fill()` eingeben, nicht mit `tippe()`: Beim Tippen von „1.2.3.4.5“ ist „1.2.3.4“ unterwegs gültig und wird übernommen.
- Für einen schnellen Gesamtlauf den Testserver selbst starten (`uv run python tests/hilfen/server.py 8770`). Dann teilen sich mehrere Testläufe denselben Server, und `pruefen.py`, `schaubilder` und Kursseite (erst bauen, dann testen) laufen nebeneinander, zusammen etwa 5 bis 6 Minuten. Jeder Lauf braucht ein eigenes `--output`.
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
- Zwei Testläufe mit Browser nicht gleichzeitig starten, wenn der Testserver nicht schon läuft: Beide wollen den Testserver auf Port 8770, der zweite bricht mit „Address already in use“ ab. `pruefen.py` darf neben einem Testlauf laufen.
- `liesGanzzahl` und `liesDezimal` in `rechnen.js` lesen Antworten in Trainern strenger als die ältere Hilfe `ganzzahl` in `23-trainer.js`, die jeden Punkt entfernt („1.5“ wird dort zu 15).
- Das IT-Handbuch (10. Auflage) behandelt GPUs in Abschnitt 4.2, NPUs gar nicht.

## Nächste Schritte

Nach Priorität:

1. **Entscheidungen der Kursleitung zum Prüfungskatalog** (PLANUNG.md, offene Fragen 2 und 4), bevor Phase 2 beginnt: Modul 32 ohne RAID-Schwerpunkt oder als Vertiefung? Modul 54 ohne SQL, stattdessen ER-Modelle? Modul 52 mit Pseudocode, UML-Aktivitätsdiagramm und Schreibtischtest statt Struktogramm? Block G (kaufmännisch) ins Kernprogramm? Fehlende AP1-Themen (UML, Dateisysteme, Kommandozeile, Hash und Zertifikat, Grundschutz, DSGVO, QM) aufnehmen? Ergebnis in PLANUNG.md eintragen.
2. **Kursseite mit Lernenden ausprobieren** (der Pilot ist fertig, PLANUNG.md Abschnitt 6): Ladezeit auf Schulrechnern und Handys, Tempo, Textmenge. Danach Modulaufbau und Bausteine nachschärfen.
3. **Entscheidung der Kursleitung zu `44-borgen`:** Das Subnetz lässt sich dort nur per Mausklick wählen, nicht per Tastatur. Vorschlag: Knopf „nächstes Subnetz“ wie im Planer. Dafür Fachvertrag 44, Schaubild und Test ergänzen.
4. **Fachverträge 00, 10, 12 und Kursseite prüfen und freigeben.**
5. **TDG mit zwei Sitzungen einmal probeweise durchspielen** (`tests/HERDR.md`), am besten mit dem ersten Modul aus Phase 2 (etwa 11 Hexadezimal), da die Pilotphase vorbei ist.
6. **Phase 2 beginnen** (PLANUNG.md): AP1-Kern 11, 13, 30–34, 40, 41, 45, 46, 52, 60, 61, angepasst an die Entscheidungen aus Schritt 1.
7. Zusammengeführte Zweige aufräumen (nach Rückfrage).
8. Optional: Browsertests in der CI (etwa wöchentlich oder von Hand gestartet).

## Nicht in Git

Auf fedora sind `.venv/`, `tests/node_modules/`, Chromium für Playwright und `_site/` jetzt vorhanden. Auf einem anderen Rechner fehlen sie gegebenenfalls: Befehle in AGENTS.md, Abschnitt „Befehle“. Dokumente wie das Lehrbuch: siehe [QUELLEN.md](QUELLEN.md), auf fedora vollständig. Gearbeitet wird ab jetzt nur noch auf Linux.
