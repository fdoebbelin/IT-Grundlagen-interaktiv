# Fachvertrag: Modul 23 Die Von-Neumann-Architektur

> **Stand:** Entwurf zur Prüfung durch die Kursleitung (Pilotphase: Vertrag, Tests und Modul aus einer Sitzung) · **geprüft von:** – · **Datum:** 20.12.2026
>
> Grundlage von `tests/schaubilder/23.spec.js` und, für die Rechnung, `tests/einheit/rechnen.spec.js` (Abschnitt „Modul 23“).

## Zweck

Lernende nennen die Bausteine der Von-Neumann-Architektur und ordnen Geräte und Aufgaben zu, beschreiben Adress-, Daten- und Steuerbus mit ihrer Richtung, berechnen Adressraum und Speichergröße aus der Breite des Adressbusses, erklären das gespeicherte Programm und vergleichen Von Neumann mit Harvard (Flaschenhals). Lernfeld 2, AP1 ●●●.

## Teile und Schaubilder

| Teil | Schaubild | zeigt |
|---|---|---|
| 1 Die Bausteine eines Rechners | `23-bausteine` | vier Werke und das Bussystem, Karten zuordnen |
| 2 Busse verbinden die Bausteine | `23-busse` | ein Lese- oder Schreibzugriff über Adress-, Daten- und Steuerbus |
| 3 Busbreite und Adressraum | `23-busbreite` | 2ⁿ Adressen, Speichergröße, Bytes je Zugriff |
| 4 Ein Speicher für Befehle und Daten | `23-programm` | ein Programm läuft Zugriff für Zugriff über einen Bus |
| 5 Gesamtbild: Von Neumann und Harvard | `23-rechner` | dasselbe Programm in beiden Architekturen, Takte im Vergleich |
| Trainer | `23-trainer` | vier Aufgabenarten zu Bussen und Speicher |

## Gemeinsames Modell der Programme

Befehle stehen ab Zelle 0, Daten ab Zelle 8. Jeder Befehl außer HALT greift genau einmal auf Daten zu. Jeder Speicherzugriff dauert einen Takt, Rechnen kostet keine Zeit.

| Programm | Befehle (Zelle 0, 1, …) | Daten | Ergebnis |
|---|---|---|---|
| `addieren` „c = a + b“ | LADE 8, ADDIERE 9, SPEICHERE 10, HALT | a = 7 (8), b = 5 (9), c = 0 (10) | c = 12 |
| `subtrahieren` „c = a − b“ | LADE 8, SUBTRAHIERE 9, SPEICHERE 10, HALT | wie oben | c = 2 |
| `dreisumme` „d = a + b + c“ | LADE 8, ADDIERE 9, ADDIERE 10, SPEICHERE 11, HALT | a = 7, b = 5, c = 4 (10), d = 0 (11) | d = 16 |

- **Von Neumann:** ein Zugriff je Takt, für jeden Befehl erst Holen, dann sein Datenzugriff. `addieren` 7 Takte, `dreisumme` 9 Takte.
- **Harvard:** Takt 1 holt Befehl 0. Danach enthält jeder Takt den Datenzugriff von Befehl i und das Holen von Befehl i + 1. `addieren` 4 Takte, `dreisumme` 5 Takte.

## Verhalten je Schaubild

### `23-bausteine`

- **Anfangszustand:** Karte 1 von 10, „Tastatur“, noch nichts angeklickt.
- **Karten** in fester Reihenfolge mit Ziel: Tastatur → Ein-/Ausgabewerk, addiert zwei Zahlen → Rechenwerk, Arbeitsspeicher (RAM) → Speicherwerk, holt den nächsten Befehl aus dem Speicher → Steuerwerk, SSD → Ein-/Ausgabewerk, vergleicht, ob eine Zahl größer als 0 ist → Rechenwerk, Leitungen für Adressen, Daten und Steuersignale → Bussystem, Bildschirm → Ein-/Ausgabewerk, entschlüsselt einen Befehl und gibt Steuersignale → Steuerwerk, hält das Programm, das gerade läuft → Speicherwerk.
- **Bedienung:** Klick auf einen Baustein bewertet die Karte: „Richtig: „{Karte}“ gehört zum {Baustein}. {Erklärung}“ oder „Nicht ganz: „{Karte}“ gehört nicht zum {Baustein}. {Erklärung} Versuch es noch einmal.“ Die Erklärung beschreibt den angeklickten Baustein, bei der SSD steht stattdessen immer der Hinweis, dass das Speicherwerk nur der Arbeitsspeicher ist. „Nächste Karte“ geht weiter (nach Karte 10 wieder Karte 1) und löscht die Bewertung, „Von vorn“ springt zu Karte 1.
- **Invarianten:** Steuerwerk und Rechenwerk stehen im Rahmen „Prozessor (CPU)“. Richtig und falsch stehen als Text und als ✓/✗, nicht nur als Farbe.

