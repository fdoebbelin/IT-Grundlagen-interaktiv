---
jupyter:
  jupytext:
    text_representation:
      extension: .md
      format_name: markdown
  kernelspec:
    display_name: Python 3
    language: python
    name: python3
---

# 43 IPv4-Adressen

Du schließt einen neuen Drucker an, und niemand kann drucken. Am Gerät steht 192.168.11.20, an deinem PC 192.168.10.77. Die Adressen sehen fast gleich aus. Liegt es daran? Um das zu beantworten, brauchst du noch eine zweite Angabe: die Subnetzmaske.

Eine IP-Adresse funktioniert ähnlich wie eine Telefonnummer mit Vorwahl. Der vordere Teil nennt das Netz, der hintere das Gerät. Anders als beim Telefon ist die Grenze aber nicht an der Adresse zu erkennen. In diesem Modul lernst du, sie zu finden und damit zu rechnen.

**Lernfeld 3 · AP1 ●●●**

## Lernziele

- Du liest eine IPv4-Adresse als Muster aus 32 Bit.
- Du rechnest zwischen Subnetzmaske und CIDR-Schreibweise um.
- Du bestimmst mit der UND-Verknüpfung die Netzadresse.
- Du nennst Broadcastadresse, Hostbereich und Zahl der Hosts eines Netzes.
- Du entscheidest, ob zwei Geräte im selben Netz liegen.
- Du erkennst private und besondere Adressen.

```python
%load_ext schaubild
```

Dieses Modul hat sieben Teile:

1. Vier Zahlen, 32 Bit
2. Netzanteil und Hostanteil
3. Die UND-Verknüpfung
4. Vom ersten bis zum letzten Host
5. Nachbar oder nicht?
6. Private und besondere Adressen
7. Gesamtbild: Adresse und Maske

## Teil 1: Vier Zahlen, 32 Bit

Damit Geräte in einem Netzwerk einander finden, braucht jedes eine Adresse. Bei der Version 4 des Internetprotokolls (**IPv4**) besteht sie aus **32 Bit**. Weil sich 32 Nullen und Einsen kaum merken lassen, teilt man sie in vier Gruppen zu je 8 Bit. Eine solche Gruppe heißt **Oktett** und ist genau ein Byte. Jedes Oktett schreibt man als Dezimalzahl, dazwischen stehen Punkte: 192.168.10.77.

Acht Bit reichen von 0 bis 255 (Modul 10). Größere Zahlen gibt es in einer IPv4-Adresse deshalb nicht. Insgesamt sind 2³² = 4.294.967.296 Adressen möglich, also gut vier Milliarden. Das ist für die ganze Welt zu wenig, und deshalb gibt es private Adressen (Teil 6) und den Nachfolger IPv6 (Modul 45).

```python
%schaubild 43-adresse 640 350
```

**Probier aus:**

- Schalte im 4. Oktett das Bit 128 ein. Welche Adresse entsteht?
- Welche Adresse siehst du, wenn alle 32 Lampen leuchten?
- Tippe 192.168.10.256 ein. Was meldet das Schaubild, und warum?

> **Merke:** Eine IPv4-Adresse hat 32 Bit. Man schreibt sie als vier Oktette von 0 bis 255 mit Punkten dazwischen.

## Teil 2: Netzanteil und Hostanteil

Ein **Host** ist ein Gerät mit einer IP-Adresse, etwa ein PC, ein Drucker oder ein Server. Jede Adresse besteht aus zwei Teilen:

- Der **Netzanteil** links ist bei allen Geräten eines Netzes gleich.
- Der **Hostanteil** rechts unterscheidet die Geräte in diesem Netz.

Wo die Grenze liegt, sagt die **Subnetzmaske** (*subnet mask*). Sie hat ebenfalls 32 Bit: Einsen beim Netzanteil, Nullen beim Hostanteil. Einsen und Nullen sind nie gemischt. Links stehen alle Einsen, danach folgen nur noch Nullen.

Kürzer geht es mit der **CIDR-Schreibweise** (*Classless Inter-Domain Routing*, sprich „Seider“). Hinter der Adresse steht ein Schrägstrich und die Zahl der Einsen in der Maske, die **Präfixlänge**. 192.168.10.77/24 bedeutet: Die Maske hat 24 Einsen, also 255.255.255.0.

Früher ergab sich die Grenze aus der ersten Zahl der Adresse, das waren die Klassen A, B und C. Seit CIDR (1993) ist das überholt, die Wörter hörst du aber noch.

```python
%schaubild 43-maske 640 270
```

