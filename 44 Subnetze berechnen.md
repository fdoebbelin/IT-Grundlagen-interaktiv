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

# 44 Subnetze berechnen

Deine Firma hat ein Netz für 254 Geräte. Büro, Werkstatt und Gäste-WLAN hängen alle darin. Jeder Rundruf eines Druckers erreicht auch die Handys der Gäste, und in der Adressliste blickt niemand mehr durch. Die Lösung: Du teilst das große Netz in mehrere kleine.

Das ist wie bei einem Grundstück, das in Parzellen zerlegt wird. Die Fläche bleibt gleich, aber jede Parzelle hat eigene Grenzen. In diesem Modul lernst du, wo diese Grenzen liegen dürfen und wie du sie ausrechnest. Adresse, Maske und Hostbits kennst du aus Modul 43.

**Lernfeld 3 · AP1 ●●●**

## Lernziele

- Du erklärst, wie aus einem Netz durch geborgte Bits mehrere Subnetze werden.
- Du bestimmst die neue Präfixlänge aus der Zahl der Subnetze oder der Hosts.
- Du findest mit der Schrittweite die Netzadressen ohne lange Binärrechnung.
- Du stellst alle Netzbereiche in einer Tabelle zusammen.
- Du planst unterschiedlich große Subnetze (VLSM) ohne Überschneidung.

```python
%load_ext schaubild
```

Dieses Modul hat sechs Teile:

1. Bits borgen
2. Wie viele Bits brauche ich?
3. Die Schrittweite
4. Alle Netzbereiche in einer Tabelle
5. Unterschiedlich große Subnetze
6. Gesamtbild: Der Subnetz-Planer

## Teil 1: Bits borgen

Ein **Subnetz** (*subnet*, auch Teilnetz) ist ein Teil eines größeren Netzes mit eigener Netzadresse. Für die Aufteilung gibt es gute Gründe: Rundrufe (Broadcasts) erreichen weniger Geräte, Bereiche lassen sich trennen, und an der Adresse erkennst du, wohin ein Gerät gehört.

Zum Teilen verschiebst du die Grenze zwischen Netz- und Hostanteil nach rechts. Einige Hostbits werden zu Netzbits, man sagt: Sie werden **geborgt**. Jedes geborgte Bit verdoppelt die Zahl der Subnetze und halbiert ihre Größe. Bei b geborgten Bits gilt:

- Zahl der Subnetze = 2ᵇ
- neue Präfixlänge = alte Präfixlänge + b
- Hosts je Subnetz = 2ʰ − 2, mit h = 32 − neue Präfixlänge

Die geborgten Bits sind die Nummer des Subnetzes. Mit zwei Bits gibt es die Muster 00, 01, 10 und 11, also vier Subnetze. In älteren Unterlagen liest du manchmal, dass man auch hier 2 abziehen muss. Das ist überholt: Das erste und das letzte Subnetz sind ganz normal nutzbar.

```python
%schaubild 44-borgen 640 350
```

**Probier aus:**

- Klicke auf die geborgten Bits und stelle das Muster 01 ein. Welche Netzadresse hat dieses Subnetz?
- Borge drei Bits. Wie viele Subnetze entstehen, und wie viele Hosts passen in jedes?
- Ohne Teilung sind es 254 Hosts. Wie viele sind es bei einem geborgten Bit in beiden Hälften zusammen, und warum fehlen welche?

> **Merke:** b geborgte Bits ergeben 2ᵇ Subnetze. Die Präfixlänge wächst um b, jedes Subnetz hat seine eigene Netz- und Broadcastadresse.

## Teil 2: Wie viele Bits brauche ich?

In der Praxis ist die Frage andersherum gestellt: „Wir brauchen fünf Subnetze mit je 25 Hosts.“ Du suchst dann zwei Zweierpotenzen, jeweils die kleinste, die reicht:

- **Für die Subnetze:** 2² = 4 reicht nicht für fünf, 2³ = 8 reicht. Also 3 Bits.
- **Für die Hosts:** 2⁴ − 2 = 14 reicht nicht für 25, 2⁵ − 2 = 30 reicht. Also 5 Bits.

Beide bedienen sich aus demselben Vorrat. Ein /24-Netz hat 8 Hostbits, und 3 + 5 = 8 passt genau. Die neue Präfixlänge ist 24 + 3 = 27.

Lies bei den Hosts genau, was gezählt wird. Auch der Router braucht in jedem Subnetz eine Adresse. In diesem Modul enthält die genannte Zahl ihn schon. Steht in einer Aufgabe nur „25 PCs“, rechnest du ihn dazu. Plane außerdem Reserve ein: Ist ein Subnetz voll, muss man beim nächsten Gerät umbauen.

