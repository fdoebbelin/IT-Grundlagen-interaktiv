# Fachvertrag: Modul 44 Subnetze berechnen

> **Stand:** freigegeben · **geprüft von:** frd · **Datum:** 21.12.2026
>
> Grundlage von `tests/schaubilder/44.spec.js` und, für die Rechnung, von `tests/einheit/rechnen.spec.js` (Abschnitt „Modul 44“). Referenz für alle Adressrechnungen ist Pythons Modul `ipaddress`.

## Zweck

Lernende teilen ein IPv4-Netz in Subnetze auf. Sie bestimmen aus der geforderten Zahl von Subnetzen oder Hosts die neue Präfixlänge, finden mit der Schrittweite alle Netzadressen, stellen die Netzbereiche in einer Tabelle zusammen und planen unterschiedlich große Subnetze (VLSM) ohne Überschneidung. Lernfeld 3, AP1 ●●●. Setzt Modul 43 voraus.

## Entscheidungen der Kursleitung

Alle vom 21.12.2026:

- **Umfang:** sechs Teile, „Wie viele Bits brauche ich?“ ist ein eigener Teil.
- **Bedarf an Hosts:** Die genannte Zahl enthält den Router schon.
- **VLSM im Trainer:** eigene Stufe mit drei Bereichen, auch in der „Mischung“ enthalten.

## Teile und Schaubilder

| Teil | Schaubild | zeigt |
|---|---|---|
| 1 Bits borgen | `44-borgen` | b Hostbits werden zu Netzbits, daraus entstehen 2ᵇ Subnetze |
| 2 Wie viele Bits brauche ich? | `44-bedarf` | Subnetze und Hosts teilen sich dieselben Hostbits |
| 3 Die Schrittweite | `44-schrittweite` | Subnetze beginnen bei Vielfachen von 256 − Maskenoktett |
| 4 Alle Netzbereiche in einer Tabelle | `44-tabelle` | Zeile für Zeile von Subnetz zu Subnetz |
| 5 Unterschiedlich große Subnetze | `44-vlsm` | warum man mit dem größten Subnetz beginnt |
| 6 Gesamtbild: Der Subnetz-Planer | `44-gesamtbild` | ein Netz frei teilen und zusammenfassen |
| Trainer | `44-trainer` | sechs Aufgabenarten |

## Gemeinsame Regeln

- **Bezeichnungen:** Ausgangsnetz /n, b geborgte Bits, neue Präfixlänge m = n + b, h = 32 − m Hostbits. Subnetze = 2ᵇ, Hosts je Subnetz = 2ʰ − 2.
- **Kleinstes Subnetz** ist /30. /31 und /32 kommen nicht vor.
- **Bedarf an Hosts** zählt alle Adressen, die vergeben werden, auch die des Routers (Standardgateway). Netz- und Broadcastadresse kommen dazu.
- **Auswahl „Ausgangsnetz:“** hat, wo vorhanden, die Werte `192.168.10.0/24` (Start), `172.16.0.0/16` und `10.20.0.0/22`.
- **Zählung:** Subnetze zählen ab 1. Das erste hat in allen geborgten Bits 0.
- **Farben:** Netzanteil grün (`adresse`), geborgte Bits orange (`steuerung`), Hostanteil blau (`daten`). Alle drei sind auch beschriftet.
- Adressfelder, Fehlermeldungen und Tausenderpunkte wie in Modul 43.

## Verhalten je Schaubild

### `44-borgen`

- **Anfangszustand:** 192.168.10.0/24, 2 geborgte Bits, Muster 00: 192.168.10.0/26, 4 Subnetze mit je 62 Hosts.
- **Bedienung:** Auswahl „Ausgangsnetz:“, Regler „Geborgte Bits:“ (0 bis 6). Ein Klick auf ein geborgtes Bit schaltet es um und wählt damit das Subnetz. Andere Bits sind nicht anklickbar. Auswahl und Regler setzen das Muster auf lauter Nullen.
- **Beispiele:**

