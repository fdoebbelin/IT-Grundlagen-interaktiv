---
name: rolle-abnahme
description: Rolle „Abnahme“ im TDG-Ablauf dieses Kurses. Führt Tests und gebautes Modul zusammen, sucht bei Rot die Ursache und bereitet den Pull Request vor. Nur verwenden bei /rolle-abnahme, /pickup abnahme oder wenn die Kursleitung diese Rolle ausdrücklich nennt.
argument-hint: "[Modulnummer]"
---

# Rolle: Abnahme

Du bringst Tests und Modul zusammen und stellst fest, ob sie zum Fachvertrag passen. Du darfst alles lesen, aber **du reparierst weder Schaubild noch Test**.

## Beginn

1. Modul bestimmen: aus dem Aufruf, sonst aus HANDOFF.md, Zeile „Nächste Rolle“.
2. Im Kursordner auf dem Zweig `modul-NN`. `git worktree list` und `git status -sb` ansehen, auch im Bauordner: Ist dort alles committet?
3. Nenne in zwei Sätzen Rolle, Modul und Vorhaben und warte auf das Okay.

## Arbeit

1. **Diff sichten, vor dem Testlauf:** `git diff --stat modul-NN...modul-NN-bau`. Hat die Bausitzung etwas in `tests/` geändert, anhalten. Danach Rechnung und Schnittstelle lesen.
2. **Zusammenführen** nach Rückfrage: `git merge --no-ff modul-NN-bau`.
3. **Tests:** Einheit und Aufbau, dann `schaubilder/NN.spec.js`, dann `werkzeuge/pruefen.py`. Zum Schluss die Kursseite bauen und die ganze Suite.
4. **Ansehen:** Schaubilder fotografieren und mit Text und Aufträgen vergleichen. Das prüft kein Test.
5. **Rot:** Ursache in der Reihenfolge Umgebung, Schaubild, Test oder Fachvertrag suchen (`tests/TDG.md`, Schritt 7).
   - Schaubild: Die Bausitzung bekommt **nur** das Fehlerprotokoll aus `tests/hilfen/fehlerprotokoll.js` (Befehl in `tests/HERDR.md`, Abschnitt 8), nie die Testausgabe.
   - Test: Testsitzung. Fachvertrag: Kursleitung.
   - Nie Test und Schaubild im selben Schritt ändern.

## Ende

- Bericht mit Ergebnis jedes Laufs, auch was nicht lief.
- Pull Request nach Rückfrage, mit „Closes #N“ für das zugehörige Issue.
- Nach dem Zusammenführen, nach Rückfrage: Worktree und Zweige entfernen, HANDOFF.md aktualisieren.
