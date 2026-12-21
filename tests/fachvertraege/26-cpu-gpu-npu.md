# Fachvertrag: Modul 26 CPU, GPU und NPU

> **Stand:** freigegeben · **geprüft von:** frd · **Datum:** 21.12.2026
>
> Grundlage von `tests/schaubilder/26.spec.js` und, für die Rechnung, von `tests/einheit/rechnen.spec.js` (Abschnitt „Modul 26“).

## Zweck

Lernende unterscheiden Aufgaben, die sich aufteilen lassen, von solchen, die nacheinander laufen müssen. Sie erklären, warum eine GPU bei vielen gleichen Rechnungen gewinnt und eine CPU bei Ketten, beschreiben Multiplizieren-und-Addieren als Kern der KI und wählen für eine Praxissituation passend zwischen CPU, GPU und NPU, auch nach Rechenleistung pro Watt. Lernfeld 2, AP1 ●●.

## Entscheidungen der Kursleitung

Alle vom 21.12.2026:

- **Modellwerte** wie im Taktmodell: 4, 128 und 16 Recheneinheiten, 8, 32 und 2 Energieeinheiten je Takt.
- **Energie** steht im Gesamtbild neben der Zeit.
- **Matrix-Multiplikation** mit 2 × 2 und eigener Trainerstufe, als Vertiefung gekennzeichnet.

## Taktmodell

Alle Schaubilder rechnen in **Takten**, die für alle Einheiten gleich lang sind. Eine Aufgabe besteht aus n gleich großen **Teilaufgaben**. Die Zahlen sind erfunden und so gewählt, dass die Größenverhältnisse stimmen. Text und Schaubild sagen das ausdrücklich („Modellwerte“).

| | CPU | GPU | NPU |
|---|---|---|---|
| Recheneinheiten | 4 starke Kerne | 128 einfache Kerne | 16 Multiplizier-Addierer |
| Takte je Teilaufgabe | 1 | 4 | 1 |
| Datentransport vor dem Start | 0 | 8 Takte (eigene Karte mit eigenem Speicher) | 0 (sitzt mit auf dem Prozessorchip) |
| Energieeinheiten je Takt | 8 | 32 | 2 |
| kann | alles | alles | nur Multiplizieren und Addieren |

Gesamtzeit in Takten, ⌈ ⌉ heißt aufgerundet:

| Art der Aufgabe | CPU | GPU | NPU |
|---|---|---|---|
| unabhängig | ⌈n : 4⌉ | 8 + 4 · ⌈n : 128⌉ | ⌈n : 16⌉, nur bei `ki` |
| Kette (jeder Schritt braucht das vorige Ergebnis) | n | 8 + 4 · n | nicht geeignet |

Energie = Gesamtzeit · Energieeinheiten je Takt. Der Datentransport zählt mit. Die Leistung gilt als konstant, auch wenn Kerne nichts zu tun haben.

**Was das Modell zeigen soll:** Die GPU gewinnt bei vielen unabhängigen Teilaufgaben, die CPU bei Ketten und kleinen Aufgaben. Die NPU ist bei großen KI-Aufgaben langsamer als die GPU, aber viel sparsamer.

## Teile und Schaubilder

| Teil | Schaubild | zeigt |
|---|---|---|
| 1 Nacheinander oder gleichzeitig? | `26-parallel` | wann mehr Kerne helfen und wann nicht |
| 2 Eine Anweisung, viele Daten | `26-simd` | SIMD: ein Befehl bearbeitet mehrere Werte |
| 3 Viele Pixel: Arbeit für die GPU | `26-bild` | ab welcher Bildgröße sich die GPU lohnt |
| 4 Multiplizieren und Addieren: der Kern der KI | `26-matrix` | Matrix-Multiplikation als Folge von Multiplizier-Additionen |
| 5 Gesamtbild: Das Wettrennen | `26-wettrennen` | CPU, GPU und NPU bei drei Aufgaben, Zeit und Energie |
| Trainer | `26-trainer` | vier Aufgabenarten |

## Verhalten je Schaubild

### `26-parallel`

- **Aufgabe:** immer 12 Teilaufgaben, jede dauert auf jedem Kern 1 Takt.
- **Anfangszustand:** `unabhaengig`, 4 Kerne, Takt 0 von 3.
- **Bedienung:** Regler „Kerne:“ (1 bis 16), Auswahl „Aufgabe:“. Jede Änderung beginnt von vorn. ▶ rechnet einen Takt weiter.

