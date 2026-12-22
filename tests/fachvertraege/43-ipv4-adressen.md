# Fachvertrag: Modul 43 IPv4-Adressen

> **Stand:** freigegeben · **geprüft von:** frd · **Datum:** 21.12.2026
>
> Grundlage von `tests/schaubilder/43.spec.js` und, für die Rechnung, von `tests/einheit/rechnen.spec.js` (Abschnitt „Modul 43“). Referenz für alle Adressrechnungen ist Pythons Modul `ipaddress`.

## Zweck

Lernende lesen eine IPv4-Adresse als 32 Bit, trennen Netz- und Hostanteil mit der Subnetzmaske und rechnen zwischen Maske und CIDR-Schreibweise um. Sie bestimmen Netzadresse, Broadcastadresse, Hostbereich und Zahl der Hosts, entscheiden, ob zwei Geräte im selben Netz liegen, und erkennen private Adressen. Lernfeld 3, AP1 ●●●.

## Entscheidungen der Kursleitung

Alle vom 21.12.2026:

- **Umfang:** sieben Teile, die Adressarten (Teil 6) bekommen ein eigenes Schaubild.
- **Zahl der Hosts** (2ʰ − 2) steht hier für ein einzelnes Netz, in Modul 44 beim Aufteilen.
- **Führende Nullen** in Adressen werden abgelehnt, mit Hinweis, auch im Trainer.

## Teile und Schaubilder

| Teil | Schaubild | zeigt |
|---|---|---|
| 1 Vier Zahlen, 32 Bit | `43-adresse` | eine Adresse ist ein Muster aus 4 × 8 Bit |
| 2 Netzanteil und Hostanteil | `43-maske` | die Maske zieht die Grenze, /n zählt ihre Einsen |
| 3 Die UND-Verknüpfung | `43-und` | Bit für Bit zur Netzadresse, an einem Oktett |
| 4 Vom ersten bis zum letzten Host | `43-bereich` | Netzadresse, Hostbereich, Broadcastadresse |
| 5 Nachbar oder nicht? | `43-nachbarn` | gleiche Netzadresse: direkt, sonst über das Standardgateway |
| 6 Private und besondere Adressen | `43-adressarten` | in welchen Bereich eine Adresse gehört |
| 7 Gesamtbild: Adresse und Maske | `43-gesamtbild` | beide Bitreihen, UND live, alle Ergebnisse |
| Trainer | `43-trainer` | fünf Aufgabenarten |

## Gemeinsame Regeln

- **Präfixlängen** gehen in allen Schaubildern von /8 bis /30. /31 und /32 nennt nur der Text als Sonderfälle.
- **Hosts** = 2ʰ − 2 mit h = 32 − n Hostbits.
- **Adressfelder** erwarten vier Zahlen von 0 bis 255 mit Punkten dazwischen. Leerzeichen am Rand sind egal. Führende Nullen („010“) gehen nicht, weil manche Programme sie als Oktalzahl lesen.
- **Fehleingabe:** „„{Eingabe}“ ist keine IPv4-Adresse: Erlaubt sind vier Zahlen von 0 bis 255, z. B. 192.168.10.77.“ Führende Nullen bekommen den Hinweis „Bitte ohne führende Nullen schreiben.“ Das Schaubild behält den letzten gültigen Stand. Ein leeres Feld zeigt keine Fehlermeldung.
- **Farben:** Netzanteil grün (`adresse`), Hostanteil blau (`daten`), Ergebnis violett. Netz- und Hostanteil sind immer auch beschriftet.
- Adressen bekommen nie Tausenderpunkte, Anzahlen ab fünf Stellen immer.

## Verhalten je Schaubild

### `43-adresse`

- **Anfangszustand:** 192.168.10.77 = 11000000.10101000.00001010.01001101.
- **Bedienung:** Feld „Adresse:“, Knopf „Zufallsadresse“. Ein Klick auf eine der 32 Lampen schaltet das Bit um, das Feld zeigt danach die neue Adresse.
- **Beispiele:** Bit 128 im 4. Oktett einschalten: 192.168.10.205. 255.255.255.255: alle Lampen an. 0.0.0.0: alle aus.
- **Fehlerfälle:** 192.168.10.256, 192.168.10, 1.2.3.4.5, „abc“, −1.2.3.4.
- **Invariante:** Bitmuster und Dezimalschreibweise zeigen immer dieselbe Adresse.

