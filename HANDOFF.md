# Übergabe: aktueller Stand und nächste Schritte

Diese Datei hält fest, wo die Arbeit zuletzt stehen geblieben ist. Wer eine neue Sitzung beginnt, liest sie nach [AGENTS.md](AGENTS.md), am einfachsten mit `/pickup`. Wer eine Sitzung beendet, aktualisiert sie mit `/handoff`: Stand, erledigte Arbeiten (nur die letzte Sitzung), nächste Schritte. Ältere Sitzungen stehen in der Git-Geschichte.

## Stand (20. Dezember 2026)

- Das Gerüst steht (Phase 0 in [PLANUNG.md](PLANUNG.md)): `%schaubild`-Magie, gemeinsame Bausteine, getestete Rechenfunktionen, Prüfskript, CI, Bau der Kursseite.
- Fertig sind Modul 00 (So funktioniert dieser Kurs), 10 (Stellenwertsysteme) und 12 (Binär rechnen) mit zusammen 17 Schaubildern.
- Die Kursseite steht unter https://fdoebbelin.github.io/IT-Grundlagen-interaktiv/: Startseite mit Byte und Lernkarte, jedes Modul in Voici (läuft beim Öffnen von selbst), dieselben Module zusätzlich in JupyterLab.
- **Neu: Testsuite in `tests/`** (Playwright Test) mit Fachverträgen für alle bisherigen Arbeiten. Neue Module entstehen nach der Pilotphase testgetrieben ([tests/TDG.md](tests/TDG.md)).
- Arbeitsweise mit der Kursleitung: **ein Modul pro Auftrag**. Sitzungen beginnen mit `/pickup` und enden mit `/handoff`.

## Letzte Sitzung (20. Dezember 2026)

- Testsuite `tests/` mit vier Projekten: `einheit` (Rechenfunktionen, aus `werkzeuge/rechnen.test.js` übernommen, die Datei ist entfernt), `aufbau` (jedes Modul gegen „Aufbau eines Moduls“, README und PLANUNG), `schaubilder` (Browsertests für alle 17 Schaubilder), `kursseite` (Startseite, Voici, JupyterLab). Zusammen 158 Tests, Laufzeit etwa 3 Minuten. Die CI führt nur `einheit` und `aufbau` aus (ohne Browser, 1 Sekunde).
- Testschnittstelle in `gemeinsam.js`: `beschreibe(text)` schreibt den Zustand in ein unsichtbares `#zustand` (role=status, auch für Bildschirmleser), `klickziel(name, x, y)` meldet anklickbare Stellen der Leinwand. Alle Schaubilder rufen beides am Ende von `draw()` auf, `Bitreihe` meldet ihre Lampen selbst.
- Fachverträge für 00, 10, 12 und die Kursseite, nachträglich aus dem Bestand beschrieben und als **Entwurf zur Prüfung durch die Kursleitung** markiert. Dazu Vorlage, Prüf- und Umsetzungskontext und Rechteeinstellungen für die beiden Sitzungen (Entwurf, noch nicht erprobt).
- Leitfaden `tests/HERDR.md` für zwei Claude-Code-Sitzungen in herdr 0.9.5 auf Linux, nach der offiziellen Doku, die herdr-Befehle noch unerprobt. Dazu `tests/hilfen/fehlerprotokoll.js`: macht aus dem JSON-Bericht ein Protokoll mit „erwartet / beobachtet“ je Schaubild, ohne Testnamen und Testcode.
- Skills `/pickup` und `/handoff` in `.claude/skills/` für Beginn und Ende einer Sitzung, mit Abgleich gegen GitHub für den Wechsel zwischen Cloud und Linux-Rechner. Sie erkennen die TDG-Rolle (Zweig `…-bau` = Umsetzung) und lassen dort Tests und HANDOFF.md in Ruhe.
- `tests/README.md` erklärt Browsertests für Einsteiger: Locator, automatisches Warten, UI-Modus, Trace Viewer, Codegen, wackelige Tests.

Gelernt:

- p5 zeichnet erst beim nächsten Bild. Tests, die direkt nach einer Bedienung Zustand oder Klickziele lesen, sind wackelig. Die Bedienhilfen in `tests/hilfen/schaubild.js` warten deshalb mit `naechstesBild()`.
- Probe mit eingebautem Fehler (Zweierkomplement ohne „+ 1“): 11 Tests rot, aber die Trainer-Tests „Lösung wird als richtig erkannt“ blieben grün, weil Lösung und Prüfung dieselbe Funktion nutzen. Jede Rechnung braucht eine unabhängige Referenz.
- Voici mit Pyodide braucht viel Speicher. Das Projekt `kursseite` läuft deshalb mit einem Worker.
- Playwright kann einen Schieberegler nicht mit `fill()` füllen. `stelle()` setzt den Wert und meldet `input`.
- Projekt-Skills lädt Claude Code nur aus dem Ordner, in dem die Sitzung gestartet wurde. Eine Sitzung, die woanders beginnt (etwa im Nachbarrepo p5-Kreativ-Programmieren), kennt `/pickup` und `/handoff` nicht. Dann die Schritte aus `.claude/skills/*/SKILL.md` von Hand gehen.
- In Cloud-Sitzungen weist der Proxy `gh pr list` ab (GraphQL). `gh api "repos/…/pulls?state=open"` geht, `/pickup` nutzt das.
- In Cloud-Sitzungen `CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome` setzen. Die Testsuite nimmt den Proxy aus `HTTPS_PROXY` selbst.

## Nächste Schritte

Nach Priorität:

1. **Pilot fortsetzen** (PLANUNG.md, Phase 1), je ein Modul: 23 Von-Neumann-Architektur, 24 Die CPU bei der Arbeit (Flags für Übertrag und Überlauf aufgreifen, Modul 12 verweist darauf), 26 CPU/GPU/NPU, 43 + 44 IPv4 und Subnetze (Subnetz-Rechnungen gegen Pythons `ipaddress` testen), 51 Compiler und Interpreter.
2. **Kursseite mit Lernenden ausprobieren**: Ladezeit auf Schulrechnern und Handys, Tempo, Textmenge.
3. **Entscheidungen der Kursleitung** (PLANUNG.md, offene Fragen): kaufmännische Themen, Fachrichtung, Name des Mini-Rechners.
4. **Fachverträge 00, 10, 12 und Kursseite prüfen und freigeben** (Kursleitung), offene Fragen darin klären. Danach ist die Suite die verbindliche Beschreibung des Bestands.
5. **Skills im Alltag erproben:** auf dem Linux-Rechner im Kursordner starten (`cd ~/Projekte/IT-Grundlagen-interaktiv && claude`), dann `/pickup`. `/pickup` lief einmal erfolgreich, `/handoff` wurde bisher nur von Hand nachvollzogen. Beim ersten echten Lauf prüfen, ob HANDOFF.md danach stimmt, und den Skill nachschärfen.
6. **Jedes weitere Pilotmodul bringt Fachvertrag und Tests mit** (`tests/fachvertraege/NN-….md`, `tests/schaubilder/NN.spec.js`). Getrennte Sitzungen nach TDG gelten ab dem Ende der Pilotphase, wenn die Module im Terminal gebaut werden. Vorher einmal probeweise durchspielen, mit dem Leitfaden `tests/HERDR.md` (zwei Claude-Code-Sitzungen in herdr, Umsetzung im Git-Worktree), und dabei die herdr-Befehle und die Rechteeinstellungen in `tests/tdg/` erproben.
7. Optional: Browsertests in der CI (etwa wöchentlich oder von Hand gestartet). Bisher laufen sie nur lokal.