**Probier aus:**

- Stelle /8, /16 und /24 ein. Wo liegt die Grenze jeweils?
- Stelle /20 ein. Welche Zahl steht im 3. Oktett der Maske, und warum gerade diese?
- Schiebe den Regler von /24 bis /30. Welche Zahlen kommen im letzten Oktett der Maske vor?

> **Merke:** Die Subnetzmaske trennt Netzanteil (1) und Hostanteil (0). Die Präfixlänge /n zählt ihre Einsen.

## Teil 3: Die UND-Verknüpfung

Wie kommt ein Computer von Adresse und Maske zum Netz? Mit der **UND-Verknüpfung** (*AND*). Sie vergleicht zwei Bits und liefert nur dann 1, wenn beide 1 sind:

| Adressbit | Maskenbit | Ergebnis |
|---|---|---|
| 0 | 0 | 0 |
| 1 | 0 | 0 |
| 0 | 1 | 0 |
| 1 | 1 | 1 |

Die Maske wirkt wie eine Schablone. Wo sie eine 1 hat, scheint das Adressbit durch. Wo sie eine 0 hat, bleibt eine 0. Übrig bleibt der Netzanteil, gefolgt von Nullen: die **Netzadresse**.

Rechnen musst du meist nur an einem einzigen Oktett. Steht in der Maske 255, bleibt das Oktett, wie es ist. Steht dort 0, wird es 0. Interessant ist nur das Oktett, in dem die Grenze liegt. Im Schaubild ist das 77 mit dem Maskenoktett 192, also das letzte Oktett von 192.168.10.77/26.

```python
%schaubild 43-und 640 300
```

**Probier aus:**

- Geh die acht Schritte durch. An welchen Stellen kann im Ergebnis überhaupt eine 1 stehen?
- Wähle das Maskenoktett 255 und danach 0. Was kommt jeweils heraus?
- Stelle die Adresse auf 45 und die Maske auf 240. Rechne zuerst selbst, dann prüfe.

> **Merke:** Adresse UND Maske = Netzadresse. Maske 255 lässt das Oktett stehen, Maske 0 macht es zu 0, dazwischen rechnest du binär.

## Teil 4: Vom ersten bis zum letzten Host

Zwei Adressen in jedem Netz sind vergeben, bevor das erste Gerät da ist:

- Bei der **Netzadresse** sind alle Hostbits 0. Sie ist die erste Adresse und steht für das Netz selbst, etwa in Netzplänen und Routing-Tabellen.
- Bei der **Broadcastadresse** sind alle Hostbits 1. Sie ist die letzte Adresse. Ein Paket dorthin geht an alle Geräte im Netz (*broadcast*, Rundruf).

Gemeint sind nur die Bits rechts der Grenze, nicht die ganze Adresse und nicht die Dezimalzahl. Die Netzbits links davon bleiben, wie sie sind. Alles zwischen den beiden Adressen dürfen Hosts bekommen. Die Broadcastadresse gehört nicht dazu, der letzte Host liegt eins davor. Bei h Hostbits gibt es 2ʰ Muster, zwei davon fallen weg:

Zahl der Hosts = 2ʰ − 2, mit h = 32 − Präfixlänge

Bei /24 bleiben 8 Hostbits, also 2⁸ − 2 = 254 Hosts. Auch der Router im Netz braucht eine dieser Adressen.

Verlass dich nicht auf den Anblick: Eine Netzadresse endet nicht immer auf 0 und eine Broadcastadresse nicht immer auf 255. Es kommt auf die Maske an. Ein Beispiel ist das Netz von 192.168.10.77/30. Hier sind nur die letzten zwei Bits Hostbits, im 4. Oktett also die beiden hinter dem Strich:

| Adresse | 4. Oktett binär | Hostbits | Bedeutung |
|---|---|---|---|
| 192.168.10.76 | 010011 \| 00 | alle 0 | Netzadresse |
| 192.168.10.77 | 010011 \| 01 | gemischt | erster Host |
| 192.168.10.78 | 010011 \| 10 | gemischt | letzter Host |
| 192.168.10.79 | 010011 \| 11 | alle 1 | Broadcastadresse |

Die Netzadresse endet hier auf 76, weil auch die Netzbits im 4. Oktett Einsen enthalten: 64 + 8 + 4 = 76. Im Schaubild sind die Hostbits blau unterstrichen.

```python
%schaubild 43-bereich 640 410
```

**Probier aus:**