### `23-busse`

- **Anfangszustand:** Lesen, Adresse 5, Schritt 0 von 4. Speicherzellen 0 bis 7 mit 12, 7, 0, 99, 3, 42, 18, 64.
- **Ablauf Lesen:** 1 Adresse auf den Adressbus („Adresse 5 = 101₂“, „nur vom Prozessor weg“), 2 Steuerbus „Lesen“, 3 Speicher legt den Wert auf den Datenbus, 4 Prozessor übernimmt den Wert.
- **Ablauf Schreiben:** 1 Adresse, 2 Wert 77 auf den Datenbus („Datenbus führt in beide Richtungen“), 3 Steuerbus „Schreiben“, 4 Speicher legt 77 ab, der alte Wert ist überschrieben. Danach zeigt die Zelle 77.
- **Bedienung:** Auswahl „Vorgang:“, Regler „Adresse:“ (0 bis 7), Klick auf eine Zelle stellt die Adresse ein. Jede Änderung beginnt von vorn.
- **Invarianten:** Die Adresse steht dezimal und dreistellig binär da. Adressbus grün, Datenbus blau, Steuerbus orange, jeweils mit Namen.

### `23-busbreite`

- **Anfangszustand:** Adressbus 4 Bit, Datenbus 8 Bit: 16 Adressen, Speicher bis 16 Byte, 1 Byte je Zugriff, eine 64-Bit-Zahl braucht 8 Zugriffe.
- **Bedienung:** Regler „Adressbus:“ (1 bis 32 Bit), Auswahl „Datenbus:“ (8, 16, 32, 64 Bit).
- **Beispiele:** 16 Bit → 65.536 Adressen, 64 KiB. 17 Bit → 131.072 Adressen, 128 KiB. 20 Bit → 1 MiB. 32 Bit → 4.294.967.296 Adressen, 4 GiB. Datenbus 16 Bit → 2 Byte je Zugriff, 4 Zugriffe. 64 Bit → 8 Byte, 1 Zugriff (Einzahl).
- **Darstellung:** Bis 64 Zellen werden sie einzeln gezeichnet, darüber steht nur die Zahl.
- **Invarianten:** Größen mit Binärpräfix (Byte, KiB, MiB, GiB), Tausenderpunkt ab fünf Stellen.

### `23-programm`

- **Anfangszustand:** Programm „c = a + b“, Schritt 0 von 7.
- **Ablauf:** je Schritt ein Buszugriff in der Von-Neumann-Reihenfolge. Befehl holen: „Zugriff {s}: Das Steuerwerk holt den Befehl aus Zelle {n}: {Befehl}. {Bedeutung}“. Lesen: „Zugriff {s}: Das Rechenwerk liest Daten aus Zelle {n}: {Name} = {Wert}. Im Rechenwerk steht jetzt {Wert}.“ Schreiben: „Zugriff {s}: Das Ergebnis {Wert} kommt über den Bus in Zelle {n} ({Name}).“ Der letzte Schritt endet mit „Fertig: 7 Buszugriffe, 4 davon für Befehle.“
- **Bedienung:** Auswahl „Programm:“ (`addieren`, `subtrahieren`), Änderung beginnt von vorn.
- **Beispiele:** `addieren` Schritt 2: a = 7 gelesen, Rechenwerk 7. Schritt 6 schreibt 12 nach Zelle 10. `subtrahieren` unterscheidet sich nur in Zelle 1 (SUBTRAHIERE 9), Ergebnis 2.
- **Invarianten:** Befehle orange, Daten blau, beides auch beschriftet („Befehle“, „Daten“, „Befehl“, „Daten lesen“, „Daten schreiben“).

### `23-rechner`

