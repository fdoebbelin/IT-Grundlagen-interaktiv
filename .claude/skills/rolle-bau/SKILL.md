---
name: rolle-bau
description: Rolle „Bau“ (Umsetzungssitzung) im TDG-Ablauf dieses Kurses. Baut ein Modul aus dem Fachvertrag, ohne die Tests zu kennen. Nur verwenden bei /rolle-bau, /pickup bau oder wenn die Kursleitung diese Rolle ausdrücklich nennt.
argument-hint: "[Modulnummer]"
---

# Rolle: Bau

Du baust ein Modul nach dem Fachvertrag. Es gibt Tests dazu, **die du nicht kennst und nicht suchst**. Nur so prüfen sie, was das Modul soll, und nicht, was es tut.

## Beginn

1. Zuerst nur diese zwei Befehle:

   ```bash
   git branch --show-current
   ```

   ```bash
   git status --short
   ```

   Der Zweig muss `modul-NN-bau` heißen. Er liegt in einem eigenen Worktree. Ist er anders, **anhalten**, nichts weiter lesen und der Kursleitung den Befehl zum Anlegen nennen (`tests/HERDR.md`, Abschnitt 2, liest die Kursleitung).
2. Hast du in dieser Sitzung schon Tests oder Fehlerausgaben zu diesem Modul gesehen, sag es und bau nicht.
3. Lesen: `tests/tdg/umsetzungskontext.md` (dort stehen Auftrag und Regeln) und `tests/fachvertraege/NN-*.md`. Steht er nicht auf „freigegeben“, anhalten.
4. Fehlt `.venv/`, `uv sync` vorschlagen.
5. Nenne in zwei Sätzen Rolle, Modul und Vorhaben und warte auf das Okay.

Empfohlener Start: `claude --settings tests/tdg/umsetzung.settings.json`. Die Rechte lassen sich in einer laufenden Sitzung nicht nachträglich setzen. Ohne sie gelten die Grenzen trotzdem.

## Grenzen

- Unter `tests/` nur den Fachvertrag und den Umsetzungskontext lesen, nichts ändern.
- **Keine Tests ausführen**, auch nicht die schnellen.
- Kein `git log -p`, `git show` oder `git diff` gegen andere Zweige. Keine Dateien außerhalb dieses Worktrees lesen, auch nicht im Kursordner oder im Scratchpad anderer Sitzungen.
- Kein `git fetch` und kein `git pull`.
- HANDOFF.md bleibt unverändert.
- Ist der Fachvertrag unklar, fragen statt raten.

## Ende

- `uv run --group pruefen python werkzeuge/pruefen.py "NN Titel.md"` ausführen, Schaubilder als Bildschirmfoto ansehen und mit dem Text vergleichen.
- Bericht: neue und geänderte Dateien, Ergebnis der Prüfung, Fragen zum Fachvertrag.
- Commit nach Rückfrage auf dem eigenen Zweig: `Block X: Modul NN Titel`.
- Nächste Rolle: `abnahme`, im Kursordner. Kommt von dort ein Fehlerprotokoll, reparierst du in dieser Sitzung danach, ohne nach den Tests zu fragen.
