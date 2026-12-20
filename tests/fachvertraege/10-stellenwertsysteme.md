# Fachvertrag: Modul 10 Stellenwertsysteme

> **Stand:** nachträglich aus dem Bestand beschrieben, Entwurf zur Prüfung durch die Kursleitung · **geprüft von:** – · **Datum:** 20.12.2026
>
> Grundlage von `tests/schaubilder/10.spec.js` und, für die Rechnung, `tests/einheit/rechnen.spec.js`.

## Zweck

Lernende verstehen Stellenwertsysteme mit beliebiger Basis, lesen und schreiben Zahlen im Zweiersystem und rechnen zwischen Zehner- und Zweiersystem um (Restwert- und Subtraktionsmethode). Sie wissen, dass n Bit 2ⁿ Werte darstellen. Lernfelder 3 und 5, AP1 ●●●.

## Teile und Schaubilder

| Teil | Schaubild | zeigt |
|---|---|---|
| 1 Das Zehnersystem | `10-stellenwerttafel` | Ziffer · Stellenwert, Bündeln und Entbündeln |
| 2 Andere Basen | `10-zaehlwerk` | Zählwerk mit Basis 2 bis 10, Übertrag, Überlauf |
| 3 Das Zweiersystem | `10-bitlampen` | acht Bit mit Stellenwerten |
| 4 Vom Zehner- ins Zweiersystem | `10-umwandeln` | beide Methoden Schritt für Schritt |
| 5 Wie viel passt in n Bit? | `10-bitbreite` | 2ⁿ Bitmuster |
| 6 Gesamtbild: der Umrechner | `10-umrechner` | 16 Bit, drei Wege zum selben Wert |
| Trainer | `10-trainer` | Umrechnen und Bitbreite üben |

## Verhalten je Schaubild

### `10-stellenwerttafel`

- **Anfangszustand:** 304, zerlegt als 0 · 1000 + 3 · 100 + 0 · 10 + 4 · 1 = 304.
- **Bedienung:** ▲ über einer Ziffer zählt den Stellenwert dazu, ▼ zieht ihn ab. Das Feld nimmt eine Zahl von 0 bis 9999 an. „Zufallszahl“ wählt eine Zahl und trägt sie ins Feld ein.
- **Beispiele:** sechsmal Einer ▲ ab 304 → 310 (zehn Einer werden ein Zehner). Zehner ▼ bei 304 → 294 (ein Hunderter wird entbündelt).
- **Grenzen:** Was die Tafel über 9999 oder unter 0 bringen würde, wird nicht ausgeführt. Ungültiges im Feld (Buchstaben, mehr als 9999) ändert nichts.
- **Invariante:** Feld, Ziffern und Zerlegung zeigen dieselbe Zahl.

### `10-zaehlwerk`

- **Anfangszustand:** Basis 10, sechs Rollen, Stand 000000.
- **Bedienung:** Auswahl der Basis 10 bis 2 (setzt auf 0 zurück), „+1“, „−1“, „▶▶ zählen“ / „⏸ anhalten“, Regler „Tempo“ (1 bis 5), „auf 0“.
- **Beispiele:** Basis 2, fünfmal +1 → 000101 = 5. Basis 8, achtmal +1 → 000010 = 8. Basis 5, siebenmal +1 → 000012 = 7.
- **Grenzen:** Über den größten Stand hinaus beginnt das Zählwerk bei 0 und meldet 2,5 Sekunden lang „Überlauf: Das Zählwerk beginnt wieder bei 0.“ Rückwärts unter 0 springt es auf den größten Stand, ohne Überlaufmeldung.

### `10-bitlampen`

- **Anfangszustand:** 0010 1101 = 45.
- **Bedienung:** Klick auf eine Lampe schaltet das Bit um. „+1“, „−1“, „Alle aus“, „Alle an“.
- **Grenzen:** 255 + 1 ergibt 0, 0 − 1 ergibt 255.

### `10-umwandeln`

- **Anfangszustand:** Zahl 45, Restwertmethode, Schritt 0.
- **Restwertmethode:** ein Schritt je Division durch 2 bis zum Quotienten 0, dann ein Schritt zum Ablesen („Reste von unten nach oben gelesen: …₂. Mit 8 Bit: …₂“). Für 45: sechs Divisionen, insgesamt 7 Schritte.
- **Subtraktionsmethode:** acht Schritte für die Stellenwerte 128 bis 1 („passt“ oder „ist größer als“), dann einer zum Ablesen. Insgesamt 9 Schritte.
- **Bedienung:** Regler „Zahl:“ (0 bis 255), Auswahl „Methode:“, Ablaufsteuerung. Jede Änderung beginnt den Ablauf von vorn.
- **Grenzen:** 0 und 255 lassen sich mit beiden Methoden umwandeln.