- Stelle /26 ein. Wie lauten Netzadresse und Broadcastadresse, und wie viele Hosts passen hinein?
- Stelle /30 ein und vergleiche mit der Tabelle. Welche Bits unterscheiden sich in den Zeilen „Netz“ und „Broadcast“, welche sind gleich?
- Tippe 192.168.10.255 bei /24 ein. Darf ein PC diese Adresse haben?
- Tippe 172.16.40.255 ein und stelle /20 ein. Und jetzt?

> **Merke:** Alle Hostbits 0: Netzadresse. Alle Hostbits 1: Broadcastadresse. Die Netzbits sind bei beiden gleich. Dazwischen liegen 2ʰ − 2 Hostadressen.

## Teil 5: Nachbar oder nicht?

Bevor ein PC ein Paket verschickt, stellt er sich eine Frage: Liegt das Ziel in meinem Netz? Er verknüpft dazu die eigene Adresse und die Zieladresse mit seiner Maske und vergleicht die Ergebnisse.

- **Gleiche Netzadresse:** Das Ziel ist ein Nachbar. Der PC schickt das Paket direkt, im LAN über den Switch.
- **Verschiedene Netzadressen:** Der PC schickt das Paket an sein **Standardgateway** (*default gateway*). Das ist der Router, der das eigene Netz mit anderen verbindet. Fehlt die Angabe oder ist sie falsch, sind nur Nachbarn erreichbar.

Wie das Paket hinter dem Router weiterreist, zeigt Modul 46. Im Schaubild haben beide PCs dieselbe Präfixlänge.

```python
%schaubild 43-nachbarn 640 400
```

**Probier aus:**

- Stelle von /24 auf /25 um. Die Adressen bleiben gleich. Warum ändert sich der Weg?
- Welches Bit ist bei /25 rot umrandet, und welchen Wert hat es?
- Trage die Adressen aus der Einleitung ein: PC 192.168.10.77 und Drucker 192.168.11.20. Vergleiche /24 und /23.

> **Merke:** Zwei Geräte liegen im selben Netz, wenn Adresse UND Maske bei beiden dasselbe ergibt. Sonst führt der Weg über das Standardgateway.

## Teil 6: Private und besondere Adressen

Im Internet muss jede Adresse eindeutig sein. Für interne Netze sind drei Bereiche reserviert, die jeder frei verwenden darf, die **privaten Adressen**:

- 10.0.0.0/8
- 172.16.0.0/12
- 192.168.0.0/16

Im Internet werden sie nicht weitergeleitet. Deshalb können Millionen Heimnetze gleichzeitig 192.168.0.0/24 benutzen. Für den Weg ins Internet tauscht der Router die private Adresse gegen eine **öffentliche** aus. Das heißt NAT (Modul 46). Privat bedeutet aber nicht sicher: Eine Firewall und aktuelle Software brauchst du trotzdem.

Zwei weitere Bereiche begegnen dir bei der Fehlersuche:

- **127.0.0.0/8, Loopback:** der eigene Rechner, meist als 127.0.0.1 (`localhost`)
- **169.254.0.0/16, Link-Local:** Diese Adresse gibt sich ein Gerät selbst, wenn es keine andere bekommt. Unter Windows heißt das Verfahren **APIPA**. Siehst du sie an einem PC, hat wahrscheinlich kein DHCP-Server geantwortet. Der verteilt normalerweise die Adressen (Modul 46).

```python
%schaubild 43-adressarten 640 330
```

**Probier aus:**

- Geh die Beispiele durch. Warum ist 172.16.0.1 privat und 172.32.0.1 nicht?
- Welche ist die letzte private Adresse, die mit 172 beginnt? Prüfe sie und die nächste danach.
- Ist 192.169.0.1 privat?

> **Merke:** Privat sind 10.0.0.0/8, 172.16.0.0/12 (172.16 bis 172.31) und 192.168.0.0/16. Eine Adresse mit 169.254 deutet auf ein Problem mit DHCP hin.

## Teil 7: Gesamtbild: Adresse und Maske

Hier kommt alles zusammen. Oben steht die Adresse, darunter die Maske und als Ergebnis der UND-Verknüpfung die Netzadresse. Der Kasten zeigt, was sich daraus ablesen lässt. Klicke auf die Bits der Adresse oder verschiebe die Grenze, alles rechnet sofort mit.

```python
%schaubild 43-gesamtbild 640 420
```

**Probier aus:**

- Schalte ein Bit rechts der Grenze um. Was ändert sich im Kasten, was nicht?
- Schalte ein Bit links der Grenze um. Was ändert sich jetzt?
- Bleib bei 172.16.45.200 und stelle /24 ein. Wie heißt das Netz nun?
- Schalte bei /20 alle Hostbits ein. Welche besondere Adresse entsteht?

