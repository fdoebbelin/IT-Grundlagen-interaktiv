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

# 23 Die Von-Neumann-Architektur

Ob Laptop, Smartphone oder der Rechner in der Kaffeemaschine: Fast alle Computer sind nach demselben Bauplan aufgebaut. Ein Prozessor holt Befehle aus dem Speicher, rechnet mit Daten aus demselben Speicher und tauscht alles über gemeinsame Leitungen aus. Diesen Bauplan beschrieb der Mathematiker John von Neumann 1945. Er heißt deshalb **Von-Neumann-Architektur**.

In diesem Modul lernst du die Bausteine dieses Bauplans kennen, verfolgst, wie Adressen und Daten über die Busse wandern, und rechnest aus, wie groß ein Speicher sein darf. Zum Schluss siehst du, wo der Bauplan bremst und was die Harvard-Architektur anders macht.

**Lernfeld 2 · AP1 ●●●**

## Lernziele

- Du nennst die Bausteine der Von-Neumann-Architektur und ordnest Geräte und Aufgaben zu.
- Du beschreibst, was Adressbus, Datenbus und Steuerbus übertragen und in welche Richtung.
- Du berechnest aus der Breite des Adressbusses, wie viele Adressen es gibt und wie groß der Speicher sein darf.
- Du erklärst, warum Befehle und Daten im selben Speicher liegen und was daraus folgt.
- Du erklärst den Von-Neumann-Flaschenhals und vergleichst die Von-Neumann- mit der Harvard-Architektur.

```python
%load_ext schaubild
```

Dieses Modul hat fünf Teile:

1. Die Bausteine eines Rechners
2. Busse verbinden die Bausteine
3. Busbreite und Adressraum
4. Ein Speicher für Befehle und Daten
5. Gesamtbild: Von Neumann und Harvard

## Teil 1: Die Bausteine eines Rechners

Ein Rechner nach von Neumann besteht aus vier Werken, die über ein gemeinsames Bussystem verbunden sind:

| Baustein | Aufgabe | im PC |
|---|---|---|
| **Steuerwerk** (*control unit*) | holt die Befehle des Programms nacheinander aus dem Speicher, entschlüsselt sie und steuert die anderen Werke | im Prozessor |
| **Rechenwerk** (*arithmetic logic unit*, ALU) | rechnet und vergleicht: addieren, subtrahieren, UND, ODER, größer oder kleiner | im Prozessor |
| **Speicherwerk** | hält das Programm und seine Daten, jede Speicherzelle hat eine Adresse | Arbeitsspeicher (RAM) |
| **Ein-/Ausgabewerk** | verbindet den Rechner mit der Außenwelt | Schnittstellen für Tastatur, Bildschirm, Netzwerk, SSD |
| **Bussystem** | gemeinsame Leitungen zwischen allen Werken | Leitungen auf der Hauptplatine und im Prozessor |

Steuerwerk und Rechenwerk bilden zusammen den **Prozessor** (*central processing unit*, CPU). Ein Rechenwerk hast du in Modul 12 schon gesehen.

Eine Falle: Die SSD speichert zwar Daten, gehört aber nicht zum Speicherwerk. Das Speicherwerk ist nur der Arbeitsspeicher, den der Prozessor direkt über Adressen anspricht. Eine SSD oder Festplatte ist ein Gerät an einer Schnittstelle, für den Prozessor also Ein- und Ausgabe. Ein Programm auf der SSD muss erst in den Arbeitsspeicher geladen werden, bevor es laufen kann.

```python
%schaubild 23-bausteine 640 360
```

**Probier aus:**

- Gehe mit „Nächste Karte“ alle Karten durch und ordne sie zu. Zu welchem Baustein gehört die SSD, und warum nicht zum Speicherwerk?
- Welche Karten gehören zum Steuerwerk? Was haben sie gemeinsam?
- Welche zwei Bausteine liegen im gestrichelten Rahmen, und wie heißen sie zusammen?

> **Merke:** Von-Neumann-Rechner: Steuerwerk und Rechenwerk (zusammen der Prozessor), Speicherwerk, Ein-/Ausgabewerk, verbunden über ein gemeinsames Bussystem.

## Teil 2: Busse verbinden die Bausteine