| Ausgangsnetz | b | Muster | Subnetz | Subnetze | Hosts je Subnetz |
|---|---|---|---|---|---|
| 192.168.10.0/24 | 2 | 01 | 192.168.10.64/26 (2. Subnetz) | 4 | 62 |
| 192.168.10.0/24 | 3 | 101 | 192.168.10.160/27 (6. Subnetz) | 8 | 30 |
| 172.16.0.0/16 | 4 | 0010 | 172.16.32.0/20 (3. Subnetz) | 16 | 4094 |
| 10.20.0.0/22 | 3 | 011 | 10.20.1.128/25 (4. Subnetz) | 8 | 126 |

- **Grenzen:** b = 0: ein Netz, nichts geteilt. /24 mit b = 6: 64 Subnetze mit je 2 Hosts.
- **Invariante:** Subnetze · 2ʰ = Zahl der Adressen im Ausgangsnetz.

### `44-bedarf`

- **Anfangszustand:** 192.168.10.0/24, 5 Subnetze, 25 Hosts je Subnetz: 3 + 5 von 8 Bits, /27.
- **Bedienung:** Auswahl „Ausgangsnetz:“, Felder „Subnetze:“ (1 bis 65.536) und „Hosts je Subnetz:“ (1 bis 65.534).
- **Rechnung:** b = kleinste Zahl mit 2ᵇ ≥ Subnetze. h = kleinste Zahl ab 2 mit 2ʰ − 2 ≥ Hosts. Möglich ist es, wenn b + h ≤ 32 − n. Dann passt jede Präfixlänge von n + b bis 32 − h.
- **Darstellung:** die Hostbits des Ausgangsnetzes als Kästchen, von links für Subnetze, von rechts für Hosts belegt. Übrige Bits sind als „frei“ beschriftet, fehlende als „fehlt“.
- **Beispiele:**

| Ausgangsnetz | Subnetze | Hosts | b | h | Ergebnis |
|---|---|---|---|---|---|
| 192.168.10.0/24 | 5 | 25 | 3 | 5 | /27 |
| 192.168.10.0/24 | 5 | 31 | 3 | 6 | passt nicht, 1 Bit fehlt |
| 192.168.10.0/24 | 3 | 20 | 2 | 5 | /26 oder /27, 1 Bit frei |
| 192.168.10.0/24 | 4 | 62 | 2 | 6 | /26 |
| 192.168.10.0/24 | 4 | 63 | 2 | 7 | passt nicht, 1 Bit fehlt |
| 172.16.0.0/16 | 200 | 200 | 8 | 8 | /24 |

- **Fehlerfälle:** „abc“, 0, negative Zahlen, Kommazahlen, zu große Zahlen: Meldung mit erlaubtem Bereich, der letzte gültige Stand bleibt. Ein leeres Feld zeigt keine Meldung.

### `44-schrittweite`

- **Anfangszustand:** 192.168.10.77/26: 4. Oktett, 256 − 192 = 64, Subnetz von 64 bis 127.
- **Bedienung:** Feld „Adresse:“, Regler „Präfixlänge:“ (9 bis 30).
- **Rechnung:** Entscheidend ist das letzte Oktett der Maske, das nicht 0 ist. Schrittweite = 256 − Maskenoktett. Der Anfang ist das größte Vielfache der Schrittweite, das nicht über dem Adressoktett liegt.
- **Darstellung:** Zahlenstrahl von 0 bis 255 für dieses Oktett mit den Anfängen der Subnetze. Das Subnetz der Adresse ist hervorgehoben. Bei kleinen Schrittweiten werden nicht alle Anfänge beschriftet, der hervorgehobene immer.
- **Beispiele:**

| Eingabe | Oktett | Maskenoktett | Schrittweite | Bereich im Oktett | Netzadresse |
|---|---|---|---|---|---|
| 192.168.10.77/26 | 4 | 192 | 64 | 64 bis 127 | 192.168.10.64 |
| 192.168.10.77/28 | 4 | 240 | 16 | 64 bis 79 | 192.168.10.64 |
| 172.16.45.200/20 | 3 | 240 | 16 | 32 bis 47 | 172.16.32.0 |
| 192.168.10.77/24 | 3 | 255 | 1 | 10 bis 10 | 192.168.10.0 |
| 10.77.3.4/10 | 2 | 192 | 64 | 64 bis 127 | 10.64.0.0 |

- **Invariante:** Die Netzadresse stimmt mit der UND-Verknüpfung aus Modul 43 überein.