Drei Dinge lohnen einen genaueren Blick:

- **Eine Adresse ohne Maske ist nur die halbe Auskunft.** 172.16.45.200 gehört bei /20 zum Netz 172.16.32.0 und bei /24 zum Netz 172.16.45.0. Notiere deshalb in Netzplänen immer beides.
- **Jedes Bit verdoppelt oder halbiert.** Ein Netzbit mehr heißt ein Hostbit weniger, und die Zahl der Adressen halbiert sich. So lässt sich ein Netz in zwei gleich große Teile zerlegen. Damit geht es in Modul 44 weiter.
- **Die Sonderfälle /31 und /32.** Bei /32 gibt es keine Hostbits, gemeint ist genau eine Adresse. /31 hat nur zwei Adressen und wird für Verbindungen zwischen zwei Routern verwendet. Dort gilt die Regel „minus 2“ nicht.

## Auf einen Blick

| Begriff | Bedeutung |
|---|---|
| Oktett | 8 Bit der Adresse, dezimal 0 bis 255 |
| Netzanteil / Hostanteil | links der Grenze: das Netz / rechts der Grenze: das Gerät |
| Subnetzmaske | Einsen für den Netzanteil, danach Nullen für den Hostanteil |
| Präfixlänge /n | Zahl der Einsen in der Maske |
| Netzadresse | alle Hostbits 0, steht für das Netz |
| Broadcastadresse | alle Hostbits 1, erreicht alle im Netz |
| Standardgateway | Router, an den Pakete für andere Netze gehen |

- **Netzadresse** = Adresse UND Maske
- **Zahl der Hosts** = 2ʰ − 2 mit h = 32 − n

| Einsen im Oktett | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| Maskenoktett | 128 | 192 | 224 | 240 | 248 | 252 | 254 | 255 |

| Präfixlänge | Subnetzmaske | Hosts |
|---|---|---|
| /8 | 255.0.0.0 | 16.777.214 |
| /16 | 255.255.0.0 | 65.534 |
| /24 | 255.255.255.0 | 254 |
| /25 | 255.255.255.128 | 126 |
| /26 | 255.255.255.192 | 62 |
| /27 | 255.255.255.224 | 30 |
| /28 | 255.255.255.240 | 14 |
| /29 | 255.255.255.248 | 6 |
| /30 | 255.255.255.252 | 2 |

| Bereich | erste bis letzte Adresse | Art |
|---|---|---|
| 10.0.0.0/8 | 10.0.0.0 bis 10.255.255.255 | privat |
| 172.16.0.0/12 | 172.16.0.0 bis 172.31.255.255 | privat |
| 192.168.0.0/16 | 192.168.0.0 bis 192.168.255.255 | privat |
| 127.0.0.0/8 | 127.0.0.0 bis 127.255.255.255 | Loopback |
| 169.254.0.0/16 | 169.254.0.0 bis 169.254.255.255 | Link-Local (APIPA) |

## Übungen

1. Ein PC hat die Adresse 192.168.20.100/27. Bestimme a) die Subnetzmaske, b) die Netzadresse, c) die Broadcastadresse, d) den ersten und letzten Host und e) die Zahl der Hosts.

   <details>
   <summary>Lösung anzeigen</summary>

   a) 27 = 3 · 8 + 3. Das 4. Oktett hat drei Einsen: 1110 0000₂ = 224. Maske **255.255.255.224**.

   b) 100 = 0110 0100₂. UND 1110 0000₂ ergibt 0110 0000₂ = 96. Netzadresse **192.168.20.96**.

   c) Die fünf Hostbits auf 1: 0111 1111₂ = 127. Broadcastadresse **192.168.20.127**.

   d) **192.168.20.97** bis **192.168.20.126**

   e) 2⁵ − 2 = **30 Hosts**

   </details>

2. Ordne jede Adresse zu (privat, öffentlich, Loopback oder Link-Local): a) 172.20.1.1, b) 127.0.0.1, c) 169.254.80.3, d) 172.40.1.1, e) 10.255.0.9

   <details>
   <summary>Lösung anzeigen</summary>

   a) **privat**, denn 172.20 liegt zwischen 172.16 und 172.31.

   b) **Loopback**, der eigene Rechner.

   c) **Link-Local**, selbst vergeben.

   d) **öffentlich**, denn 172.40 liegt hinter 172.31.

   e) **privat**, alles mit 10 am Anfang.

   </details>