| Wert | Beschriftung | Takte bei k Kernen |
|---|---|---|
| `unabhaengig` | 12 unabhängige Teilaufgaben | ⌈12 : k⌉ |
| `kette` | Kette aus 12 Schritten | 12 |
| `gemischt` | erst 4 Schritte Kette, dann 8 unabhängige | 4 + ⌈8 : k⌉ |

- **Beispiele:** `unabhaengig`: 1 Kern 12, 5 Kerne 3, 12 und 16 Kerne 1 Takt. `kette`: immer 12. `gemischt`: 1 Kern 12, 4 Kerne 6, 8 und 16 Kerne 5 Takte.
- **Darstellung:** Zeitplan mit einer Zeile je Kern und einer Spalte je Takt. Kerne ohne Arbeit sind als „wartet“ erkennbar.
- **Invarianten:** Am Ende sind genau 12 Teilaufgaben fertig, jede einmal. Mehr Kerne machen es nie langsamer.

### `26-simd`

- **Aufgabe:** acht Pixel um 50 aufhellen, höchstens 255: 10, 60, 110, 160, 200, 210, 230, 250 → 60, 110, 160, 210, 250, 255, 255, 255.
- **Anfangszustand:** 1 Wert je Anweisung, Anweisung 0 von 8.
- **Bedienung:** Auswahl „Werte je Anweisung:“ (1, 2, 4, 8), Änderung beginnt von vorn. ▶ führt eine Anweisung aus.
- **Beispiele:** 2 → 4 Anweisungen, 4 → 2, 8 → 1. Bei 4 sind nach Anweisung 1 die Werte 60, 110, 160, 210 fertig.
- **Invarianten:** Das Ergebnis ist bei jeder Breite gleich, nur die Zahl der Anweisungen ändert sich.

### `26-bild`

- **Aufgabe:** Ein Graustufenbild wird schwarz-weiß: Pixel über 127 werden weiß, die übrigen schwarz. Ein Pixel ist eine Teilaufgabe.
- **Anfangszustand:** 16 Pixel, mit Datentransport: CPU 4 Takte, GPU 12 Takte, die CPU ist schneller.
- **Bedienung:** Regler „Pixel:“ (16 bis 1024, Schritt 16), Auswahl „Datentransport:“ (`mit`, `ohne`). Das Ergebnis erscheint sofort, ohne Ablauf.
- **Beispiele** mit Transport: 48 Pixel: 12 gegen 12, Gleichstand. 64: 16 gegen 12. 128: 32 gegen 12. 144: 36 gegen 16. 1024: 256 gegen 40. Ohne Transport: 16 Pixel 4 gegen 4, 32 Pixel 8 gegen 4, 1024 Pixel 256 gegen 32.
- **Darstellung:** das Bild vorher und nachher, zwei Balken mit Taktzahl. Beim GPU-Balken ist der Transport abgesetzt und beschriftet.

### `26-matrix`

- **Aufgabe:** A = (1 2; 3 4) mal B = (5 6; 7 8) = C = (19 22; 43 50).
- **Anfangszustand:** `einzeln`, Schritt 0 von 8, C ist leer.
- **Bedienung:** Auswahl „Rechenwerke:“, Änderung beginnt von vorn.
  - `einzeln` (1 Rechenwerk): 8 Schritte, C wird zeilenweise gefüllt, zwei Schritte je Feld.
  - `parallel` (4 Rechenwerke): 2 Schritte, alle vier Felder gleichzeitig.
- **Beispiele:** `einzeln` Schritt 1: 0 + 1 · 5 = 5, Schritt 2: 5 + 2 · 7 = 19, Schritt 8: 18 + 4 · 8 = 50. `parallel` nach Schritt 1: 5, 6, 15, 18, nach Schritt 2: 19, 22, 43, 50.
- **Invarianten:** Beide Arten brauchen 8 Multiplizier-Additionen und liefern dasselbe C. Der Text nennt die Regel: (z × m) mal (m × s) braucht z · m · s Multiplizier-Additionen.

### `26-wettrennen`

- **Anfangszustand:** `bild`, 1024 Teilaufgaben, Schritt 0 von 10, Takt 0.
- **Bedienung:** Auswahl „Aufgabe:“ und „Teilaufgaben:“ (16, 64, 256, 1024), jede Änderung beginnt von vorn. „ans Ende“ springt zu Schritt 10.

