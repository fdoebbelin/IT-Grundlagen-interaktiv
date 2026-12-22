# Fachvertrag: Modul 11 Hexadezimal und Oktal

> **Stand:** freigegeben · **geprüft von:** Kursleitung · **Datum:** 22.12.2026
>
> Anlass: Modul ist in PLANUNG.md vorgesehen und in den Issues #22 und #23 gewünscht. Grundlage für die Testsitzung und die Umsetzungssitzung (`tests/TDG.md`).

## Zweck

Lernende lesen und schreiben Hexadezimal- und Oktalzahlen und rechnen sie in das Zweier- und das Zehnersystem um. Sie nutzen dabei, dass eine Hexziffer genau vier Bit und eine Oktalziffer genau drei Bit ersetzt. Sie erkennen Hexzahlen im Alltag: Farbcodes, MAC- und IPv6-Adressen, Speicheradressen. Lernfelder 3 und 5, AP1 ●●.

Vorausgesetzt wird Modul 10 (Stellenwert, Basis, Zweiersystem, Restwertmethode).

## Teile und Schaubilder

| Teil | Schaubild | zeigt |
|---|---|---|
| 1 Vier Bit, eine Ziffer | `11-hexziffer` | die 16 Hexziffern und ihre Vierergruppen (Nibble) |
| 2 Ein Byte, zwei Hexziffern | `11-byte` | Byte in zwei Nibbles teilen, Umrechnen zwischen binär und hexadezimal |
| 3 Vom Zehnersystem und zurück | `11-umwandeln` | Restwertmethode mit Basis 16 und 8 und Rückweg über die Stellenwerte |
| 4 Oktal: drei Bit, eine Ziffer | `11-dateirechte` | Dreiergruppen am Beispiel der Dateirechte unter Linux |
| 5 Gesamtbild: der Farbmischer | `11-farbmischer` | #RRGGBB: drei Byte, sechs Hexziffern, eine Farbe |
| Trainer | `11-trainer` | Umrechnen zwischen den Systemen |

Nur im Text, ohne eigenes Schaubild: MAC-Adresse (sechs Byte, zwölf Hexziffern) und IPv6-Adresse (128 Bit, 32 Hexziffern) in Teil 2, mit Verweis auf die Module 42 und 45.

## Gemeinsame Regeln

- **Schreibweise:** Ziffern A bis F immer groß. Die Basis steht tiefgestellt (2D₁₆, 55₈, 0010 1101₂). Der Text nennt auch `0x2D`, `#F2B705` und `0o750`.
- **Bitmuster** stehen in Vierergruppen, in Teil 4 in Dreiergruppen.
- **Eingaben:** Hexziffern groß oder klein. Leerzeichen am Rand und zwischen Ziffern sind egal. Ein vorangestelltes `0x` ist bei Hexzahlen erlaubt, `0o` bei Oktalzahlen, `#` nur beim Farbcode. Führende Nullen ändern den Wert nicht. Der Farbcode ist strenger, siehe `11-farbmischer`.
- **Fehleingabe:** Das Schaubild behält den letzten gültigen Stand und zeigt einen Hinweis. Ein leeres Feld zeigt keinen Hinweis. Ein Klick auf eine Lampe oder ein anderes Bedienelement löscht den Hinweis.
- **Zahlen im Zehnersystem** bekommen Tausenderpunkte ab fünf Stellen.

## Verhalten je Schaubild

### `11-hexziffer`

