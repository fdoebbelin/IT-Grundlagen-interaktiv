# Fachvertrag: Modul 24 Die CPU bei der Arbeit

> **Stand:** freigegeben (Pilotphase: Vertrag, Tests und Modul aus einer Sitzung) · **geprüft von:** frd · **Datum:** 21.12.2026
>
> Grundlage von `tests/schaubilder/24.spec.js` und, für die Rechnung, `tests/einheit/rechnen.spec.js` (Abschnitt „Modul 24“).

## Zweck

Lernende benennen die Register eines Prozessors, lesen einen Maschinenbefehl aus Befehlscode und Adresse, beschreiben den Befehlszyklus Holen, Dekodieren, Ausführen und verfolgen ein kleines Programm mit Sprüngen Schritt für Schritt. Lernfeld 2, AP1 ●●.

## Entscheidungen der Kursleitung

- **Befehle** (21.12.2026): LADE, ADDIERE, SUBTRAHIERE, SPEICHERE und HALT aus Modul 23, dazu SPRINGE, SPRINGE WENN NULL, SPRINGE WENN ÜBERTRAG. Die Programme aus Modul 23 laufen unverändert.
- **Übertrag beim Subtrahieren** (21.12.2026): 1 heißt a ≥ b, wie bei ARM. Der Modultext beschreibt, dass x86 es umgekehrt meldet (1 heißt a < b).
- **Name** des Mini-Rechners (21.12.2026): Kleiner Klaus.

## Der Kleine Klaus

- 16 Speicherzellen (Adressen 0 bis 15) zu je 8 Bit. Zellen ohne Inhalt enthalten 0.
- Register: Befehlszähler (4 Bit), Befehlsregister (8 Bit), Akkumulator (8 Bit), Flags Null und Übertrag (je 1 Bit). Am Anfang stehen alle auf 0, das Befehlsregister ist leer.
- Ein Befehl ist ein Byte: links 4 Bit Befehlscode, rechts 4 Bit Adresse.

| Code | Befehl | Wirkung |
|---|---|---|
| 0000 | HALT | Ende, Adressteil ohne Bedeutung |
| 0001 | LADE n | Akkumulator = Zelle n |
| 0010 | SPEICHERE n | Zelle n = Akkumulator |
| 0011 | ADDIERE n | Akkumulator = Akkumulator + Zelle n, setzt die Flags |
| 0100 | SUBTRAHIERE n | Akkumulator = Akkumulator − Zelle n, setzt die Flags |
| 0101 | SPRINGE n | Befehlszähler = n |
| 0110 | SPRINGE WENN NULL n | Befehlszähler = n, wenn Null = 1 |
| 0111 | SPRINGE WENN ÜBERTRAG n | Befehlszähler = n, wenn Übertrag = 1 |
| 1000 bis 1111 | nicht belegt | der Rechner hält an |

- **Flags:** Nur ADDIERE und SUBTRAHIERE ändern sie. Null = 1, wenn das 8-Bit-Ergebnis 0 ist. Übertrag = 1, wenn beim Addieren ein Übertrag in die 9. Stelle entsteht. Beim Subtrahieren gilt wie in Modul 12: Übertrag = 1 heißt a ≥ b.
- **Zyklus:** Holen (Befehl aus der Zelle des Befehlszählers ins Befehlsregister, Befehlszähler + 1), Dekodieren, Ausführen. Auch HALT durchläuft alle drei Phasen.

| Programm | Ergebnis (Zahlen 0 bis 255) |
|---|---|
| `addieren` „c = a + b“ | (a + b) mod 256 |
| `subtrahieren` „c = a − b“ | (a − b) mod 256 |
| `groesser` „c = die größere Zahl“ | max(a, b) |
| `deckel` „c = a + b, höchstens 255“ | min(a + b, 255) |
| `malnehmen` „p = a · b“ | (a · b) mod 256, auch für b = 0 |
| `herunterzaehlen` „von n bis 0 zählen“ | Akkumulator 0 nach n Runden (n = 0: nach 256 Runden) |