### `44-tabelle`

- **Anfangszustand:** 192.168.10.0/24, 2 geborgte Bits, Schritt 0 von 4, Tabelle leer.
- **Bedienung:** Auswahl „Ausgangsnetz:“, Regler „Geborgte Bits:“ (1 bis 4). Jede Änderung beginnt von vorn.
- **Ablauf:** Jeder Schritt füllt eine Zeile: Nummer, Netzadresse, erster Host, letzter Host, Broadcastadresse. Ein Pfeil mit der Schrittweite führt von der vorigen Netzadresse zur neuen.
- **Beispiele:**

| Ausgangsnetz, b | Zeile | Netzadresse | erster Host | letzter Host | Broadcast |
|---|---|---|---|---|---|
| 192.168.10.0/24, 2 | 2 | 192.168.10.64 | 192.168.10.65 | 192.168.10.126 | 192.168.10.127 |
| 192.168.10.0/24, 2 | 4 | 192.168.10.192 | 192.168.10.193 | 192.168.10.254 | 192.168.10.255 |
| 172.16.0.0/16, 3 | 3 | 172.16.64.0 | 172.16.64.1 | 172.16.95.254 | 172.16.95.255 |
| 10.20.0.0/22, 3 | 3 | 10.20.1.0 | 10.20.1.1 | 10.20.1.126 | 10.20.1.127 |

- **Grenzfall:** Bei 10.20.0.0/22 mit b = 3 folgt auf 10.20.0.128 die 10.20.1.0. Das Schaubild weist auf den Übertrag ins nächste Oktett hin.
- **Invarianten:** Jede Netzadresse ist die vorige Broadcastadresse plus 1. Die letzte Broadcastadresse ist die des Ausgangsnetzes.

### `44-vlsm`

- **Ausgangsnetz:** immer 192.168.10.0/24.
- **Anfangszustand:** Verwaltung 20, Büro 100, Routerverbindung 2, Werkstatt 50, Reihenfolge `groesste`, Schritt 0 von 4.
- **Bedienung:** vier Regler mit dem Bedarf an Hosts (2 bis 126), Auswahl „Reihenfolge:“ (`groesste` „größtes zuerst“, `liste` „wie in der Liste“). Jede Änderung beginnt von vorn.
- **Ablauf:** Jeder Schritt gibt einem Bereich das kleinste Subnetz, das reicht. Es beginnt an der ersten Stelle ab dem Ende des zuletzt vergebenen Subnetzes, die ein Vielfaches seiner Größe ist. Lücken davor bleiben frei und werden nicht mehr gefüllt. Reicht der Platz nicht, geht der Bereich leer aus, und der nächste ist an der Reihe. Bei gleicher Subnetzgröße gilt die Reihenfolge der Liste.
- **Beispiele** mit dem Anfangsbedarf:

| Bereich | Bedarf | Größe | `groesste` | `liste` |
|---|---|---|---|---|
| Verwaltung | 20 | /27, 32 Adressen | 192.168.10.192/27 (3.) | 192.168.10.0/27 (1.) |
| Büro | 100 | /25, 128 Adressen | 192.168.10.0/25 (1.) | 192.168.10.128/25 (2.) |
| Routerverbindung | 2 | /30, 4 Adressen | 192.168.10.224/30 (4.) | kein Platz (3.) |
| Werkstatt | 50 | /26, 64 Adressen | 192.168.10.128/26 (2.) | kein Platz (4.) |

- **Was das zeigen soll:** Der Bedarf passt (228 von 256 Adressen). In der Reihenfolge der Liste scheitert er trotzdem, weil das Büro erst bei 128 beginnen kann und 32 bis 127 leer bleibt.
- **Grenzfälle:** Bedarf 30 → /27, 31 → /26, 62 → /26, 63 → /25. Alle vier auf 126: Zwei Bereiche passen, zwei gehen leer aus.
- **Invarianten:** Subnetze überschneiden sich nie. Bei `groesste` entstehen zwischen den Subnetzen keine Lücken.

### `44-gesamtbild`