- **Anfangszustand:** Vier Lampen zeigen 1011, darunter „8 + 2 + 1 = 11“ und groß die Hexziffer B. Daneben steht die Tabelle aller 16 Ziffern (Hex, binär, dezimal), die Zeile zu B ist hervorgehoben.
- **Bedienung:** Ein Klick auf eine Lampe schaltet das Bit um. „+1“ und „−1“ zählen, „Zufallsziffer“ wählt eine andere Ziffer als die gezeigte. Ein Klick auf eine Tabellenzeile stellt diese Ziffer ein.
- **Beispiele:** 1001 → 9. Danach „+1“ → 1010 = 10 → A. 1111 → F = 15.
- **Grenzen:** F + 1 ergibt 0, 0 − 1 ergibt F.
- **Invariante:** Lampen, Dezimalwert, Hexziffer und hervorgehobene Zeile zeigen denselben Wert.

### `11-byte`

- **Anfangszustand:** 0010 1101 = 2D₁₆ = 45. Die acht Lampen sind in zwei Nibbles geteilt, unter jedem steht seine Hexziffer. Darunter die Rechnung „2 · 16 + 13 · 1 = 45“.
- **Bedienung:** Klick auf eine Lampe schaltet das Bit um. Feld „Hexadezimal:“ stellt das Byte ein. „Zufallszahl“, „Alle aus“, „Alle an“. Jeder Weg zieht die anderen Anzeigen nach.
- **Beispiele:** `3C` → 0011 1100 = 60. `b7` → 1011 0111 = 183. „Alle an“ → FF = 255. Bei 2D die Lampe 128 anklicken → AD = 173: Nur die linke Hexziffer ändert sich.
- **Fehlerfälle:** andere Zeichen, etwa „G1“: „Erlaubt sind die Ziffern 0 bis 9 und A bis F.“ Mehr als FF, etwa „1FF“: „Ein Byte hat höchstens zwei Hexziffern, also höchstens FF.“ `0x2D` und `002D` gelten als 2D.
- **Invariante:** Ein Bit im linken Nibble ändert nie die rechte Hexziffer und umgekehrt.

### `11-umwandeln`

- **Anfangszustand:** Zahl 2026, Zielsystem hexadezimal, Schritt 0.
- **Bedienung:** Feld „Zahl:“ (0 bis 65.535), Auswahl „Zielsystem:“ (16, 8), Ablaufsteuerung. Jede Änderung beginnt den Ablauf von vorn.
- **Ablauf:** ein Schritt je Division bis zum Quotienten 0, dann ein Schritt zum Ablesen der Reste von unten nach oben, dann ein Schritt für die Probe über die Stellenwerte. Reste ab 10 erscheinen als Zahl und als Hexziffer („Rest 10 = A“).
- **Beispiele:**

| Zahl | Ziel | Divisionen | Reste in der Reihenfolge der Rechnung | Ergebnis | Schritte |
|---|---|---|---|---|---|
| 2026 | 16 | 3 | 10 (A), 14 (E), 7 | 7EA₁₆ | 5 |
| 2026 | 8 | 4 | 2, 5, 3, 7 | 3752₈ | 6 |
| 45 | 16 | 2 | 13 (D), 2 | 2D₁₆ | 4 |
| 0 | 16 | 1 | 0 | 0₁₆ | 3 |
| 65535 | 16 | 4 | 15 (F), viermal | FFFF₁₆ | 6 |

- **Probe** für 2026: 7 · 256 + 14 · 16 + 10 · 1 = 2026.
- **Erlaubt:** Tausenderpunkte im Feld „Zahl:“, wie in Modul 10 („65.535“).
- **Fehlerfälle:** keine Zahl oder mehr als 65.535: „Bitte eine ganze Zahl von 0 bis 65.535 eingeben.“ Kommt die Fehleingabe mitten im Ablauf, bleiben Zahl und Schritt stehen.

### `11-dateirechte`