Ein **Bus** ist ein Bündel von Leitungen, das mehrere Bausteine gemeinsam nutzen. Jede Leitung trägt ein Bit. Das Bussystem besteht aus drei Teilen:

| Bus | überträgt | Richtung |
|---|---|---|
| **Adressbus** | die Adresse der Speicherzelle oder des Geräts, das gemeint ist | nur vom Prozessor weg (**unidirektional**) |
| **Datenbus** | die Daten selbst, also Befehle und Werte | in beide Richtungen (**bidirektional**) |
| **Steuerbus** | Steuersignale wie „Lesen“, „Schreiben“ und den Takt | je nach Signal |

Liest der Prozessor eine Speicherzelle, legt er zuerst die Adresse auf den Adressbus und meldet über den Steuerbus „Lesen“. Der Speicher antwortet und legt den Inhalt der Zelle auf den Datenbus. Beim Schreiben fließen die Daten in die andere Richtung, vom Prozessor zum Speicher.

```python
%schaubild 23-busse 640 280
```

**Probier aus:**

- Lies Zelle 5 mit ▶. In welche Richtung zeigt der Adressbus, in welche der Datenbus?
- Wähle „schreiben“ und gehe den Ablauf durch. Was ändert sich am Datenbus, und was steht am Ende in Zelle 5?
- Klicke Zelle 3 an. Welches Bitmuster liegt dann auf dem Adressbus?

> **Merke:** Adressbus: welche Zelle (nur vom Prozessor weg). Datenbus: welcher Inhalt (in beide Richtungen). Steuerbus: was passieren soll, etwa Lesen oder Schreiben.

## Teil 3: Busbreite und Adressraum

Die Zahl der Leitungen heißt **Busbreite** und wird in Bit angegeben. Sie entscheidet über zwei wichtige Größen.

**Adressbus:** Jede Leitung ist 0 oder 1. Mit n Leitungen gibt es, wie in Modul 10, 2ⁿ verschiedene Bitmuster, also 2ⁿ Adressen. Alle Adressen zusammen heißen **Adressraum**. Steht jede Adresse für ein Byte, wie bei heutigen PCs, ist der Speicher höchstens 2ⁿ Byte groß.

Beispiel: Der Prozessor Intel 8086 von 1978 hatte 20 Adressleitungen. 2²⁰ = 1.048.576 Adressen, also höchstens 1 MiB Arbeitsspeicher. Ein Rechner mit 32 Adressbits kommt auf 2³² Byte = 4 GiB. Deshalb können 32-Bit-Systeme nicht mehr als 4 GiB Arbeitsspeicher direkt ansprechen.

Zum Umrechnen brauchst du die Binärpräfixe: 1 KiB = 2¹⁰ Byte = 1024 Byte, 1 MiB = 2²⁰ Byte, 1 GiB = 2³⁰ Byte. Aus 2¹⁶ Byte wird so 2⁶ · 2¹⁰ Byte = 64 KiB. Mehr zu Kilo und Kibi steht in Modul 13.

**Datenbus:** Seine Breite sagt, wie viele Bits ein Zugriff auf einmal überträgt. Ein Datenbus mit 8 Bit trägt 1 Byte je Zugriff, einer mit 64 Bit trägt 8 Byte. Für eine 64-Bit-Zahl braucht der schmale Bus also acht Zugriffe, der breite nur einen.

```python
%schaubild 23-busbreite 640 320
```

**Probier aus:**

- Stelle den Adressbus auf 16 Bit. Wie groß darf der Speicher sein?
- Erhöhe von 16 auf 17 Bit. Was passiert mit der Zahl der Adressen?
- Stelle 32 Bit ein. Welche Grenze für den Arbeitsspeicher ergibt sich?
- Wie viele Zugriffe braucht eine 64-Bit-Zahl bei einem Datenbus mit 16 Bit?

> **Merke:** n Adressleitungen ergeben 2ⁿ Adressen. Jede Leitung mehr verdoppelt den Adressraum. Die Breite des Datenbusses bestimmt, wie viele Bytes ein Zugriff trägt.

## Teil 4: Ein Speicher für Befehle und Daten

