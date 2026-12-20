# Fachvertrag: Modul NN Titel

> **Stand:** Entwurf · **geprüft von:** – · **Datum:** –
>
> Ein Fachvertrag beschreibt, was man von außen sieht und bedienen kann. Er beschreibt nicht, wie es programmiert ist. Er geht an beide Sitzungen: an die Testsitzung und an die Umsetzungssitzung. Die Kursleitung schreibt ihn oder gibt ihn frei, bevor eine Sitzung startet.
>
> Kontrollfrage nach dem Schreiben: Gibt es ein Schaubild, das alles hier erfüllt und trotzdem falsch wäre? Dann fehlt ein Satz.

## Zweck

Ein bis drei Sätze: Was sollen Lernende nach dem Modul können? Lernfeld und AP1-Bezug (● bis ●●●).

## Teile und Schaubilder

Eine Zeile je Teil: Titel des Teils, Name des Schaubilds, das eine Konzept, das es zeigt. Der letzte Teil heißt „Gesamtbild: …“.

| Teil | Schaubild | zeigt |
|---|---|---|
| 1 | `NN-name` | … |

## Verhalten je Schaubild

### `NN-name`

- **Anfangszustand:** Was steht da, bevor jemand etwas tut? Mit konkreten Zahlen.
- **Bedienung:** Was passiert bei jedem Bedienelement? Eine Zeile je Element.
- **Beispiele:** zwei bis vier Fälle „Eingabe → sichtbares Ergebnis“, darunter die Beispiele aus dem Modultext und den Aufträgen unter „Probier aus“.
- **Grenzen und Fehlerfälle:** kleinster und größter Wert, Überlauf, unsinnige Eingaben („abc“, leer, zu groß). Was erscheint dann?
- **Invarianten:** Was gilt immer, z. B. „Bitmuster und Dezimalzahl zeigen denselben Wert“.

### Trainer `NN-trainer` (falls vorhanden)

- Stufen mit Wert und Beschriftung
- Welche Aufgaben je Stufe, in welchem Zahlenbereich
- Welche Schreibweisen als richtig gelten (Leerzeichen, führende Nullen, Tausenderpunkte, − und -)
- Was der Rechenweg zeigt

## Nicht-Ziele

Was das Modul ausdrücklich nicht zeigt oder nicht kann.

## Schnittstelle

Das, worüber Tests das Schaubild bedienen und beobachten. Sie wird **vor** Tests und Umsetzung festgelegt (Skeleton-First) und gehört der Kursleitung. Ändert sich ein Name, ändern sich Tests und Fachvertrag mit.

### `NN-name`

| Art | Name oder Beschriftung | Bedeutung |
|---|---|---|
| Knopf | „…“ | … |
| Regler | „…:“ (min bis max, Start) | … |
| Auswahl | „…:“ mit Werten `a`, `b` | … |
| Eingabefeld | „…:“ | … |
| Klickziel | „…“ | Stelle auf der Leinwand, die `klickziel()` meldet |
| Zustand | `Text mit {platzhaltern}` | was `beschreibe()` nach jedem Bild schreibt |

## Offene Fragen

Was beim Schreiben unklar blieb. Wird vor dem Start der Sitzungen geklärt oder ausdrücklich zum Nicht-Ziel erklärt.