### `43-maske`

- **Anfangszustand:** 192.168.10.77/24, Maske 255.255.255.0, 24 Netzbits, 8 Hostbits.
- **Bedienung:** Regler „Präfixlänge:“ (8 bis 30). Die Adresse steht fest.
- **Beispiele:** /8 → 255.0.0.0. /20 → 255.255.240.0. /26 → 255.255.255.192. /30 → 255.255.255.252.
- **Darstellung:** Adressbits über Maskenbits, dazwischen die Grenze. Liegt sie mitten in einem Oktett, ist das zu sehen.
- **Invarianten:** Die Maske besteht aus n Einsen, danach nur Nullen. Netzbits + Hostbits = 32.

### `43-und`

- **Anfangszustand:** Adressoktett 77 (01001101), Maskenoktett 192 (11000000), Schritt 0 von 8, Ergebnis leer.
- **Bedienung:** Klick auf eine Lampe im Adressoktett, Auswahl „Maskenoktett:“ (0, 128, 192, 224, 240, 248, 252, 254, 255). Jede Änderung beginnt von vorn.
- **Ablauf:** Jeder Schritt verknüpft ein Bit, von links (128) nach rechts (1). Nach Schritt 8 steht das Ergebnis dezimal da.
- **Beispiele:** 77 UND 192 = 64. 45 UND 240 = 32. x UND 255 = x. x UND 0 = 0.
- **Invariante:** Wo die Maske 1 hat, bleibt das Adressbit. Wo sie 0 hat, steht im Ergebnis 0.

### `43-bereich`