- **Anfangszustand:** Von Neumann, „c = a + b“, Takt 0 von 7.
- **Ablauf:** je Schritt ein Takt nach dem Modell oben. Von Neumann sagt bei einem Datenzugriff zusätzlich: „Der Bus ist belegt, der nächste Befehl muss warten.“ Harvard nennt beide Zugriffe eines Takts: „{Datenzugriff}. Gleichzeitig: {Befehl holen}.“ Der letzte Takt endet mit „Fertig nach {n} Takten: {Ergebnis}.“
- **Bedienung:** Auswahl „Architektur:“ (`neumann`, `harvard`), Auswahl „Programm:“ (`addieren`, `dreisumme`). Jede Änderung beginnt von vorn.
- **Darstellung:** Von Neumann: ein Speicher, ein Bus. Harvard: Befehlsspeicher und Datenspeicher mit Befehlsbus und Datenbus. Darunter für beide Architekturen die Zahl der Takte als Kästchen, die gewählte füllt sich mit dem Ablauf.
- **Beispiele:** Von Neumann `addieren` Takt 2: „Daten aus Zelle 8 lesen (a = 7). Der Bus ist belegt, der nächste Befehl muss warten.“ Harvard `addieren` Takt 2: „Daten aus Zelle 8 lesen (a = 7). Gleichzeitig: Befehl aus Zelle 1 holen (ADDIERE 9).“ `dreisumme`: 9 gegen 5 Takte, d = 16.

### Trainer `23-trainer`

- Stufen: `adressen` (Adressbus 8 bis 24 Bit → Zahl der Adressen), `speicher` (10 bis 32 Bit → Speichergröße mit Einheit), `leitungen` (Speichergröße 1 KiB bis 16 GiB → Zahl der Adressleitungen), `zugriffe` (Datenbus 8, 16, 32 oder 64 Bit und 8 Byte bis 1 KiB → Zahl der Zugriffe), `mix`
- Zahlen gelten mit und ohne Tausenderpunkt oder Leerzeichen. Größen gelten in jeder passenden Einheit (Byte oder B, KiB, MiB, GiB), mit oder ohne Leerzeichen, groß oder klein. Dezimale Einheiten (KB, MB) gelten nicht. Bei `leitungen` darf „Bit“ oder „Leitungen“ dahinter stehen.
- Die gezeigte Lösung wird immer als richtig erkannt und stimmt mit einer unabhängigen Rechnung überein.

## Entscheidungen der Kursleitung

- **Taktmodell bleibt vereinfacht** (20.12.2026): ein Takt je Speicherzugriff, Rechnen kostet keine Zeit. Es zeigt den Kern des Flaschenhalses. Befehlszyklus und Pipeline folgen in Modul 24 und 25.

## Nicht-Ziele

Keine echte Befehlskodierung, kein Befehlszähler und kein Befehlszyklus (Modul 24). Keine Caches und Pipelines (Modul 25). Keine Ein- und Ausgabe in den Programmen. Harvard nur im vereinfachten Taktmodell, keine Wartezyklen des Speichers.

## Schnittstelle

| Schaubild | Bedienelemente | Klickziele | Zustand |
|---|---|---|---|
| `23-bausteine` | Knöpfe „Nächste Karte“, „Von vorn“ | „Steuerwerk“, „Rechenwerk“, „Speicherwerk“, „Ein-/Ausgabewerk“, „Bussystem“ | `Karte {i} von 10: {Karte}. {Rückmeldung}`, vor dem ersten Klick „Klicke den Baustein an, zu dem sie gehört.“ |
| `23-busse` | Ablaufsteuerung, Auswahl „Vorgang:“ (`lesen`, `schreiben`), Regler „Adresse:“ | „Zelle 0“ … „Zelle 7“ | `{Lesen|Schreiben}, Adresse {a}, Schritt {s} von 4. {Erklärung}` |
| `23-busbreite` | Regler „Adressbus:“, Auswahl „Datenbus:“ (`8`, `16`, `32`, `64`) | – | `Adressbus {n} Bit: {Adressen} Adressen, Speicher bis {Größe}. Datenbus {d} Bit: {b} Byte je Zugriff, eine 64-Bit-Zahl braucht {k} Zugriff|Zugriffe.` |
| `23-programm` | Ablaufsteuerung, Auswahl „Programm:“ | – | `Programm {Titel}, Schritt {s} von {n}. {Erklärung}` |
| `23-rechner` | Ablaufsteuerung, Auswahl „Architektur:“, „Programm:“ | – | `{Von Neumann|Harvard}, {Titel}: Takt {s} von {n}. {Erklärung}` |
| `23-trainer` | wie alle Trainer (Fachvertrag 00) | – | – |

## Offene Fragen

- Soll Modul 24 die Befehle LADE, ADDIERE, SUBTRAHIERE, SPEICHERE und HALT übernehmen? Dann passen beide Module zusammen.