| Wert | Beschriftung | Art |
|---|---|---|
| `bild` | Bild schwarz-weiß | unabhängig, vergleichen: NPU nicht geeignet |
| `kette` | Kette | Kette: NPU nicht geeignet |
| `ki` | KI-Schicht | unabhängige Multiplizier-Additionen |

- **Ablauf:** 10 Schritte. G ist die Gesamtzeit der langsamsten geeigneten Einheit, Schritt s zeigt den Takt T = ⌈s · G : 10⌉. Fertig zählt nur, was in Takt T abgeschlossen ist. Bei der GPU kommen unabhängige Teilaufgaben in Gruppen von 128 fertig, während des Transports ist es 0.
- **Ergebnis** (Takte / Energieeinheiten):

| Aufgabe | n | CPU | GPU | NPU | am schnellsten | am sparsamsten |
|---|---|---|---|---|---|---|
| `bild` | 16 | 4 / 32 | 12 / 384 | – | CPU | CPU |
| `bild` | 64 | 16 / 128 | 12 / 384 | – | GPU | CPU |
| `bild` | 256 | 64 / 512 | 16 / 512 | – | GPU | CPU und GPU |
| `bild` | 1024 | 256 / 2048 | 40 / 1280 | – | GPU | GPU |
| `kette` | 16 | 16 / 128 | 72 / 2304 | – | CPU | CPU |
| `kette` | 64 | 64 / 512 | 264 / 8448 | – | CPU | CPU |
| `kette` | 256 | 256 / 2048 | 1032 / 33.024 | – | CPU | CPU |
| `kette` | 1024 | 1024 / 8192 | 4104 / 131.328 | – | CPU | CPU |
| `ki` | 16 | 4 / 32 | 12 / 384 | 1 / 2 | NPU | NPU |
| `ki` | 64 | 16 / 128 | 12 / 384 | 4 / 8 | NPU | NPU |
| `ki` | 256 | 64 / 512 | 16 / 512 | 16 / 32 | GPU und NPU | NPU |
| `ki` | 1024 | 256 / 2048 | 40 / 1280 | 64 / 128 | GPU | NPU |

- **Beispiele** im Ablauf: `bild` 1024, Schritt 1: Takt 26 von 256, fertig CPU 104, GPU 512. `ki` 1024, Schritt 1: Takt 26 von 256, fertig CPU 104, GPU 512, NPU 416. `kette` 64, Schritt 1: Takt 27 von 264, fertig CPU 27, GPU 4.
- **Darstellung:** drei Bahnen mit Name, Zahl der Recheneinheiten, Fortschritt als Balken und Zahl. Eine ungeeignete NPU bleibt sichtbar und trägt den Text „nicht geeignet“.
- **Invarianten:** Fortschritt nimmt nie ab. Bei Schritt 10 sind alle geeigneten Einheiten fertig. Bei Gleichstand werden alle Sieger genannt („CPU und GPU“).

### Trainer `26-trainer`

| Stufe | Beschriftung | Aufgabe | Lösung |
|---|---|---|---|
| `takte` | Takte | n (8 bis 1000) unabhängige Teilaufgaben, k (2 bis 128) Kerne, t (1 bis 8) Takte je Teilaufgabe | ⌈n : k⌉ · t |
| `simd` | SIMD | n (8 bis 256) Werte zu 8, 16 oder 32 Bit, Register mit 128, 256 oder 512 Bit | ⌈n : (Registerbreite : Wertbreite)⌉ Anweisungen |
| `matrix` | Matrix | (z × m) mal (m × s), Maße 2 bis 10 | z · m · s Multiplizier-Additionen |
| `watt` | pro Watt | Rechenleistung in TOPS, Leistungsaufnahme in Watt | TOPS : Watt, höchstens eine Nachkommastelle |
| `mix` | Mischung | eine der vier | |

- TOPS (Billionen Rechenoperationen je Sekunde) wird in der Frage erklärt.
- Zahlen gelten mit und ohne Tausenderpunkt, Leerzeichen und führende Nullen. Bei `watt` gelten Komma und Punkt als Dezimalzeichen, „5“ und „5,0“ sind gleich, „TOPS/W“ darf dahinter stehen.
- Der Rechenweg zeigt das Aufrunden ausdrücklich, wenn die Division nicht aufgeht.
- Die gezeigte Lösung wird immer als richtig erkannt.

