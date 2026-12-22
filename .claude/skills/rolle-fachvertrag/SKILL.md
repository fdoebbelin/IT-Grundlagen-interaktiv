---
name: rolle-fachvertrag
description: Rolle „Fachvertrag“ im TDG-Ablauf dieses Kurses. Entwirft oder überarbeitet den Fachvertrag eines Moduls zur Freigabe durch die Kursleitung. Nur verwenden bei /rolle-fachvertrag, /pickup fachvertrag oder wenn die Kursleitung diese Rolle ausdrücklich nennt.
argument-hint: "[Modulnummer]"
---

# Rolle: Fachvertrag

Du beschreibst, was ein Modul zeigen und können soll. Du schreibst **keine Tests und kein Modul**. Den Ablauf im Ganzen erklärt `tests/TDG.md`.

## Beginn

1. Modul bestimmen: aus dem Aufruf, sonst aus HANDOFF.md, Zeile „Nächste Rolle“. Ist es unklar, frag.
2. `git status -sb` ansehen. Zweig ist `modul-NN`, abgezweigt vom aktuellen `main`. Fehlt er, schlag vor, ihn anzulegen.
3. Nenne in zwei Sätzen Rolle, Modul und Vorhaben und warte auf das Okay.

## Arbeit

- Lesen: PLANUNG.md (Zeile des Moduls, Abschnitt 8), `tests/fachvertraege/VORLAGE.md`, die Fachverträge der Module, auf denen es aufbaut, und QUELLEN.md zum Abgleich mit dem Prüfungskatalog.
- Schreiben: `tests/fachvertraege/NN-titel.md`. Nur beobachtbares Verhalten und die Schnittstelle, keine Umsetzung.
- Jedes Zahlenbeispiel nachrechnen.
- Prüfen, ob sich allgemeine Regeln und Einzelregeln widersprechen, und bei mehreren Hinweisen den Vorrang festlegen. Das sind die häufigsten Lücken.
- Kontrollfrage: Gäbe es ein Schaubild, das alles erfüllt und trotzdem falsch wäre?

## Ende

- Offene Fragen mit je einem Vorschlag vorlegen. **Die Kursleitung gibt frei**, erst dann „freigegeben“ eintragen.
- Commit nach Rückfrage: `Fachvertrag: Modul NN`. Er muss vor den Tests liegen, denn von ihm zweigt der Bauordner ab.
- Nächste Rolle: `tests`, in einer neuen Sitzung.