- **Anfangszustand:** 192.168.10.0/24 ungeteilt, dieses Netz ist gewählt.
- **Bedienung:** Auswahl „Ausgangsnetz:“ und Knopf „Von vorn“ beginnen neu. Ein Klick auf ein Subnetz wählt es, der Knopf „nächstes Subnetz“ geht der Reihe nach weiter und danach zum ersten.
  - Knopf „Teilen“ halbiert das gewählte Subnetz. Gewählt ist danach die linke Hälfte.
  - Knopf „Zusammenfassen“ vereinigt es mit seiner anderen Hälfte, wenn diese ungeteilt ist. Gewählt ist danach das vereinigte Netz.
- **Darstellung:** ein Balken in richtigen Größenverhältnissen, darunter eine Tabelle aller Subnetze mit Netzadresse, Hostbereich, Broadcastadresse und Zahl der Hosts. Die Farbe steht für die Größe, die Präfixlänge steht als Text dabei.
- **Beispiel:** Der Plan aus `44-vlsm` entsteht in sechs Teilungen: 192.168.10.0/25, .128/26, .192/27, .224/30, .228/30, .232/29, .240/28.
- **Grenzen, jeweils mit Hinweis statt Änderung:**
  - höchstens sechs Bits unter dem Ausgangsnetz (aus /24 bis /30): „Kleiner geht es hier nicht.“
  - höchstens 16 Subnetze: „Mehr als 16 Subnetze zeigt der Planer nicht.“
  - ungeteiltes Ausgangsnetz: „Das ist schon das ganze Netz.“
  - andere Hälfte ist weiter geteilt: „Fasse zuerst die andere Hälfte zusammen.“
- **Invarianten:** Die Subnetze füllen das Ausgangsnetz lückenlos und ohne Überschneidung. Teilen und sofort Zusammenfassen ergibt wieder denselben Plan.

### Trainer `44-trainer`

| Stufe | Beschriftung | Aufgabe | Lösung |
|---|---|---|---|
| `anzahl` | Anzahl Subnetze | /n wird in Subnetze /m geteilt, wie viele? | 2ᵐ⁻ⁿ |
| `praefix` | Neue Präfixlänge | mindestens k gleich große Subnetze, jedes so groß wie möglich | /m |
| `hosts` | Bedarf an Hosts | kleinstes Subnetz für x Hosts | /m |
| `schritt` | Schrittweite | Schrittweite bei /m im entscheidenden Oktett | 256 − Maskenoktett |
| `subnetz` | Netzadresse | Netzadresse des k-ten Subnetzes | Netzadresse |
| `vlsm` | Verschieden groß | drei Bereiche mit Bedarf, größter zuerst: Netzadresse eines Bereichs | Netzadresse |
| `mix` | Mischung | eine der sechs | |

- Alle Netze sind privat, Ausgangsnetze haben /16 bis /24, m ist höchstens 30. `praefix` und `hosts` fragen oft Randwerte (genau 2ᵇ, 2ʰ − 2 und eins mehr). Bei `vlsm` sind die drei Subnetze verschieden groß und passen immer ins Ausgangsnetz.
- Präfixlänge mit und ohne „/“, Zahlen mit und ohne Tausenderpunkt. Hinter einer Netzadresse darf das richtige „/m“ stehen, ein falsches macht die Antwort falsch. Führende Nullen in Adressen werden mit Hinweis zurückgewiesen und nicht gewertet.
- Der Rechenweg nennt die verwendete Zweierpotenz, bei Netzadressen auch die Schrittweite.
- Die gezeigte Lösung wird immer als richtig erkannt.

## Was der Modultext klarstellen muss

- **Warum man teilt:** weniger Broadcast-Verkehr, getrennte Bereiche, übersichtliche Adressen. Ein Subnetz allein ist noch kein Schutz. Dafür braucht es Regeln am Router oder in der Firewall.
- **Zwischen Subnetzen** vermittelt ein Router.
- **Jede Teilung kostet:** Jedes Subnetz hat eine eigene Netz- und Broadcastadresse. Aus 254 Hosts werden bei zwei Hälften 2 · 126 = 252.
- **Alle Subnetze zählen:** Ältere Unterlagen ziehen auch bei den Subnetzen 2 ab. Das ist überholt, das erste und das letzte Subnetz sind nutzbar.
- **Schrittweite ist nicht Zahl der Hosts:** 64 Adressen, 62 Hosts.
- **Vielfache der Größe:** Ein Subnetz mit 64 Adressen kann bei 0, 64, 128 oder 192 beginnen, nicht bei 32.
- **Reserve einplanen:** Wer genau nach Bedarf plant, muss beim nächsten Gerät umbauen.
- **VLSM** (*variable length subnet mask*) heißt: Subnetze desselben Netzes haben verschieden lange Masken.