- **Kontext im Text:** Unter Linux hat jede Datei Rechte für Besitzer, Gruppe und alle anderen, je lesen (r, 4), schreiben (w, 2) und ausführen (x, 1). `chmod 750 datei` setzt sie als drei Oktalziffern.
- **Anfangszustand:** 750: Besitzer rwx (111 = 7), Gruppe r-x (101 = 5), andere --- (000 = 0).
- **Bedienung:** Ein Klick auf eines der neun Bits schaltet das Recht um. Feld „Oktal:“ stellt alle neun ein. „nächstes Beispiel“ geht der Reihe nach durch 644, 640, 755, 600, 750 und beginnt danach wieder bei 644.
- **Beispiele:** 644 → 110 100 100 = rw-r--r--. 640 → 110 100 000 = rw-r-----. Bei 750 der Gruppe das Schreibrecht geben → 770.
- **Fehlerfälle:** Ziffern 8 oder 9 oder andere Zeichen: „Eine Oktalziffer geht von 0 bis 7.“ Mehr als drei Ziffern (ohne führende Nullen): „Hier sind es höchstens drei Oktalziffern, eine je Gruppe.“ Trifft beides zu, etwa bei „8888“, hat der Hinweis auf die Ziffern Vorrang. `50` gilt als 050.
- **Invariante:** Jede Oktalziffer hängt nur von ihren drei Bits ab.

### `11-farbmischer`

- **Anfangszustand:** #F2B705, das Gelb der leuchtenden Lampen im Kurs: Rot 242, Grün 183, Blau 5. Eine große Farbfläche zeigt die Mischung. Je Kanal stehen Dezimalwert, zwei Hexziffern und acht Bit untereinander.
- **Bedienung:** Regler „Rot:“, „Grün:“, „Blau:“ (0 bis 255). Feld „Farbcode:“ nimmt sechs Hexziffern mit oder ohne `#`. „Zufallsfarbe“.
- **Beispiele:** `#2F6FD6` → 47, 111, 214. `ff8000` → 255, 128, 0. Alle Regler auf 0 → #000000 (Schwarz), alle auf 255 → #FFFFFF (Weiß). Gleiche Werte in allen drei Kanälen ergeben Grau, etwa #808080.
- **Fehlerfälle:** nicht genau sechs Ziffern: „Ein Farbcode hat genau sechs Hexziffern, zwei je Farbe.“ Andere Zeichen: „Erlaubt sind die Ziffern 0 bis 9 und A bis F.“ Beide zugleich: Der Hinweis auf die Zeichen hat Vorrang. Ein `0x` davor ist hier nicht erlaubt (falsches Zeichen x), und führende Nullen zählen als Ziffern: „00FF8000“ hat acht und ist damit ungültig.
- **Invarianten:** Regler, Farbcode, Bits und Farbfläche zeigen dieselbe Farbe. Ein Regler ändert nur seine beiden Hexziffern. Die Farbe ist immer auch als Zahl lesbar.

### Trainer `11-trainer`

| Stufe | Beschriftung | Aufgabe | Bereich |
|---|---|---|---|
| `bh` | binär → hex | Bitmuster mit 8 Bit in Hexziffern | 16 bis 255 |
| `hb` | hex → binär | zwei Hexziffern als Bitmuster | 16 bis 255 |
| `hd` | hex → dezimal | zwei Hexziffern als Dezimalzahl | 16 bis 255 |
| `dh` | dezimal → hex | Dezimalzahl als Hexzahl | 16 bis 255 |
| `okt` | oktal | binär → oktal oder oktal → binär, je etwa die Hälfte | drei Oktalziffern, 64 bis 511 |
| `mix` | Mischung | eine der fünf | |

- **Mindestens eine Hexziffer von A bis F** kommt in jeder Hex-Aufgabe vor.
- **Als richtig gelten:** Groß- und Kleinschreibung, `0x` bzw. `0o`, Leerzeichen, führende Nullen, bei Bitmustern mit und ohne Vierer- oder Dreiergruppen.
- **Rechenweg:** `bh`, `hb`, `okt`: Gruppen untereinander mit ihrer Ziffer. `hd`: Ziffer · 16 + Ziffer · 1. `dh`: Restwertmethode.
- Die gezeigte Lösung wird immer als richtig erkannt.