## Was der Modultext klarstellen muss

- **Kern ist nicht gleich Kern:** Was Hersteller bei GPUs als Kerne zählen, sind einzelne Recheneinheiten, die in Gruppen dieselbe Anweisung ausführen. Die Zahl ist mit CPU-Kernen nicht vergleichbar.
- **Das Modell trennt schärfer als die Wirklichkeit:** Auch CPU-Kerne haben SIMD-Rechenwerke, im Wettrennen lassen wir sie weg. Viele GPUs sitzen mit im Prozessor und teilen sich den Arbeitsspeicher, dann ist der Transport kleiner.
- **NPU:** Sie führt fertig trainierte KI-Modelle sparsam aus. Große Modelle werden meist auf GPUs oder ähnlichen Beschleunigern trainiert. Echte NPUs können etwas mehr als Multiplizieren und Addieren.
- **TOPS-Angaben** sind Spitzenwerte und nur bei gleicher Zahlengenauigkeit (z. B. 8 Bit) vergleichbar.
- **Wofür man was kauft:** Büro, 3D und Videoschnitt, KI-Funktionen auf dem Notebook. Als Text, Tabelle und Praxissituation in Übung 4.

## Nicht-Ziele

Keine echten Produkte und keine Benchmarks. Keine Pipeline, kein Cache und keine Threads (Modul 25). Keine Taktfrequenzen, kein Training neuronaler Netze, keine Aktivierungsfunktionen. Das Amdahlsche Gesetz wird bei `gemischt` höchstens beim Namen genannt, ohne Formel.

## Schnittstelle

„Ablaufsteuerung“ ist die Leiste von `Ablauf`. Zahlen im Zustand haben ab fünf Stellen einen Tausenderpunkt. Nach „1“ steht die Einzahl (Kern, Takt, Anweisung, Wert).

| Schaubild | Bedienelemente | Klickziele | Zustand |
|---|---|---|---|
| `26-parallel` | Ablaufsteuerung, Regler „Kerne:“, Auswahl „Aufgabe:“ (`unabhaengig`, `kette`, `gemischt`) | – | `{Beschriftung}, {k} Kerne: Takt {t} von {g}. {f} von 12 Teilaufgaben fertig.` |
| `26-simd` | Ablaufsteuerung, Auswahl „Werte je Anweisung:“ (`1`, `2`, `4`, `8`) | – | `{b} Werte je Anweisung: Anweisung {s} von {g}. Pixel: {acht Zahlen mit Komma und Leerzeichen getrennt}.` Noch nicht bearbeitete Pixel zeigen den alten Wert. |
| `26-bild` | Regler „Pixel:“, Auswahl „Datentransport:“ (`mit`, `ohne`) | – | `{n} Pixel, {mit\|ohne} Datentransport: CPU {c} Takte, GPU {g} Takte. {Schneller: CPU.\|Schneller: GPU.\|Gleichstand.}` |
| `26-matrix` | Ablaufsteuerung, Auswahl „Rechenwerke:“ (`einzeln`, `parallel`) | – | `{1 Rechenwerk\|4 Rechenwerke}: Schritt {s} von {g}. {Rechnungen} C = ({c11} {c12}; {c21} {c22}).` Rechnungen in der Form `C11: 5 + 2 · 7 = 19.`, bei `parallel` vier hintereinander, bei Schritt 0 keine. Nicht begonnene Felder zeigen „–“. |
| `26-wettrennen` | Ablaufsteuerung, Auswahl „Aufgabe:“ (`bild`, `kette`, `ki`), „Teilaufgaben:“ (`16`, `64`, `256`, `1024`), Knopf „ans Ende“ | – | `{Beschriftung}, {n} Teilaufgaben: Takt {T} von {G}. Fertig: CPU {f}, GPU {f}, NPU {f\|nicht geeignet}.` Bei Schritt 10 zusätzlich `Zeit: CPU {t}, GPU {t}[, NPU {t}] Takte. Energie: CPU {e}, GPU {e}[, NPU {e}] Einheiten. Am schnellsten: {…}. Am sparsamsten: {…}.` |
| `26-trainer` | wie alle Trainer (Fachvertrag 00) | – | – |

## Offene Fragen

Keine.