## Teile und Schaubilder

| Teil | Schaubild | zeigt |
|---|---|---|
| 1 Register: Merkzettel im Prozessor | `24-register` | was in welchem Register steht, Befehl für Befehl |
| 2 Befehle sind Bitmuster | `24-befehle` | Befehlscode und Adresse in einem Byte |
| 3 Der Befehlszyklus | `24-zyklus` | Holen, Dekodieren, Ausführen |
| 4 Sprünge und Flags | `24-spruenge` | eine Schleife, die mit dem Null-Flag endet |
| 5 Gesamtbild: Der Kleine Klaus | `24-klaus` | fünf Programme mit eigenen Zahlen |
| Trainer | `24-trainer` | vier Aufgabenarten |

## Erklärungstexte

Sie sind in `24-zyklus` und `24-klaus` gleich. In `24-register` und `24-spruenge` steht statt „Ausführen:“ der Befehl, etwa „LADE 8:“.

- **Holen:** „Holen: Der Befehlszähler steht auf {n}. Das Muster {8 Bit} aus Zelle {n} kommt ins Befehlsregister. Der Befehlszähler rückt auf {n+1} vor.“
- **Dekodieren:** „Dekodieren: {Code} heißt {Befehl}, {4 Bit} ist Adresse {n}. Also: {Befehl n}.“ Bei HALT: „Dekodieren: 0000 heißt HALT. Der Adressteil zählt hier nicht.“
- **Ausführen:**
  - LADE: „Der Wert {w} aus Zelle {n} ({Name}) kommt in den Akkumulator.“
  - SPEICHERE: „Der Akkumulator ({w}) wird in Zelle {n} ({Name}) geschrieben.“
  - ADDIERE, SUBTRAHIERE: „{x} + {y} = {z}. Null: {0|1}, Übertrag: {0|1}.“ Passt das Ergebnis nicht: „200 + 100 = 300, in 8 Bit bleiben 44. …“ oder „5 − 7 = −2, in 8 Bit wird daraus 254. …“
  - SPRINGE: „Der Befehlszähler wird auf {n} gesetzt.“
  - bedingt: „{Null|Übertrag} ist 1, also Sprung: Der Befehlszähler wird auf {n} gesetzt.“ oder „{Null|Übertrag} ist 0, also kein Sprung: Weiter mit Zelle {m}.“
  - HALT: „Das Programm ist zu Ende.“

## Verhalten je Schaubild

### `24-register`

- **Anfangszustand:** Programm „c = a + b“ mit a = 7, b = 5, Befehl 0 von 4, kein Register angeklickt.
- **Bedienung:** ▶ führt einen ganzen Befehl aus. Klick auf ein Register erklärt es, die Erklärung bleibt beim Weitergehen stehen.
- **Beispiele:** nach Befehl 1: Befehlszähler 1, Befehlsregister LADE 8, Akkumulator 7. Nach Befehl 2: Akkumulator 12. Nach Befehl 3: Zelle 10 enthält 12, der Akkumulator behält 12.

### `24-befehle`

- **Anfangszustand:** Muster 0001 1000 = LADE 8, als Zahl gelesen 24.
- **Bedienung:** Jede Lampe schaltet um. „Befehl:“ setzt den Befehlscode, „Adresse:“ (0 bis 15) den Adressteil. Lampen, Auswahl und Regler passen immer zusammen.
- **Beispiele:** 0011 1001 = ADDIERE 9 = 57. 0000 0000 = HALT = 0. 1000 0000: kein Befehl, Zahl 128.

### `24-zyklus`

- **Anfangszustand:** „c = a + b“, Schritt 0 von 12.
- **Ablauf:** je Schritt eine Phase, die aktuelle ist als Text und Farbe hervorgehoben.

### `24-spruenge`