3. a) Eine Kollegin sagt: „10.0.5.255 kannst du keinem PC geben, das ist eine Broadcastadresse.“ Das Netz ist 10.0.0.0/16. Hat sie recht? Begründe. b) In einem anderen Büro gilt das Netz 192.168.5.0/24, der Router hat die Adresse 192.168.5.1. PC A ist auf 192.168.5.20/24 eingestellt, PC B versehentlich auf 192.168.5.200/25. Hält A den PC B für einen Nachbarn? Hält B den PC A für einen Nachbarn? Welche Folge hat das?

   <details>
   <summary>Lösung anzeigen</summary>

   a) **Nein.** Bei /16 sind die letzten beiden Oktette der Hostanteil. Bei der Broadcastadresse müssen alle 16 Hostbits 1 sein, das ist 10.0.255.255. Bei 10.0.5.255 steht im 3. Oktett aber 5 = 0000 0101₂. Es ist eine gewöhnliche Hostadresse. Bei /24 hätte sie recht: Dann wäre 10.0.5.255 die Broadcastadresse des Netzes 10.0.5.0.

   b) Jeder PC rechnet mit seiner eigenen Maske.

   - **A hält B für einen Nachbarn:** Mit /24 ergibt sich für beide Adressen das Netz 192.168.5.0.
   - **B hält A nicht für einen Nachbarn:** Bei /25 ist das 4. Maskenoktett 128. 200 UND 128 = 128, 20 UND 128 = 0. B sieht sich im Netz 192.168.5.128 und A im Netz 192.168.5.0.

   A schickt seine Pakete direkt an B. B will die Antwort über das Standardgateway schicken. Auch der Router 192.168.5.1 liegt aus Sicht von B aber in einem fremden Netz und ist nicht direkt erreichbar. Die Antwort kommt nicht an. Abhilfe: PC B auf **/24** umstellen. Alle Geräte in einem Netz brauchen dieselbe Maske.

   </details>

4. **Bonus:** Ein Architekturbüro nutzt das Netz 172.20.0.0/22, der Router hat die Adresse 172.20.0.1. Dich erreichen drei Fragen. a) Welche Adressen dürfen die Geräte bekommen, und wie viele sind es? b) Ein neuer Drucker wurde von Hand auf 172.20.4.15/22 eingestellt. Der PC 172.20.3.10/22 erreicht ihn nicht, obwohl beide am selben Switch hängen. Warum? Was änderst du? c) Ein Notebook zeigt 169.254.13.8 an. Was vermutest du?

   <details>
   <summary>Lösung anzeigen</summary>

   a) /22 lässt 10 Hostbits: 2¹⁰ − 2 = **1022 Hostadressen**. Die Maske ist 255.255.252.0. Im 3. Oktett sind die letzten zwei Bits Hostbits, das Netz reicht also von 172.20.0.0 bis 172.20.3.255. Hosts: **172.20.0.1 bis 172.20.3.254**. Die erste davon hat schon der Router, für andere Geräte bleiben 1021.

   b) Netz des PCs: 3 UND 252 = 0, also 172.20.0.0. Netz des Druckers: 4 UND 252 = 4, also **172.20.4.0**. Das sind verschiedene Netze. Der PC schickt das Paket deshalb an den Router, und der kennt dieses Netz nicht. Der Drucker braucht eine freie Adresse aus dem Bereich in a), etwa 172.20.3.15.

   c) Das Notebook hat sich selbst eine Link-Local-Adresse gegeben. Wahrscheinlich hat es **keine Antwort vom DHCP-Server** bekommen. Prüfe zuerst Kabel oder WLAN, dann den DHCP-Server.

   </details>

## Trainer

„Maske und CIDR“ übt Teil 2, „Netzadresse“ Teil 3, „Broadcast“ und „Hosts“ Teil 4, „Gleiches Netz?“ Teil 5. Schreibe Adressen ohne führende Nullen, also 10 und nicht 010.

```python
%schaubild 43-trainer 640 200
```

## Weiterlesen

- **Nächste Module:** 44 Subnetze berechnen (ein Netz in mehrere teilen), 45 IPv6 (128 statt 32 Bit), 46 Ein Paket auf Reisen (Gateway, DHCP und NAT)
- **Lehrbuch:** Sascha Kersken, *IT-Handbuch für Fachinformatiker\*innen*, 10. Auflage, Abschnitt 5.6.2 „IP-Adressen, Datagramme und Routing“
- **Lernfeld:** LF 3 (Clients in Netzwerke einbinden)