```python
%schaubild 44-bedarf 640 330
```

**Probier aus:**

- Erhöhe die Hosts von 25 auf 30 und dann auf 31. Was passiert, und warum gerade dort?
- Gib 3 Subnetze und 20 Hosts ein. Welche zwei Präfixlängen sind möglich, und wozu würdest du raten?
- Passen 200 Subnetze mit je 200 Hosts in 172.16.0.0/16? Schätze zuerst, dann prüfe.

> **Merke:** Suche für Subnetze die kleinste Zweierpotenz 2ᵇ, die reicht, und für Hosts das kleinste 2ʰ − 2. Zusammen dürfen b und h die vorhandenen Hostbits nicht überschreiten.

## Teil 3: Die Schrittweite

Um Netzadressen zu finden, musst du nicht jedes Mal binär rechnen. Subnetze sind gleich große Blöcke, ihre Anfänge haben deshalb immer denselben Abstand, die **Schrittweite**. Du liest sie aus der Maske ab:

Schrittweite = 256 − Maskenoktett

Gemeint ist das entscheidende Oktett: das letzte in der Maske, das nicht 0 ist. Bei /26 lautet die Maske 255.255.255.192, und 256 − 192 = 64. Die Subnetze beginnen im 4. Oktett also bei 0, 64, 128 und 192.

Damit findest du zu jeder Adresse ihr Netz. Suche das größte Vielfache der Schrittweite, das nicht über der Adresse liegt. Für 77 ist das 64. Der Block endet direkt vor dem nächsten Vielfachen, also bei 127. Das ist die Broadcastadresse.

Verwechsle die Schrittweite nicht mit der Zahl der Hosts: Ein Block mit 64 Adressen bietet Platz für 62 Hosts. Liegt die Grenze im 3. Oktett, zählt die Schrittweite dort. Bei /20 ist sie 16, und jeder Block umfasst 16 · 256 = 4096 Adressen.

```python
%schaubild 44-schrittweite 640 390
```

**Probier aus:**

- Stelle /28 ein. Bei welcher Zahl beginnt das Subnetz von 77 jetzt?
- Gib 172.16.45.200 ein und stelle /20 ein. In welchem Oktett wird gerechnet, und wie lautet die Netzadresse?
- Bleib bei /20 und suche die größte Zahl im 3. Oktett, die noch zum selben Subnetz gehört wie 45.

> **Merke:** Schrittweite = 256 − Maskenoktett. Subnetze beginnen immer bei einem Vielfachen davon.

## Teil 4: Alle Netzbereiche in einer Tabelle

In einer Netzdokumentation und in vielen Aufgaben steht am Ende eine Tabelle mit allen Subnetzen. Mit der Schrittweite füllst du sie schnell:

1. Die erste Netzadresse ist die des Ausgangsnetzes.
2. Jede weitere Netzadresse liegt eine Schrittweite höher.
3. Die Broadcastadresse ist die Adresse direkt vor der nächsten Netzadresse.
4. Der erste Host liegt eins über der Netzadresse, der letzte eins unter der Broadcastadresse.

Geht eine Addition über 255 hinaus, gibt es einen **Übertrag** wie beim schriftlichen Rechnen: Das Oktett links davon wächst um 1. Auf 10.20.0.128/25 folgt deshalb 10.20.1.0/25.

Zur Kontrolle: Die letzte Broadcastadresse muss die des Ausgangsnetzes sein.

```python
%schaubild 44-tabelle 640 490
```

**Probier aus:**

- Notiere für die vier Subnetze zuerst selbst die Netzadressen, dann geh die Schritte durch.
- Wähle 172.16.0.0/16 mit drei geborgten Bits. Welche Broadcastadresse hat das 3. Subnetz?
- Wähle 10.20.0.0/22 mit drei geborgten Bits. Was geschieht zwischen dem 2. und dem 3. Subnetz?

> **Merke:** Netzadresse plus Schrittweite ergibt die nächste Netzadresse. Eins davor liegt die Broadcastadresse.

## Teil 5: Unterschiedlich große Subnetze

Gleich große Subnetze verschwenden oft Adressen. Eine Verbindung zwischen zwei Routern braucht zwei Adressen, das Büro hundert. Deshalb darf jedes Subnetz seine eigene Präfixlänge haben. Das heißt **VLSM** (*variable length subnet mask*, Subnetzmaske mit variabler Länge).

Eine Regel gilt weiter: Jedes Subnetz beginnt bei einem Vielfachen seiner Größe. Ein Block mit 64 Adressen kann bei 0, 64, 128 oder 192 anfangen, aber nicht bei 32. Darum hilft dieses Vorgehen:

1. Runde jeden Bedarf auf die passende Blockgröße auf. 50 Hosts brauchen 52 Adressen, also einen Block mit 64.
2. Sortiere nach Größe.
3. Vergib die Blöcke der Reihe nach, **den größten zuerst**.

So passt jeder Block genau hinter den vorigen. Im Schaubild kannst du vergleichen, was in der Reihenfolge der Liste geschieht. Lücken werden dort nicht nachträglich gefüllt.

```python
%schaubild 44-vlsm 640 366
```

**Probier aus:**

- Geh die vier Schritte durch. Wie viele der 256 Adressen sind am Ende vergeben?
- Wähle „wie in der Liste“. Wer geht leer aus, obwohl die Adressen insgesamt reichen? Woran liegt es?
- Stelle die Werkstatt auf 62 und dann auf 63 Hosts, wieder mit „größtes zuerst“. Was ändert sich?

> **Merke:** Bei VLSM das größte Subnetz zuerst vergeben. Dann entstehen zwischen den Subnetzen keine Lücken und keine Überschneidungen.

## Teil 6: Gesamtbild: Der Subnetz-Planer

Jetzt planst du selbst. Wähle ein Subnetz im Balken, teile es in zwei Hälften oder fasse es wieder mit seiner anderen Hälfte zusammen. Darunter steht immer der vollständige Adressplan. Je heller ein Feld, desto kleiner das Subnetz.

```python
%schaubild 44-gesamtbild 640 480
```

**Probier aus:**

- Teile 192.168.10.0/24 in vier gleich große Subnetze. Wie viele Teilungen brauchst du?
- Baue den Plan aus Teil 5 nach: ein /25, ein /26, ein /27 und ein /30. Wie viele Teilungen sind es, und welche Subnetze bleiben als Reserve übrig?
- Beobachte die Summe der Hosts über dem Balken. Um wie viel ändert sie sich bei jeder Teilung?

Drei Dinge lohnen einen genaueren Blick:

- **Zwischen Subnetzen vermittelt ein Router.** Geräte in verschiedenen Subnetzen erreichen einander nur über ihn, auch wenn sie am selben Switch hängen (Modul 43). Wer teilt, muss also auch das Routing einplanen (Modul 46).
- **Teilen allein schützt nicht.** Der Router leitet zunächst alles weiter. Erst Regeln am Router oder in einer Firewall legen fest, dass das Gäste-WLAN nicht auf den Server darf.
- **Nur echte Hälften passen zusammen.** .64/26 und .128/26 liegen zwar nebeneinander, ergeben aber kein /25, denn ein /25 kann nur bei 0 oder 128 beginnen. Deshalb verweigert der Planer manches Zusammenfassen.

## Auf einen Blick

| Gesucht | Rechnung | Beispiel: 192.168.10.0/24 in /26 |
|---|---|---|
| geborgte Bits b | neue − alte Präfixlänge | 26 − 24 = 2 |
| Zahl der Subnetze | 2ᵇ | 2² = 4 |
| Hostbits h | 32 − neue Präfixlänge | 32 − 26 = 6 |
| Hosts je Subnetz | 2ʰ − 2 | 2⁶ − 2 = 62 |
| Schrittweite | 256 − Maskenoktett | 256 − 192 = 64 |
| Netzadressen | Vielfache der Schrittweite | .0, .64, .128, .192 |
| Broadcastadresse | nächste Netzadresse − 1 | .63, .127, .191, .255 |

| Präfixlänge | Maskenoktett | Schrittweite | Subnetze aus einem /24 | Hosts je Subnetz |
|---|---|---|---|---|
| /25 | 128 | 128 | 2 | 126 |
| /26 | 192 | 64 | 4 | 62 |
| /27 | 224 | 32 | 8 | 30 |
| /28 | 240 | 16 | 16 | 14 |
| /29 | 248 | 8 | 32 | 6 |
| /30 | 252 | 4 | 64 | 2 |

| Begriff | Bedeutung |
|---|---|
| Subnetz | Teil eines größeren Netzes mit eigener Netz- und Broadcastadresse |
| Bits borgen | Hostbits werden zu Netzbits, die Grenze rückt nach rechts |
| Schrittweite | Abstand zwischen zwei Netzadressen im entscheidenden Oktett |
| VLSM | Subnetze desselben Netzes haben verschieden lange Masken |

## Übungen