Die wichtigste Idee von Neumanns ist das **gespeicherte Programm**: Die Befehle eines Programms liegen im selben Speicher wie die Daten, mit denen es rechnet. Ein Befehl ist für den Speicher nur ein Bitmuster wie jede Zahl auch. Ob ein Bitmuster ein Befehl ist, hängt allein davon ab, ob das Steuerwerk es als nächsten Befehl holt.

Das hat einen großen Vorteil: Wer ein anderes Programm will, lädt andere Bitmuster in den Speicher. Die Schaltung bleibt dieselbe. So wird aus demselben Rechner einmal eine Textverarbeitung und einmal ein Spiel.

Das Schaubild zeigt ein kleines Programm, das c = a + b ausrechnet. Damit man es lesen kann, stehen die Befehle in Worten da, etwa „LADE 8“ für „Lade den Wert aus Zelle 8 ins Rechenwerk“. Im echten Speicher stehen sie als Bitmuster. Wie die aussehen und wie das Steuerwerk sie Schritt für Schritt abarbeitet, zeigt Modul 24.

```python
%schaubild 23-programm 640 350
```

**Probier aus:**

- Gehe „c = a + b“ mit ▶ durch. Wie viele der sieben Zugriffe holen Befehle, wie viele Daten?
- Wähle „c = a − b“. Was ist im Speicher anders, und was am Prozessor?
- Woran erkennt der Prozessor, ob in einer Zelle ein Befehl oder eine Zahl steht?

> **Merke:** Bei von Neumann liegen Befehle und Daten im selben Speicher und kommen über denselben Bus. Ein neues Programm heißt: neuer Speicherinhalt, nicht neue Schaltung.

## Teil 5: Gesamtbild: Von Neumann und Harvard

Der gemeinsame Bus hat einen Preis. Über ihn läuft immer nur ein Zugriff auf einmal: entweder ein Befehl oder Daten. Während das Rechenwerk Daten liest oder schreibt, muss das Steuerwerk mit dem nächsten Befehl warten. Und weil Prozessoren viel schneller rechnen, als der Speicher liefern kann, wartet der Prozessor oft auf den Bus. Diese Engstelle heißt **Von-Neumann-Flaschenhals** (*von Neumann bottleneck*).

Die **Harvard-Architektur** geht einen anderen Weg. Sie trennt Befehle und Daten: einen Befehlsspeicher mit eigenem Bus und einen Datenspeicher mit eigenem Bus. Dann kann das Steuerwerk den nächsten Befehl holen, während das Rechenwerk noch auf Daten zugreift. Der Name stammt vom Rechner Harvard Mark I von 1944, der seine Befehle von einem Lochstreifen las.

Das Schaubild vergleicht beide Bauweisen in einem vereinfachten Modell: Jeder Speicherzugriff dauert einen Takt, und Rechnen kostet keine Zeit.

```python
%schaubild 23-rechner 640 420
```

**Probier aus:**

- Gehe „c = a + b“ als Von Neumann durch. In welchen Takten muss der nächste Befehl warten?
- Schalte auf Harvard. Was passiert in Takt 2 gleichzeitig?
- Wähle „d = a + b + c“. Wie viele Takte braucht jede Architektur, und wie viele spart Harvard?

Drei Dinge lohnen einen genaueren Blick:

- **Heutige Prozessoren mischen beides.** Nach außen sind PCs Von-Neumann-Rechner mit einem gemeinsamen Arbeitsspeicher. Im Prozessor gibt es aber getrennte schnelle Zwischenspeicher (*Cache*) für Befehle und für Daten, wie bei Harvard. Das nennt man oft **modifizierte Harvard-Architektur**. Mehr zum Cache steht in Modul 25.
- **Viele Mikrocontroller sind Harvard-Rechner.** In vielen kleinen Steuerungen liegt das Programm in einem eigenen Flash-Speicher, die Daten im RAM. Ein Programm, das als Daten ankommt, etwa über das Netzwerk, kann dort nicht einfach starten. Es muss erst in den Programmspeicher geschrieben werden.
- **Das gespeicherte Programm ist auch eine Gefahr.** Weil Befehle und Daten gleich aussehen, kann ein Angreifer versuchen, Daten so zu schicken, dass der Prozessor sie als Befehle ausführt. Heutige Betriebssysteme markieren deshalb Speicherbereiche als „nur Daten, nicht ausführbar“. Mehr dazu in Block F.