- **Anfangszustand:** 192.168.10.77/24.
- **Bedienung:** Feld „Adresse:“, Regler „Präfixlänge:“ (8 bis 30).
- **Darstellung:** ein Balken vom Anfang bis zum Ende des Netzes, die eigene Adresse ist darauf markiert. Unter Netz- und Broadcastadresse steht, was die Hostbits sind: „alle {h} Hostbits (blau) sind 0“ bzw. „… sind 1“ (Rückmeldung aus Issue #21). Blau meint den Strich unter den Bits.
- **Beispiele:**

| Eingabe | Netzadresse | erster Host | letzter Host | Broadcast | Hosts |
|---|---|---|---|---|---|
| 192.168.10.77/24 | 192.168.10.0 | 192.168.10.1 | 192.168.10.254 | 192.168.10.255 | 254 |
| 192.168.10.77/26 | 192.168.10.64 | 192.168.10.65 | 192.168.10.126 | 192.168.10.127 | 62 |
| 192.168.10.77/30 | 192.168.10.76 | 192.168.10.77 | 192.168.10.78 | 192.168.10.79 | 2 |
| 172.16.45.200/20 | 172.16.32.0 | 172.16.32.1 | 172.16.47.254 | 172.16.47.255 | 4094 |
| 10.0.0.1/8 | 10.0.0.0 | 10.0.0.1 | 10.255.255.254 | 10.255.255.255 | 16.777.214 |

- **Grenzfall:** Ist die eingegebene Adresse selbst Netz- oder Broadcastadresse, sagt das Schaubild, dass kein Gerät sie bekommen darf (192.168.10.0/24, 192.168.10.255/24). 172.16.40.0/20 und 172.16.40.255/20 sind dagegen gewöhnliche Hosts.

### `43-nachbarn`

- **Anfangszustand:** PC A 192.168.10.77, PC B 192.168.10.130, beide /24: gleiches Netz.
- **Bedienung:** Felder „PC A:“ und „PC B:“, Regler „Präfixlänge:“ (8 bis 30), gilt für beide.
- **Beispiele:** /24: beide in 192.168.10.0, direkt. /25: 192.168.10.0 und 192.168.10.128, über das Standardgateway. /26: 192.168.10.64 und 192.168.10.128, über das Standardgateway.
- **Darstellung:** Bei gleichem Netz führt der Weg über den Switch, sonst über den Router. Unterschiedliche Bits im Netzanteil sind markiert.
- **Grenzfälle:** Gleiche Adressen: „Adresskonflikt: Beide PCs haben dieselbe Adresse.“ Ist eine Adresse Netz- oder Broadcastadresse, wird statt des Weges genau das gemeldet. Der Konflikt geht vor.

### `43-adressarten`

- **Anfangszustand:** 192.168.10.77, privat.
- **Bedienung:** Feld „Adresse:“, Knopf „nächstes Beispiel“. Er geht der Reihe nach durch 10.1.2.3, 172.16.0.1, 172.32.0.1, 192.168.0.1, 127.0.0.1, 169.254.7.9, 8.8.8.8 und beginnt dann von vorn.

| Art | Bereiche |
|---|---|
| privat | 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 |
| Loopback | 127.0.0.0/8 |
| Link-Local (APIPA) | 169.254.0.0/16 |
| Multicast | 224.0.0.0/4 |
| reserviert | 0.0.0.0/8, 100.64.0.0/10, 192.0.0.0/24, 192.0.2.0/24, 198.18.0.0/15, 198.51.100.0/24, 203.0.113.0/24, 240.0.0.0/4 |
| öffentlich | alle übrigen |

- **Grenzen:** 172.15.255.255 öffentlich, 172.16.0.0 und 172.31.255.255 privat, 172.32.0.0 öffentlich, 192.169.0.1 öffentlich.
- **Darstellung:** Die drei privaten Bereiche stehen immer da, mit erster und letzter Adresse. Der passende ist hervorgehoben. Zu jeder Art gehört ein Satz, was sie bedeutet.

### `43-gesamtbild`

- **Anfangszustand:** 172.16.45.200/20.
- **Bedienung:** Feld „Adresse:“, Regler „Präfixlänge:“ (8 bis 30), Klick auf eine Lampe der Adresse. Alles rechnet sofort neu, ohne Ablauf.
- **Darstellung:** drei Bitreihen untereinander (Adresse, Maske, UND-Ergebnis) mit der Grenze zwischen Netz- und Hostanteil, darunter Netzadresse, Hostbereich, Broadcastadresse, Zahl der Hosts und Art der Adresse.
- **Beispiele:** die Tabelle von `43-bereich`.
- **Invarianten:** Netzadresse ≤ Adresse ≤ Broadcastadresse. Ein umgeschaltetes Hostbit ändert die Netzadresse nie, ein Netzbit immer. Auch bei Adressen ab 128.0.0.0 erscheint keine negative Zahl.

### Trainer `43-trainer`

| Stufe | Beschriftung | Aufgabe | Lösung |
|---|---|---|---|
| `maske` | Maske und CIDR | /n in eine Maske umrechnen oder umgekehrt | Maske oder Präfixlänge |
| `netz` | Netzadresse | Adresse/n | Netzadresse |
| `broadcast` | Broadcast | Adresse/n | Broadcastadresse |
| `hosts` | Hosts | /n | 2ʰ − 2 |
| `nachbar` | Gleiches Netz? | zwei verschiedene Adressen, ein /n, etwa die Hälfte im selben Netz | ja oder nein |
| `mix` | Mischung | eine der fünf | |

- n liegt zwischen 8 und 30, bei `hosts` zwischen 16 und 30. In `netz`, `broadcast` und `nachbar` liegt die Grenze meist mitten in einem Oktett. Alle Adressen sind privat.
- Präfixlänge mit und ohne „/“. Bei Netz- und Broadcastadresse darf das richtige „/n“ dahinter stehen, ein falsches macht die Antwort falsch. Hosts mit und ohne Tausenderpunkt. „ja“/„j“, „nein“/„n“, groß oder klein.
- Der Rechenweg zeigt das Oktett, in dem die Grenze liegt, binär mit Maske und Ergebnis.
- Die gezeigte Lösung wird immer als richtig erkannt.

## Was der Modultext klarstellen muss

- **Netzadresse** heißt: alle Hostbits 0. **Broadcastadresse** heißt: alle Hostbits 1. Beides muss nicht auf .0 oder .255 enden.
- **Warum minus 2:** Netz- und Broadcastadresse bekommt kein Gerät. Das Standardgateway belegt außerdem eine der Hostadressen. Sonderfälle: /31 für Verbindungen zwischen zwei Routern, /32 für ein einzelnes Gerät.
- **Eine Adresse ohne Maske** verrät nicht, zu welchem Netz sie gehört.
- **Privat** heißt: wird im Internet nicht weitergeleitet. Es heißt nicht „sicher“. Den Übergang ins Internet macht NAT (Modul 46).
- **169.254.x.x** am eigenen PC deutet darauf hin, dass kein DHCP-Server geantwortet hat.
- **Klassen A, B, C** sind seit CIDR (1993) überholt. Der Text nennt sie in einem Satz, weil der Begriff noch vorkommt.

## Nicht-Ziele

Kein Aufteilen von Netzen, keine Schrittweite und kein VLSM (Modul 44). Kein IPv6 (45), kein Routing, ARP, DHCP oder NAT im Detail (46). Keine Wildcard-Masken. `43-nachbarn` zeigt keine unterschiedlichen Masken bei A und B.

## Schnittstelle

„Muster“ steht für 32 Bit in der Form `11000000.10101000.00001010.01001101`. Klickziele der Lampen heißen „Oktett {1–4} Bit {128 … 1}“. Oktett 1 steht links. Bei Fehleingaben folgt auf den letzten gültigen Zustand ` Hinweis: {Meldung}`.

| Schaubild | Bedienelemente | Klickziele | Zustand |
|---|---|---|---|
| `43-adresse` | Feld „Adresse:“, Knopf „Zufallsadresse“ | 32 Lampen | `{Adresse} = {Muster}.` |
| `43-maske` | Regler „Präfixlänge:“ (8 bis 30, Start 24) | – | `{Adresse}/{n}: Maske {Maske} = {Muster}. {n} Netzbits, {h} Hostbits.` |
| `43-und` | Ablaufsteuerung, Auswahl „Maskenoktett:“ (`0`, `128`, `192`, `224`, `240`, `248`, `252`, `254`, `255`) | „Bit 128“ … „Bit 1“ | `{a} UND {m}: Schritt {s} von 8. Ergebnis {8 Zeichen}.` Offene Stellen sind „–“. Bei Schritt 8 folgt ` {a} UND {m} = {r}.` |
| `43-bereich` | Feld „Adresse:“, Regler „Präfixlänge:“ (8 bis 30, Start 24) | – | `{Adresse}/{n}: Netz {…}, Hosts {erster} bis {letzter}, Broadcast {…}, {Anzahl} Hosts.` und ggf. ` {Adresse} ist die {Netzadresse\|Broadcastadresse}.` |
| `43-nachbarn` | Felder „PC A:“, „PC B:“, Regler „Präfixlänge:“ (8 bis 30, Start 24) | – | `A {a}/{n} in Netz {…}, B {b}/{n} in Netz {…}. {Urteil}` mit Urteil `Gleiches Netz: direkt.`, `Verschiedene Netze: über das Standardgateway.`, `Adresskonflikt.` oder `{A\|B} hat die {Netzadresse\|Broadcastadresse}.` (bei beiden zwei Sätze) |
| `43-adressarten` | Feld „Adresse:“, Knopf „nächstes Beispiel“ | – | `{Adresse}: {Art}.` und, außer bei „öffentlich“, ` Bereich {Netz}/{n}.` |
| `43-gesamtbild` | Feld „Adresse:“, Regler „Präfixlänge:“ (8 bis 30, Start 20) | 32 Lampen der Adresse | wie `43-bereich`, dazu ` Maske {Maske}. Art: {Art}.` |
| `43-trainer` | wie alle Trainer (Fachvertrag 00) | – | – |

## Offene Fragen

Keine.