1. Das Netz 192.168.50.0/24 soll in mindestens sechs gleich große Subnetze geteilt werden, jedes so groß wie möglich. Bestimme a) die neue Präfixlänge und die Subnetzmaske, b) die Zahl der Hosts je Subnetz, c) Netz- und Broadcastadresse der ersten drei Subnetze und d) Netz- und Broadcastadresse des 6. Subnetzes.

   <details>
   <summary>Lösung anzeigen</summary>

   a) 2² = 4 reicht nicht, 2³ = 8 reicht. 24 + 3 = **/27**, Maske **255.255.255.224**.

   b) 32 − 27 = 5 Hostbits, 2⁵ − 2 = **30 Hosts**

   c) Schrittweite 256 − 224 = 32: **192.168.50.0** bis **.31**, **192.168.50.32** bis **.63**, **192.168.50.64** bis **.95**

   d) 5 · 32 = 160: **192.168.50.160**, Broadcast **192.168.50.191**

   </details>

2. Ein Server hat die Adresse 10.4.77.130/21. Bestimme mit der Schrittweite a) das entscheidende Oktett, b) die Netzadresse und c) die Broadcastadresse.

   <details>
   <summary>Lösung anzeigen</summary>

   a) 21 = 2 · 8 + 5. Die Grenze liegt im **3. Oktett**, die Maske ist 255.255.248.0.

   b) Schrittweite 256 − 248 = 8. Das größte Vielfache von 8, das nicht über 77 liegt, ist 72. Netzadresse **10.4.72.0**.

   c) Das nächste Subnetz beginnt bei 10.4.80.0. Eins davor: **10.4.79.255**.

   </details>

3. Ein Kollege plant ein Subnetz für 64 Geräte, der Router ist mitgezählt. Er sagt: „Ich nehme /26, denn 2⁶ ist genau 64.“ Was antwortest du ihm?

   <details>
   <summary>Lösung anzeigen</summary>

   **Das reicht nicht.** Ein /26 hat zwar 64 Adressen, aber Netz- und Broadcastadresse darf kein Gerät bekommen. Es bleiben 2⁶ − 2 = 62. Nötig sind 7 Hostbits, also **/25** mit 2⁷ − 2 = 126 Hosts. Damit gibt es auch Reserve.

   </details>

4. **Bonus:** Ein Ausbildungszentrum bekommt das Netz 10.8.4.0/23. Gebraucht werden Subnetze für Schulungsräume (200 Hosts), WLAN (90), Verwaltung (28), Drucker (10) und eine Verbindung zwischen zwei Routern (2). Die Router sind mitgezählt. a) Erstelle den Adressplan ohne Lücken, das größte Subnetz zuerst. b) Wie viele Adressen sind danach noch frei? c) In der Verwaltung hat ein PC die Adresse 10.8.5.150/27 und als Standardgateway 10.8.5.161. Er erreicht nur Geräte im eigenen Subnetz. Woran liegt es?

   <details>
   <summary>Lösung anzeigen</summary>

   a) Erst aufrunden, dann der Größe nach vergeben:

   | Bereich | Hosts | Adressen | Subnetz | Broadcast |
   |---|---|---|---|---|
   | Schulungsräume | 200 | 256 | **10.8.4.0/24** | 10.8.4.255 |
   | WLAN | 90 | 128 | **10.8.5.0/25** | 10.8.5.127 |
   | Verwaltung | 28 | 32 | **10.8.5.128/27** | 10.8.5.159 |
   | Drucker | 10 | 16 | **10.8.5.160/28** | 10.8.5.175 |
   | Routerverbindung | 2 | 4 | **10.8.5.176/30** | 10.8.5.179 |

   b) Vergeben sind 256 + 128 + 32 + 16 + 4 = 436 Adressen. Ein /23 hat 2⁹ = 512, frei bleiben **76** (10.8.5.180 bis 10.8.5.255).

   c) Das Subnetz der Verwaltung reicht von 10.8.5.128 bis 10.8.5.159. **Das Gateway 10.8.5.161 liegt nicht darin**, sondern im Subnetz der Drucker. Der PC braucht die Adresse, die der Router im Subnetz der Verwaltung hat, zum Beispiel 10.8.5.129.

   </details>

## Trainer

„Anzahl Subnetze“ übt Teil 1, „Neue Präfixlänge“ und „Bedarf an Hosts“ Teil 2, „Schrittweite“ Teil 3, „Netzadresse“ Teil 4, „Verschieden groß“ Teil 5. Nimm für „Netzadresse“ und „Verschieden groß“ ruhig Papier und Stift.

```python
%schaubild 44-trainer 640 240
```

## Weiterlesen

- **Nächste Module:** 45 IPv6 (warum dort niemand mehr mit Adressen geizt), 46 Ein Paket auf Reisen (wie Router zwischen Subnetzen vermitteln)
- **Lehrbuch:** Sascha Kersken, *IT-Handbuch für Fachinformatiker\*innen*, 10. Auflage, Abschnitt 5.6.2 „IP-Adressen, Datagramme und Routing“, dort „Supernetting, Subnetting und CIDR“
- **Lernfeld:** LF 3 (Clients in Netzwerke einbinden)