## Auf einen Blick

| Baustein | Aufgabe |
|---|---|
| Steuerwerk | Befehle holen, entschlüsseln, andere Werke steuern |
| Rechenwerk (ALU) | rechnen und vergleichen |
| Speicherwerk | Arbeitsspeicher: Programm und Daten, jede Zelle mit Adresse |
| Ein-/Ausgabewerk | Verbindung zu Tastatur, Bildschirm, Netzwerk, SSD |
| Bussystem | Adressbus, Datenbus, Steuerbus |

Steuerwerk + Rechenwerk = Prozessor (CPU).

| Bus | überträgt | Richtung | Breite bestimmt |
|---|---|---|---|
| Adressbus | Adresse | unidirektional (vom Prozessor weg) | Größe des Adressraums |
| Datenbus | Befehle und Daten | bidirektional | Bytes je Zugriff |
| Steuerbus | Lesen, Schreiben, Takt … | je nach Signal | – |

- **Adressen:** n Adressleitungen → 2ⁿ Adressen. Byteweise adressiert: höchstens 2ⁿ Byte Speicher.
- **Binärpräfixe:** 1 KiB = 2¹⁰ Byte, 1 MiB = 2²⁰ Byte, 1 GiB = 2³⁰ Byte. Beispiele: 16 Bit → 64 KiB, 20 Bit → 1 MiB, 32 Bit → 4 GiB.
- **Zugriffe:** Datenmenge in Byte : (Datenbusbreite : 8), aufgerundet
- **Gespeichertes Programm:** Befehle und Daten im selben Speicher, als Bitmuster nicht zu unterscheiden.
- **Von-Neumann-Flaschenhals:** ein Bus für Befehle und Daten, also ein Zugriff nach dem anderen.

| | Von Neumann | Harvard |
|---|---|---|
| Speicher | einer für Befehle und Daten | getrennt für Befehle und Daten |
| Busse | ein Bussystem | je eines für Befehle und Daten |
| Befehl holen und Daten lesen | nacheinander | gleichzeitig möglich |
| typisch für | PCs, Notebooks, Server (nach außen) | Mikrocontroller, Signalprozessoren, Caches im Prozessor |

## Übungen

1. Ein Mikrocontroller hat einen Adressbus mit 16 Leitungen und einen Datenbus mit 8 Bit. Jede Adresse steht für 1 Byte. a) Wie viele Adressen gibt es? b) Wie groß darf der Speicher höchstens sein? Gib das Ergebnis in KiB an. c) Wie viele Lesezugriffe braucht der Mikrocontroller für eine 32-Bit-Zahl?

   <details>
   <summary>Lösung anzeigen</summary>

   a) 2¹⁶ = **65.536** Adressen.

   b) 65.536 Byte = 2¹⁶ Byte = 2⁶ · 2¹⁰ Byte = **64 KiB**.

   c) Eine 32-Bit-Zahl hat 32 : 8 = 4 Byte. Der Datenbus trägt 8 Bit = 1 Byte je Zugriff, also **4** Zugriffe.

   </details>

2. Ordne jede Aussage einem Baustein der Von-Neumann-Architektur zu (Steuerwerk, Rechenwerk, Speicherwerk, Ein-/Ausgabewerk, Adressbus, Datenbus, Steuerbus):
   a) prüft, ob zwei Zahlen gleich sind
   b) ein USB-Stick
   c) überträgt die Nummer der Speicherzelle, die gelesen werden soll
   d) entschlüsselt den Befehl „ADDIERE 9“
   e) hält die Variable c eines laufenden Programms
   f) meldet dem Speicher „Schreiben“

   <details>
   <summary>Lösung anzeigen</summary>

   a) **Rechenwerk**: Vergleiche sind Aufgabe der ALU.

   b) **Ein-/Ausgabewerk**: Der USB-Stick speichert zwar, ist aber ein Gerät an einer Schnittstelle, kein Arbeitsspeicher.

   c) **Adressbus**: Er trägt die Adresse, nur vom Prozessor weg.

   d) **Steuerwerk**: Es entschlüsselt Befehle und steuert dann die anderen Werke.

   e) **Speicherwerk**: Variablen eines laufenden Programms liegen im Arbeitsspeicher.

   f) **Steuerbus**: Lesen und Schreiben sind Steuersignale.

   </details>