- **Anfangszustand:** Herunterzählen ab 3, Befehl 0 von 10.
- **Bedienung:** Regler „Start n:“ (0 bis 6) beginnt von vorn, „ans Ende“ springt zum letzten Befehl.
- **Beispiele:** n Runden brauchen 3n + 1 Befehle: n = 3 → 10, n = 1 → 4. n = 0: Die erste Runde macht aus 0 die 255, das Programm braucht 256 Runden und 769 Befehle.
- **Darstellung:** Protokoll der letzten Runden mit Rechnung und Null-Flag.

### `24-klaus`

- **Anfangszustand:** „c = a + b“ mit a = 7, b = 5, Phase für Phase, Speicher als Befehle, Schritt 0 von 12.
- **Bedienung:** Auswahl „Programm:“, Regler „a:“ und „b:“ (0 bis 255), Auswahl „Schritte:“ (`phasen`, `befehle`): jeweils zurück auf Schritt 0. Auswahl „Speicher:“ (`text`, `bits`) ändert nur die Darstellung. „ans Ende“ springt zum letzten Schritt.
- **Beispiele:** `addieren` 200 + 100 → 44 mit Übertrag, `deckel` 200 + 100 → 255, `groesser` 5 und 7 → 7, `malnehmen` 7 · 5 → 35, 20 · 13 → 4.
- **Invarianten:** Das Ergebnis am Ende stimmt für alle a und b mit der Tabelle oben überein.

### Trainer `24-trainer`

- Stufen: `muster` (Befehl → 8 Bit, der Befehlscode steht in der Frage), `akku` (drei Befehle ohne Sprung → Akkumulator), `zaehler` (Befehlszähler nach einem Sprungbefehl), `schleife` (Zahl der Durchläufe), `mix`
- Muster gelten mit und ohne Leerzeichen und führende Nullen. Zahlen gelten mit führenden Nullen.

## Nicht-Ziele

Keine echten Befehlssätze (x86, ARM), keine Editierfläche für eigene Programme, keine Unterprogramme, kein Stapel, keine Interrupts, keine Ein- und Ausgabe. Kein Überlauf-Flag für Zahlen mit Vorzeichen, nur ein Hinweis im Text. Keine Pipeline und keine Taktzahlen (Modul 25).

## Schnittstelle

| Schaubild | Bedienelemente | Klickziele | Zustand |
|---|---|---|---|
| `24-register` | Ablaufsteuerung | „Befehlszähler“, „Befehlsregister“, „Akkumulator“, „Flags“ | `Programm c = a + b, Befehl {s} von 4. Befehlszähler {n}, Befehlsregister {Befehl|leer}, Akkumulator {n}, Null {0|1}, Übertrag {0|1}. {Erklärung} {Erklärung des Registers}` |
| `24-befehle` | Auswahl „Befehl:“ (`HALT`, `LADE`, …), Regler „Adresse:“ | „Bit 128“ … „Bit 1“ | `Muster {8 Bit}. Befehlscode {4 Bit}: {Befehl|nicht belegt}. Adresse {4 Bit}: {n}. Als Befehl: {Befehl n|keiner}. Als Zahl: {z}.` |
| `24-zyklus` | Ablaufsteuerung | – | `Programm c = a + b, Schritt {s} von 12. {Erklärung}` |
| `24-spruenge` | Ablaufsteuerung, Regler „Start n:“, Knopf „ans Ende“ | – | `Herunterzählen ab {n}, Befehl {s} von {g}, Runden {r}. {Erklärung}` |
| `24-klaus` | Ablaufsteuerung, Auswahl „Programm:“, „Schritte:“, „Speicher:“, Regler „a:“, „b:“, Knopf „ans Ende“ | – | `{Titel}, a = {a}, b = {b}: {Schritt|Befehl} {s} von {g}. {Erklärung}`, am Ende zusätzlich `Ergebnis: {Name} = {Wert}.` |
| `24-trainer` | wie alle Trainer (Fachvertrag 00) | – | – |