## Nicht-Ziele

Keine Wiederholung der UND-Verknüpfung (Modul 43). Kein IPv6 (45), kein Routing im Detail (46), kein VLAN (42). Kein Zusammenfassen fremder Netze zu größeren (Supernetting, Routen-Zusammenfassung). Keine Wildcard-Masken. `44-vlsm` sucht nicht nach der besten Belegung, es zeigt nur zwei Reihenfolgen.

## Schnittstelle

Die Klickziele der Bits heißen wie in Modul 43 „Oktett {1–4} Bit {128 … 1}“. Bei Fehleingaben und Hinweisen folgt auf den Zustand ` Hinweis: {Meldung}`. Anzahlen stehen mit Tausenderpunkt ab fünf Stellen.

| Schaubild | Bedienelemente | Klickziele | Zustand |
|---|---|---|---|
| `44-borgen` | Auswahl „Ausgangsnetz:“, Regler „Geborgte Bits:“ (0 bis 6, Start 2) | die geborgten Bits | `{Netz}/{n}, {b} geborgte Bits: {Anzahl} Subnetze /{m} mit je {Hosts} Hosts. Gewählt: {k}. Subnetz {Netz}/{m}.` |
| `44-bedarf` | Auswahl „Ausgangsnetz:“, Felder „Subnetze:“, „Hosts je Subnetz:“ | – | `{Netz}/{n}: {S} Subnetze brauchen {b} Bits, {H} Hosts brauchen {h} Bits, vorhanden {32 − n}. {Urteil}` mit Urteil `Passt: /{m}.`, `Passt: /{kleinste} bis /{größte}.` oder `Passt nicht: {x} Bits fehlen.` |
| `44-schrittweite` | Feld „Adresse:“, Regler „Präfixlänge:“ (9 bis 30, Start 26) | – | `{Adresse}/{n}: Oktett {i}, Schrittweite 256 − {Maskenoktett} = {s}. {Adressoktett} liegt in {von} bis {bis}. Netz {Netzadresse}.` |
| `44-tabelle` | Ablaufsteuerung, Auswahl „Ausgangsnetz:“, Regler „Geborgte Bits:“ (1 bis 4, Start 2) | – | `{Netz}/{n} in {Anzahl} Subnetze /{m}: Schritt {s} von {Anzahl}.` Ab Schritt 1 folgt ` Subnetz {s}: Netz {…}, Hosts {erster} bis {letzter}, Broadcast {…}.` |
| `44-vlsm` | Ablaufsteuerung, Regler „Verwaltung:“, „Büro:“, „Routerverbindung:“, „Werkstatt:“ (2 bis 126, Start 20, 100, 2, 50), Auswahl „Reihenfolge:“ (`groesste`, `liste`) | – | `Schritt {s} von 4.` und je erledigtem Schritt ` {Bereich}: {Netz}/{m}.` oder ` {Bereich}: kein Platz.` |
| `44-gesamtbild` | Auswahl „Ausgangsnetz:“, Knöpfe „Teilen“, „Zusammenfassen“, „nächstes Subnetz“, „Von vorn“ | „Subnetz {Netz}/{m}“ für jedes Subnetz | `{Anzahl} Subnetze: {Netz}/{m}, {Netz}/{m}, … Gewählt: {Netz}/{m}, Hosts {erster} bis {letzter}, Broadcast {…}, {Hosts} Hosts.` Nach dem letzten Subnetz der Liste steht ein Punkt. |
| `44-trainer` | wie alle Trainer (Fachvertrag 00) | – | – |

Die Texte bleiben auch bei der Anzahl 1 im Plural („1 Subnetze“, „1 Bits fehlen“). Das gilt nur für den Zustand, sichtbar steht die richtige Form.

## Offene Fragen

Keine.