3. Ein Kollege sagt: „Wenn ich den Prozessor gegen einen doppelt so schnellen tausche, rechnet jedes Programm doppelt so schnell.“ Begründe mit der Von-Neumann-Architektur, warum das oft nicht stimmt. Nenne zwei Möglichkeiten, wie Rechner den Engpass verkleinern.

   <details>
   <summary>Lösung anzeigen</summary>

   Bei von Neumann kommen Befehle und Daten über denselben Bus aus demselben Speicher, ein Zugriff nach dem anderen. Der Speicher ist viel langsamer als der Prozessor. Ein schnellerer Prozessor wartet deshalb oft nur schneller auf den Bus. Dieser **Von-Neumann-Flaschenhals** begrenzt die Geschwindigkeit, nicht allein der Prozessor.

   Möglichkeiten, den Engpass zu verkleinern (zwei genügen):

   - schnelle Zwischenspeicher (Cache) im Prozessor, damit häufig gebrauchte Befehle und Daten nicht über den Bus müssen
   - getrennte Caches für Befehle und Daten (modifizierte Harvard-Architektur), damit beides gleichzeitig geholt werden kann
   - ein breiterer Datenbus, der je Zugriff mehr Bytes überträgt
   - schnellerer Arbeitsspeicher und ein schnellerer Bus

   </details>

4. **Bonus:** Eure Firma baut eine Messstation mit einem Mikrocontroller in Harvard-Architektur. Ein Programm rechnet d = a + b + c mit den Befehlen LADE, ADDIERE, ADDIERE, SPEICHERE, HALT. Jeder Befehl außer HALT greift einmal auf Daten zu. a) Wie viele Takte braucht das Programm im Modell aus Teil 5 bei Harvard, wie viele bei von Neumann? b) Die Kundin möchte neue Programme über das Netzwerk schicken und sofort starten. Was musst du ihr zur Harvard-Architektur erklären?

   <details>
   <summary>Lösung anzeigen</summary>

   a) Es gibt 5 Befehle und 4 Datenzugriffe, zusammen 9 Speicherzugriffe.

   - **Von Neumann:** ein Zugriff je Takt, also **9 Takte**.
   - **Harvard:** Takt 1 holt den ersten Befehl. In jedem weiteren Takt greift ein Befehl auf Daten zu, während schon der nächste Befehl geholt wird: 4 weitere Takte, zusammen **5 Takte**.

   b) Bei Harvard liegen Programm und Daten in getrennten Speichern. Was über das Netzwerk kommt, landet zuerst als Daten im Datenspeicher. Von dort kann der Mikrocontroller es nicht als Programm ausführen. Das neue Programm muss erst in den Programmspeicher (meist Flash) geschrieben werden, etwa durch ein Update, und danach neu gestartet werden. Das ist umständlicher, schützt aber auch davor, dass eingeschleuste Daten als Befehle laufen.

   </details>

## Trainer

Die Stufen üben die Rechnungen aus Teil 3. Für die Prüfung solltest du vor allem die Speichergröße aus der Breite des Adressbusses sicher bestimmen.

```python
%schaubild 23-trainer 640 200
```

## Weiterlesen

- **Nächste Module:** 24 Die CPU bei der Arbeit (wie das Steuerwerk Befehle Schritt für Schritt abarbeitet), 25 Schneller rechnen (Cache und Pipeline gegen den Flaschenhals), 13 Bits, Bytes und Einheiten (Kilo und Kibi)
- **Lehrbuch:** Sascha Kersken, *IT-Handbuch für Fachinformatiker\*innen*, 10. Auflage, Kapitel 4 „Hardware“, Abschnitt 4.1 „Grundlagen“ (Von-Neumann-Rechner) und Abschnitt 4.2.1 „Aufbau und Aufgaben des Prozessors“ (Steuerwerk, ALU, Busse und ihre Breite)
- **Lernfeld:** LF 2 (Arbeitsplätze nach Kundenwunsch ausstatten)