### `10-bitbreite`

- **Anfangszustand:** 3 Bit, 8 Bitmuster, Zahlen 0 bis 7. Bis 5 Bit werden alle Muster gezeigt.
- **Bedienung:** Regler „Anzahl Bit n:“ (1 bis 32), Knöpfe „−“ und „+“ bleiben in diesem Bereich.
- **Beispiele:** 8 Bit → 256, 16 Bit → 65.536, 32 Bit → 4.294.967.296 Bitmuster, mit Tausenderpunkten.

### `10-umrechner`

- **Anfangszustand:** 2026 = 0000 0111 1110 1010, Feld „Binär:“ ohne führende Nullen.
- **Bedienung:** 16 Lampen anklicken, Dezimalzahl oder Bitmuster eintippen, „Zufallszahl“, „Alle aus“. Jeder Weg zieht die beiden anderen nach.
- **Fehlerfälle:** Dezimal über 65.535 oder keine Zahl: „Bitte eine ganze Zahl von 0 bis 65.535 eingeben.“ Bitmuster mit anderen Ziffern: „Ein Bitmuster besteht nur aus 0 und 1.“ Mehr als 16 Bit: „Höchstens 16 Bit.“ Der Wert bleibt dann beim letzten gültigen Stand. Ein Klick auf eine Lampe löscht den Hinweis.
- **Erlaubt:** Tausenderpunkte im Dezimalfeld, Leerzeichen im Bitmuster.

### Trainer `10-trainer`

- Stufen: `b4` binär → dezimal mit 4 Bit, `b8` mit 8 Bit, `d` dezimal → binär bis 255, `n` Wie viele Bit braucht man?, `mix` gemischt
- Binär → dezimal: oberstes Bit immer gesetzt. Dezimal → binär: Muster mit und ohne führende Nullen gelten. Bitbreite: „7“ und „7 Bit“ gelten.
- Die gezeigte Lösung wird immer als richtig erkannt.

## Nicht-Ziele

Keine Hexadezimal- und Oktalzahlen (Modul 11), kein Rechnen im Zweiersystem (Modul 12), keine Kommazahlen.

## Schnittstelle

| Schaubild | Bedienelemente | Klickziele | Zustand |
|---|---|---|---|
| `10-stellenwerttafel` | Feld „Zahl (0 bis 9999):“, Knopf „Zufallszahl“ | „Tausender ▲“, „Tausender ▼“, … „Einer ▼“ | `Zahl {z}: {d} · 1000 + {h} · 100 + {z} · 10 + {e} · 1 = {z}` |
| `10-zaehlwerk` | Auswahl „Basis:“ (Werte `10` … `2`), Knöpfe „+1“, „−1“, „▶▶ zählen“ / „⏸ anhalten“, „auf 0“, Regler „Tempo“ | – | `Basis {b}, Zählerstand {sechs Ziffern}, im Zehnersystem {z}.` und ggf. ` Überlauf: Das Zählwerk beginnt wieder bei 0.` |
| `10-bitlampen` | Knöpfe „+1“, „−1“, „Alle aus“, „Alle an“ | „Bit 1“ … „Bit 128“ | `Bitmuster {xxxx xxxx} = {z}` |
| `10-umwandeln` | Regler „Zahl:“, Auswahl „Methode:“ (`rest`, `sub`), Ablaufsteuerung | – | `{Restwertmethode \| Subtraktionsmethode} für {z}, Schritt {s} von {n}. {Erklärung}` |
| `10-bitbreite` | Regler „Anzahl Bit n:“, Knöpfe „−“, „+“ | – | `{n} Bit: {2ⁿ} Bitmuster, Zahlen 0 bis {2ⁿ − 1}.` (Tausenderpunkte) |
| `10-umrechner` | Felder „Dezimal:“, „Binär:“, Knöpfe „Zufallszahl“, „Alle aus“ | „Bit 1“ … „Bit 32768“ | `Bitmuster {16 Bit in Vierergruppen} = {z}.` und ggf. ` Hinweis: {Text}` |
| `10-trainer` | wie alle Trainer (Fachvertrag 00) | – | – |

## Offene Fragen

- Soll „−1“ im Zählwerk unter 0 auch einen Überlauf melden? Heute nicht.
