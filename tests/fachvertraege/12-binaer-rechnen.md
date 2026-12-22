# Fachvertrag: Modul 12 Binär rechnen

> **Stand:** nachträglich aus dem Bestand beschrieben, Entwurf zur Prüfung durch die Kursleitung · **geprüft von:** – · **Datum:** 20.12.2026
>
> Grundlage von `tests/schaubilder/12.spec.js` und, für die Rechnung, `tests/einheit/rechnen.spec.js`.

## Zweck

Lernende addieren Binärzahlen schriftlich, erkennen einen Überlauf bei fester Bitbreite, stellen negative Zahlen im Zweierkomplement dar, subtrahieren durch Addieren und erklären, warum Schieben verdoppelt und halbiert. Lernfeld 5, AP1 ●●●.

## Teile und Schaubilder

| Teil | Schaubild | zeigt |
|---|---|---|
| 1 Binär addieren | `12-addition` | schriftliche Addition mit wandernden Überträgen |
| 2 Feste Bitbreite und Überlauf | `12-zahlenring` | 4-Bit-Ring, Überlauf an der Nahtstelle |
| 3 Negative Zahlen: das Zweierkomplement | `12-zweierkomplement` | −x = umdrehen + 1, im Ring mit Vorzeichen |
| 4 Subtrahieren durch Addieren | `12-subtraktion` | A − B = A + (−B) |
| 5 Schieben: mal 2 und durch 2 | `12-schieben` | Links- und Rechtsschieben, hinausfallendes Bit |
| 6 Gesamtbild: ein Rechenwerk für 8 Bit | `12-rechenwerk` | vier Rechnungen, beide Deutungen |
| Trainer | `12-trainer` | fünf Aufgabenarten |

## Verhalten je Schaubild

### `12-addition`

- **Anfangszustand:** A = 91 (0101 1011), B = 46 (0010 1110), Schritt 0 von 9.
- **Ablauf:** Schritt 1 bis 8 rechnet je eine Spalte von 2⁰ bis 2⁷: Summanden, Summe, ggf. binär, „Schreibe …, Übertrag 1 in die nächste Spalte.“ oder „…, kein Übertrag.“ Schritt 9 zeigt das Ergebnis mit Probe im Zehnersystem.
- **Bedienung:** Klick auf eine Lampe in A oder B schaltet das Bit um und beginnt von vorn. „Zufallszahlen“, „Beispiel 91 + 46“.
- **Beispiele:** 91 + 46 = 1000 1001 = 137, sechs Überträge hintereinander. 0000 1111 + 0000 0001: Der Übertrag wandert bis zur Spalte 2⁴, Ergebnis 16.
- **Grenze:** Ist die Summe größer als 255, nennt Schritt 9 die 9. Stelle und den Rest mit 8 Bit, z. B. 219 + 46 = 265, übrig bleibt 9.

### `12-zahlenring`

- **Anfangszustand:** Zeiger auf 13 = 1101.
- **Bedienung:** Regler „Summand:“ (1 bis 15, Start 5), „+ Summand“, „+1“, „−1“, „auf 0“. Klick auf eine Stelle im Ring setzt den Zeiger dorthin. Der Zeiger läuft sichtbar Stelle für Stelle. Während er läuft, heißt es „Zählt weiter …“.
- **Beispiele:** 13 + 5 = 18 = 1 0010₂: Das 5. Bit geht verloren, übrig bleibt 0010 = 2, Überlauf an der Nahtstelle. 3 + 1 = 4 passt in 4 Bit.
- **Rückwärts:** 0 − 1 landet bei 1111 = 15, mit dem Hinweis auf −1 in Teil 3.

### `12-zweierkomplement`

- **Anfangszustand:** x = 5, Schritt 0 von 2. Ring mit Vorzeichen: führende 1 negativ.
- **Ablauf:** Schritt 1 dreht alle Bits um (eine Stelle vor dem Ziel), Schritt 2 addiert 1 und macht die Probe x + (−x) = 0, bei der das 5. Bit wegfällt.
- **Bedienung:** Klick auf eine Stelle im Ring wählt x, „x: +1“ und „x: −1“ wandern im Ring. Jede Änderung beginnt von vorn.
- **Sonderfälle:** −8 hat kein Gegenstück (−(−8) ist wieder −8). Aus 0 wird wieder 0, es gibt nur eine Null. Es geht in beide Richtungen: aus −3 wird 3.

### `12-subtraktion`

- **Anfangszustand:** A = 45, B = 23, Schritt 0 von 4.
- **Ablauf:** 1 Bits von B umdrehen, 2 plus 1 ergibt −B, 3 schriftlich addieren (mit oder ohne 9. Stelle), 4 Ergebnis mit Probe, eine führende 1 wird als negativ erklärt.
- **Bedienung:** Regler „A:“ und „B:“ (0 bis 127). Jede Änderung beginnt von vorn.
- **Beispiele:** 45 − 23 = 22 mit gestrichenem 9. Bit. 23 − 45 = 1110 1010 = −22 ohne 9. Stelle. 45 − 0 = 45.

### `12-schieben`