## Nicht-Ziele

Kein Rechnen (Addieren, Subtrahieren) mit Hex- oder Oktalzahlen, keine negativen Zahlen (Modul 12), keine Kommazahlen, kein direkter Weg oktal ↔ hexadezimal außer über das Zweiersystem im Text. Keine Transparenz (#RRGGBBAA) und keine anderen Farbmodelle, Farbtiefe und Speicherbedarf gehören zu Modul 15. Keine Sonderrechte (setuid, vierstellige `chmod`-Werte), keine IPv6-Kürzungsregeln (Modul 45).

## Schnittstelle

| Schaubild | Bedienelemente | Klickziele | Zustand |
|---|---|---|---|
| `11-hexziffer` | Knöpfe „+1“, „−1“, „Zufallsziffer“ | „Bit 1“ … „Bit 8“, „Zeile 0“ … „Zeile F“ | `Bitmuster {xxxx} = {z} = Hexziffer {H}.` |
| `11-byte` | Feld „Hexadezimal:“, Knöpfe „Zufallszahl“, „Alle aus“, „Alle an“ | „Bit 1“ … „Bit 128“ | `Bitmuster {xxxx xxxx} = {HH} hexadezimal = {z}.` und ggf. ` Hinweis: {Text}` |
| `11-umwandeln` | Feld „Zahl:“, Auswahl „Zielsystem:“ (`16`, `8`), Ablaufsteuerung | – | `{z} zur Basis {b}, Schritt {s} von {n}.` und je Schritt ` {Dividend} : {b} = {Quotient} Rest {r}.`, beim Ablesen ` Ergebnis: {Ziffern}.`, bei der Probe ` Probe: {Rechnung} = {z}.`, ggf. ` Hinweis: {Text}` |
| `11-dateirechte` | Feld „Oktal:“, Knopf „nächstes Beispiel“ | „Besitzer r“, „Besitzer w“, „Besitzer x“, „Gruppe r“ … „Andere x“ | `Rechte {ooo}: Besitzer {rwx}, Gruppe {r-x}, Andere {---}. Bitmuster {xxx xxx xxx}.` und ggf. ` Hinweis: {Text}` |
| `11-farbmischer` | Regler „Rot:“, „Grün:“, „Blau:“ (0 bis 255), Feld „Farbcode:“, Knopf „Zufallsfarbe“ | – | `Farbe #{RRGGBB}: Rot {r}, Grün {g}, Blau {b}.` und ggf. ` Hinweis: {Text}` |
| `11-trainer` | wie alle Trainer (Fachvertrag 00) | – | – |

Zahlen im Zustand stehen mit Tausenderpunkt ab fünf Stellen. In der Restzeile steht der Rest ab 10 als `{Zahl} = {Hexziffer}`, etwa `Rest 10 = A`. Beispiel: `2026 zur Basis 16, Schritt 1 von 5. 2026 : 16 = 126 Rest 10 = A.` Bei Schritt 0 folgt nichts auf „Schritt 0 von 5.“

## Offene Fragen

Keine. Entschieden bei der Freigabe am 22.12.2026:

- **AP1-Bezug ●●** statt ●●●: Im Text des Prüfungskatalogs (2. Auflage 2024, Texterkennung) kommen „hexadezimal“ und „oktal“ nicht vor. MAC- und IPv6-Adressen brauchen aber Hexziffern.
- **Oktal** bekommt einen eigenen Teil und eine Trainerstufe (gewünscht in #22 und #23, `chmod` steht im Katalog).
- **`11-umwandeln`** behält Basis 8 als zweites Zielsystem.

Ergänzt nach Rückfragen der Testsitzung: Farbcode ohne `0x` und mit genau sechs Ziffern, Vorrang der Hinweise bei den Dateirechten, Tausenderpunkte in `11-umwandeln`, Fehleingabe mitten im Ablauf.
