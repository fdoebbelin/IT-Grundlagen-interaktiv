# Fachvertrag: Modul 00 So funktioniert dieser Kurs

> **Stand:** nachträglich aus dem Bestand beschrieben, Entwurf zur Prüfung durch die Kursleitung · **geprüft von:** – · **Datum:** 20.12.2026
>
> Das Modul gab es vor der Testsuite. Dieser Fachvertrag beschreibt, wie sich die Schaubilder heute verhalten, und ist die Grundlage von `tests/schaubilder/00.spec.js`. Wo das Verhalten nicht gewollt ist, wird erst der Fachvertrag geändert, dann der Test, dann das Schaubild.

## Zweck

Lernende lernen die Bedienung des Kurses kennen: Schaubilder mit Klicks, Reglern und Knöpfen bedienen, Abläufe Schritt für Schritt verfolgen, mit einem Trainer üben und Lösungen aufklappen. Inhaltlich führt das Modul das EVA-Prinzip ein. Einstieg, AP1 ●.

Das Einführungsmodul weicht vom Aufbau der Fachmodule ab: kein Gesamtbild, kein Abschnitt „Trainer“, der Trainer steht in Teil 4. Übung 1 ist ein Handgriff am Schaubild und hat keine aufklappbare Lösung.

## Teile und Schaubilder

| Teil | Schaubild | zeigt |
|---|---|---|
| 2 Schaubilder bedienen | `00-lampen` | Lampen anklicken, Regler, Knöpfe |
| 3 Abläufe Schritt für Schritt | `00-eva` | Ablaufsteuerung am EVA-Prinzip |
| 4 Üben mit Trainer und Lösungen | `00-trainer` | Trainer: Aufgabe, Antwort, Prüfen, Rechenweg |

## Verhalten je Schaubild

### `00-lampen`

- **Anfangszustand:** fünf Lampen, alle aus.
- **Bedienung:** Ein Klick auf eine Lampe schaltet sie um. Der Regler stellt 1 bis 8 Lampen ein. „Alle an“ und „Alle aus“ schalten alle sichtbaren Lampen.
- **Beispiel:** Sechs Lampen einstellen, drei anklicken: „Es leuchten 3 von 6 Lampen.“ (Übung 1)
- **Invariante:** Der Satz unter den Lampen nennt immer die Zahl der leuchtenden und der sichtbaren Lampen.

### `00-eva`

- **Anfangszustand:** Schritt 0 von 3, alles ruht.
- **Bedienung:** ▶ einen Schritt weiter, ◀ zurück, ⏮ zum Anfang, „▶▶ abspielen“ läuft von selbst bis zum Ende und heißt währenddessen „⏸ anhalten“. Der Regler „Tempo“ (1 bis 5) bestimmt die Geschwindigkeit.
- **Schritte:** 1 Eingabe (Taste gedrückt, Signal entsteht), 2 Verarbeitung (Prozessor entscheidet), 3 Ausgabe (Lampe leuchtet).
- **Grenzen:** Über Schritt 3 hinaus und unter Schritt 0 geht es nicht.

### Trainer `00-trainer`

- Stufen: `leicht` (1 bis 9 Wochen), `schwer` (10 bis 52 Wochen)
- Aufgabe: „Wie viele Tage haben **n** Wochen?“, Lösung n · 7
- Leerzeichen um die Antwort sind erlaubt. Enter prüft wie der Knopf „Prüfen“.
- Leere Antwort: „Gib zuerst eine Antwort ein.“, es wird nichts gezählt.
- Falsche Antwort: „Noch nicht. …“. Richtige Antwort: „Richtig!“
- Zählung „r von g Aufgaben richtig“: Jede Aufgabe zählt einmal. Wer vor der richtigen Antwort den Rechenweg ansieht, bekommt sie nicht als richtig gezählt.
- Rechenweg: „Eine Woche hat 7 Tage.“, „n · 7 = …“, dann „Lösung: …“

## Nicht-Ziele

Kein Speichern des Trainer-Stands zwischen Besuchen. Kein Speicher im EVA-Bild (das ist die Bonusübung).

## Schnittstelle

### `00-lampen`

| Art | Name oder Beschriftung | Bedeutung |
|---|---|---|
| Regler | „Anzahl Lampen:“ (1 bis 8, Start 5) | Zahl der Lampen |
| Knopf | „Alle an“, „Alle aus“ | alle sichtbaren Lampen schalten |
| Klickziel | „Lampe 1“ … „Lampe n“ | Lampen von links nach rechts |
| Zustand | `Es leuchten {an} von {anzahl} Lampen.` | |

### `00-eva`

| Art | Name oder Beschriftung | Bedeutung |
|---|---|---|
| Knöpfe | „⏮“, „◀“, „▶“, „▶▶ abspielen“ / „⏸ anhalten“ | Ablaufsteuerung (für alle Abläufe gleich) |
| Regler | „Tempo“ (1 bis 5) | |
| Anzeige | `Schritt {s} von 3` | in der Leiste |
| Zustand | `Schritt {s} von 3. {Erklärung}` | Erklärung beginnt mit „Alles ruht.“, „Eingabe:“, „Verarbeitung:“, „Ausgabe:“ |

### Trainer (für alle Trainer gleich)

| Art | Name oder Beschriftung | Bedeutung |
|---|---|---|
| Auswahl | „Stufe:“ | Werte siehe oben |
| Knopf | „Neue Aufgabe“, „Prüfen“, „Rechenweg zeigen“ | |
| Eingabefeld | „Deine Antwort:“ | Enter prüft |
| Element | `.frage` | Aufgabentext |
| Element | `.rueckmeldung` | „Richtig!“, „Noch nicht. …“, „Gib zuerst eine Antwort ein.“ |
| Element | `.rechenweg` | Zeilen, zuletzt `Lösung: {lösung}` |
| Element | `.stand` | `{r} von {g} Aufgaben richtig`, leer vor der ersten Wertung |

## Offene Fragen

- Bleiben Klickziele für ausgeblendete Lampen stehen, wenn der Regler die Zahl verringert? Heute ja. Ein Klick dorthin trifft nichts. Kein Fehler, aber für Tests eine Falle.