- **Anfangszustand:** 0000 1101 = 13, Verlauf 13.
- **Bedienung:** „« links schieben (· 2)“, „rechts schieben » (: 2)“, „auf 1“, „Zufallszahl“, Klick auf eine Lampe schaltet das Bit um und beginnt einen neuen Verlauf. Die Bits gleiten sichtbar, der Zustand gilt nach der Bewegung.
- **Beispiele:** 13 · 2 = 26. 13 : 2 = 6 Rest 1. 6 : 2 = 3 ohne Rest. 141 · 2 = 282 passt nicht, übrig bleibt 26: ein Überlauf. Das Schaubild rechnet ohne Vorzeichen. Der Text nennt auch die Regel mit Vorzeichen: Überlauf, wenn sich das höchste Bit ändert (64 · 2 ergibt −128).
- **Verlauf:** zeigt die letzten sieben Werte.

### `12-rechenwerk`

- **Anfangszustand:** A = 200, B = 100, „A + B“.
- **Bedienung:** Auswahl „Rechnung:“, Felder „A:“ und „B:“ für ganze Zahlen von −128 bis 255 (negative Zahlen werden als Zweierkomplement gespeichert, - und − sind erlaubt), Klick auf eine Lampe in A oder B schaltet ein Bit um und leert das Feld.
- **Deutungen:** Jede Rechnung wird ohne Vorzeichen (0 bis 255) und mit Vorzeichen (−128 bis 127) bewertet: „stimmt“, „Überlauf“ oder beim Rechtsschieben negativer Zahlen „falsch“.
- **Beispiele:** 200 + 100: ohne Vorzeichen Überlauf, mit Vorzeichen −56 + 100 = 44 stimmt. 100 + 100: umgekehrt. −5 − 7: 9. Bit, beide Deutungen stimmen. −6 : 2: ohne Vorzeichen 250 : 2 = 125 stimmt, mit Vorzeichen falsch. 200 · 2: ohne Vorzeichen Überlauf, mit Vorzeichen −112 stimmt.
- **Fehlerfälle:** Außerhalb von −128 bis 255 oder keine Zahl: „„…“ geht nicht: Erlaubt sind ganze Zahlen von −128 bis 255.“ Der Wert bleibt beim letzten gültigen Stand.

### Trainer `12-trainer`

- Stufen: `add` Addition 8 Bit, `neg` −x im Zweierkomplement, `lesen` Zweierkomplement lesen, `sub` Subtraktion als Addition, `ueber` Überlauf erkennen (ja/nein, etwa die Hälfte mit Überlauf), `mix`
- Bitmuster mit und ohne Leerzeichen gelten. Beim Lesen gelten - und −.
- Die gezeigte Lösung wird immer als richtig erkannt, und sie stimmt mit einer unabhängigen Rechnung überein (z. B. `Uint8Array`).

## Nicht-Ziele

Kein arithmetisches Schieben im Schaubild (nur im Text und in der Bonusübung). Keine Multiplikation beliebiger Zahlen, keine Gleitkommazahlen, keine Flags außer Übertrag und Überlauf.

## Schnittstelle

| Schaubild | Bedienelemente | Klickziele | Zustand |
|---|---|---|---|
| `12-addition` | Ablaufsteuerung, Knöpfe „Zufallszahlen“, „Beispiel 91 + 46“ | „A 1“ … „A 128“, „B 1“ … „B 128“ | `A = {a}, B = {b}, Schritt {s} von 9. {Erklärung}` |
| `12-zahlenring` | Regler „Summand:“, Knöpfe „+ Summand“, „+1“, „−1“, „auf 0“ | „Muster 0000“ … „Muster 1111“ | `Speicher {4 Bit} = {z}. {Beschreibung}` |
| `12-zweierkomplement` | Ablaufsteuerung, Knöpfe „x: +1“, „x: −1“ | „Muster 0000“ … „Muster 1111“ | `x = {x mit Vorzeichen}, Schritt {s} von 2. {Erklärung}` |
| `12-subtraktion` | Regler „A:“, „B:“, Ablaufsteuerung | – | `A = {a}, B = {b}, Schritt {s} von 4. {Erklärung}` |
| `12-schieben` | Knöpfe „« links schieben (· 2)“, „rechts schieben » (: 2)“, „auf 1“, „Zufallszahl“ | „Bit 1“ … „Bit 128“ | `Speicher {xxxx xxxx} = {z}. Verlauf: {z1, z2, …}. {Erklärung}`, erst nach der Bewegung |
| `12-rechenwerk` | Auswahl „Rechnung:“ (`plus`, `minus`, `mal2`, `durch2`), Felder „A:“, „B:“ | „A 1“ … „A 128“, „B 1“ … „B 128“ | `{Rechnung}: Ergebnis {xxxx xxxx}. Ohne Vorzeichen: {…}, {Urteil}. Mit Vorzeichen: {…}, {Urteil}.` und ggf. ` Hinweis: {Text}` |
| `12-trainer` | wie alle Trainer (Fachvertrag 00) | – | – |

Negative Zahlen stehen im Zustand mit dem Minuszeichen − (U+2212), nicht mit dem Bindestrich.

## Offene Fragen

- Soll ein Klick auf eine Lampe im Rechenwerk das Feld leeren oder den neuen Wert eintragen? Heute leert er es.
