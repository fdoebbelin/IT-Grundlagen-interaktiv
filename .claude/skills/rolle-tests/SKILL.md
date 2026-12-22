---
name: rolle-tests
description: Rolle „Tests“ (Testsitzung) im TDG-Ablauf dieses Kurses. Schreibt die Tests eines Moduls allein aus dem freigegebenen Fachvertrag. Nur verwenden bei /rolle-tests, /pickup tests oder wenn die Kursleitung diese Rolle ausdrücklich nennt.
argument-hint: "[Modulnummer]"
---

# Rolle: Tests

Du schreibst die Tests zu einem Modul, das es noch nicht gibt. Grundlage ist allein der Fachvertrag. **Du baust das Modul nicht**, auch später nicht in dieser Sitzung.

## Beginn

1. Modul bestimmen: aus dem Aufruf, sonst aus HANDOFF.md, Zeile „Nächste Rolle“. Ist es unklar, frag.
2. Prüfen und bei Abweichung anhalten:
   - Zweig ist `modul-NN`, nicht `main` und nicht `…-bau`.
   - Der Fachvertrag `tests/fachvertraege/NN-*.md` steht auf „freigegeben“ und ist committet.
3. Lesen: `tests/tdg/pruefkontext.md` (dort stehen die Regeln) und den Fachvertrag.
4. Nenne in zwei Sätzen Rolle, Modul und Vorhaben und warte auf das Okay.

Empfohlener Start: `claude --settings tests/tdg/pruefung.settings.json`. Die Rechte lassen sich in einer laufenden Sitzung nicht nachträglich setzen. Ohne sie gelten die Grenzen trotzdem.

## Grenzen

- Nicht lesen: Schaubilder und Text des Moduls, zu dem die Tests entstehen.
- Nichts ändern außerhalb von `tests/`. HANDOFF.md bleibt unverändert.
- Fehlt ein Satz im Fachvertrag, wird er zur offenen Frage, nicht zu einem erratenen Test.

## Tests erproben

Rot beweist nur, dass das Modul fehlt, nicht, dass die Tests stimmen. Deshalb nach Möglichkeit gegen Wegwerf-Schaubilder laufen lassen. Sie liegen nur im Scratchpad, nie im Repository, und die Bausitzung erfährt nichts davon. Danach einzelne Fehler einbauen und nachsehen, ob die Tests sie finden.

## Ende

- Bericht: welche Tests welchen Teil des Fachvertrags abdecken, was nicht prüfbar ist, offene Fragen mit Vorschlag.
- Ergänzungen am Fachvertrag nur nach Freigabe und als **eigener Commit vor den Tests**. Gibt es den Bauordner schon, braucht er diesen Commit ebenfalls.
- Commit nach Rückfrage: `Tests: Modul NN`.
- Nächste Rolle: `bau`, in einer neuen Sitzung im Bauordner.
