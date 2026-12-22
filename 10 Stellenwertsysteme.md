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

# 10 Stellenwertsysteme

Dein Heimrouter hat die Adresse 192.168.178.1, eine Farbe im Bildbearbeitungsprogramm hat einen Rotwert von 0 bis 255, und ein Byte kann genau 256 verschiedene Werte annehmen. Warum gerade 255 und 256? Die Antwort steckt darin, wie Computer Zahlen speichern: nicht mit zehn Ziffern wie wir, sondern mit nur zwei.

In diesem Modul lernst du, wie unser vertrautes Zehnersystem funktioniert, und überträgst das Prinzip auf das Zweiersystem. Danach kannst du in beide Richtungen umrechnen, eine der häufigsten Aufgaben in der Abschlussprüfung.

**Lernfelder 3 und 5 · AP1 ●●●**

## Lernziele

- Du erklärst die Begriffe Ziffer, Stelle, Stellenwert und Basis.
- Du erklärst, warum Computer mit dem Zweiersystem arbeiten.
- Du rechnest Zahlen aus dem Zweiersystem ins Zehnersystem um.
- Du rechnest Zahlen aus dem Zehnersystem ins Zweiersystem um, mit der Restwertmethode und mit der Subtraktionsmethode.
- Du berechnest, wie viele Werte n Bit darstellen können und wie viele Bit man für eine Zahl braucht.

```python
%load_ext schaubild
```

Dieses Modul hat sechs Teile:

1. Das Zehnersystem
2. Andere Basen
3. Das Zweiersystem
4. Vom Zehner- ins Zweiersystem
5. Wie viel passt in n Bit?
6. Gesamtbild: der Umrechner

## Teil 1: Das Zehnersystem

Wir schreiben Zahlen mit zehn **Ziffern**: 0, 1, 2 bis 9. Für größere Zahlen setzen wir Ziffern nebeneinander. Wie viel eine Ziffer wert ist, hängt davon ab, an welcher **Stelle** sie steht. In 304 bedeutet die 3 nicht drei, sondern drei Hunderter.

Jede Stelle hat einen **Stellenwert**: Einer, Zehner, Hunderter, Tausender. Jeder Stellenwert ist zehnmal so groß wie der rechts daneben. Die Zahl 10 heißt deshalb **Basis** dieses Systems. Die Stellenwerte sind Potenzen der Basis:

| Stelle (von rechts, ab 0) | 3 | 2 | 1 | 0 |
|---|---|---|---|---|
| Stellenwert | 10³ = 1000 | 10² = 100 | 10¹ = 10 | 10⁰ = 1 |

Den Wert einer Zahl erhältst du, indem du jede Ziffer mit ihrem Stellenwert malnimmst und alles addierst:

304 = 3 · 100 + 0 · 10 + 4 · 1

Ein System, in dem die Stelle den Wert bestimmt, heißt **Stellenwertsystem**. Das ist nicht selbstverständlich: Bei römischen Zahlen bedeutet X immer zehn, egal wo es steht.

Wichtig ist das **Bündeln**: Hast du zehn Einer, tauschst du sie gegen einen Zehner. Zehn Zehner werden zu einem Hunderter. Deshalb kommt keine Stelle über 9 hinaus.

```python
%schaubild 10-stellenwerttafel 640 390
```

**Probier aus:**

- Stelle 299 ein und klicke bei den Einern auf ▲. Welche Stellen ändern sich, und warum leuchten sie auf?
- Stelle 304 ein und klicke bei den Zehnern auf ▼. Bei den Zehnern steht eine 0. Woher kommt der Zehner, der abgezogen wird?
- Klicke bei den Hundertern dreimal auf ▲. Um wie viel ist die Zahl gewachsen?

> **Merke:** In einem Stellenwertsystem ist jede Stelle die Basis mal so viel wert wie die Stelle rechts daneben. Wert der Zahl = Summe aus Ziffer · Stellenwert.

## Teil 2: Andere Basen

Dass wir zehn Ziffern benutzen, liegt vermutlich an unseren zehn Fingern. Das Prinzip funktioniert aber mit jeder Basis. Im Fünfersystem gibt es nur die Ziffern 0 bis 4, und die Stellenwerte sind 1, 5, 25, 125 und so weiter. Allgemein gilt für die Basis b:

- Es gibt die Ziffern 0 bis b − 1.
- Die Stellenwerte sind b⁰ = 1, b¹ = b, b², b³ …

Weil die Ziffernfolge 101 in jeder Basis etwas anderes bedeutet, schreibt man die Basis klein darunter: 101₁₀ ist hunderteins, 101₂ ist fünf, 101₅ ist sechsundzwanzig (25 + 1).

Das Schaubild ist ein **Zählwerk**, wie es früher in Stromzählern steckte. Jede Rolle trägt so viele Ziffern, wie die Basis angibt. Dreht sich eine Rolle von der höchsten Ziffer weiter, springt sie auf 0 und nimmt die linke Nachbarrolle eins weiter mit. Das ist das Bündeln aus Teil 1.

```python
%schaubild 10-zaehlwerk 640 370
```

**Probier aus:**

- Zähle im Zehnersystem mit ▶▶ und beobachte, wann die zweite Rolle sich bewegt.
- Wähle das 5er-System und zähle mit +1 bis zum ersten Übertrag. Welche Zahl im Zehnersystem steht dann auf dem Zählwerk?
- Wähle das 2er-System. Was kommt nach 1? Und was nach 11?
- Zähle im 2er-System schnell bis zum Ende. Was passiert nach 111111?

> **Merke:** Basis b heißt: Ziffern von 0 bis b − 1, Stellenwerte sind Potenzen von b. Ist eine Stelle voll, gibt es einen Übertrag in die nächste.

## Teil 3: Das Zweiersystem

Computer rechnen im Zweiersystem, auch **Binärsystem** oder **Dualsystem** genannt. Der Grund ist technisch: Ein elektronisches Bauteil kann zwei Zustände sehr zuverlässig unterscheiden, etwa Spannung an oder aus. Zehn verschiedene Spannungsstufen sauber auseinanderzuhalten wäre viel schwieriger und störanfälliger. Beispiele für zwei Zustände:

| Wo | 0 | 1 |
|---|---|---|
| Schalter | aus | an |
| Transistor im Prozessor | sperrt | leitet |
| Speicherzelle im Arbeitsspeicher | Kondensator leer | Kondensator geladen |
| Lochkarte (früher) | kein Loch | Loch |

Der Kondensator gilt für den Arbeitsspeicher (DRAM). Register und Cache im Prozessor speichern ein Bit anders, nämlich mit einer Schaltung aus mehreren Transistoren (Modul 22).

Eine einzelne Binärziffer heißt **Bit** (aus *binary digit*). Acht Bit zusammen sind ein **Byte**. Die Stellenwerte im Zweiersystem sind die **Zweierpotenzen**: 1, 2, 4, 8, 16, 32, 64, 128 und so weiter.

Das Bit ganz links hat den größten Stellenwert und heißt **höchstwertiges Bit** (englisch *most significant bit*, MSB). Das ganz rechts heißt **niedrigstwertiges Bit** (*least significant bit*, LSB). Damit lange Bitfolgen lesbar bleiben, schreibt man sie in Vierergruppen: 0010 1101₂. In Programmiersprachen siehst du auch die Schreibweise `0b00101101`.

**Umrechnen ins Zehnersystem:** Da jede Ziffer nur 0 oder 1 ist, musst du nichts malnehmen. Addiere einfach die Stellenwerte aller Einsen:

0010 1101₂ = 32 + 8 + 4 + 1 = 45

```python
%schaubild 10-bitlampen 640 300
```

**Probier aus:**

- Schalte alle Lampen an. Welche Zahl ergibt sich? Rechne nach: 128 + 64 + … + 1.
- Schalte die sieben rechten Lampen an (das ist 127) und drücke +1. Wie viele Bits ändern sich auf einmal?
- Stelle nacheinander einige ungerade Zahlen ein. Was haben sie gemeinsam?
- Welche Zahl ergibt sich, wenn nur das höchstwertige Bit leuchtet?

> **Merke:** Binär nach dezimal: die Stellenwerte aller Einsen addieren. Die Stellenwerte von rechts nach links: 1, 2, 4, 8, 16, 32, 64, 128.

## Teil 4: Vom Zehner- ins Zweiersystem

Für die andere Richtung gibt es zwei Verfahren.

Die **Restwertmethode** funktioniert für jede Basis. Du teilst die Zahl durch 2 und schreibst den Rest auf. Das Ergebnis teilst du wieder durch 2, und so weiter, bis 0 herauskommt. Die Reste, **von unten nach oben** gelesen, ergeben die Binärzahl:

| Rechnung | Rest |
|---|---|
| 45 : 2 = 22 | 1 |
| 22 : 2 = 11 | 0 |
| 11 : 2 = 5 | 1 |
| 5 : 2 = 2 | 1 |
| 2 : 2 = 1 | 0 |
| 1 : 2 = 0 | 1 |

Von unten nach oben gelesen: 101101₂, mit acht Bit geschrieben 0010 1101₂.

Warum von unten? Der erste Rest sagt, ob die Zahl gerade oder ungerade ist. Er ist also das Bit für die Einer (2⁰) und gehört ganz nach rechts.

Die **Subtraktionsmethode** geht von oben aus. Du prüfst für jeden Stellenwert von 128 abwärts, ob er in den Rest der Zahl passt. Passt er, ist das Bit 1 und du ziehst den Stellenwert ab. Passt er nicht, ist das Bit 0. Für Zahlen bis 255 ist das oft schneller, wenn du die Zweierpotenzen auswendig kennst.

```python
%schaubild 10-umwandeln 640 505
```

**Probier aus:**

- Gehe für 45 mit ▶ durch beide Methoden. Kommt dasselbe heraus?
- Stelle 200 ein. Mit welcher Methode bist du schneller am Ziel?
- Stelle 128 und dann 127 ein. Wie viele Reste sind jeweils 1?
- Beobachte die Lampen: In welcher Reihenfolge füllt jede Methode die Bits?

> **Merke:** Restwertmethode: fortgesetzt durch 2 teilen, Reste von unten nach oben lesen. Subtraktionsmethode: von 128 abwärts den größten passenden Stellenwert abziehen.

## Teil 5: Wie viel passt in n Bit?

Mit einem Bit gibt es zwei Möglichkeiten: 0 und 1. Mit zwei Bit sind es vier: 00, 01, 10, 11. Jedes weitere Bit verdoppelt die Anzahl, denn jedes bisherige Muster gibt es einmal mit einer 0 und einmal mit einer 1 davor. Mit **n Bit** gibt es also **2ⁿ** verschiedene Muster.

Da eines der Muster für die 0 gebraucht wird, ist die größte darstellbare Zahl **2ⁿ − 1**. Deshalb reicht ein Byte (8 Bit) von 0 bis 255: Es sind 256 Werte, aber der erste ist die 0.

Oft wird die Frage umgekehrt gestellt: Wie viele Bit braucht man mindestens, um die Zahlen bis zu einem bestimmten Wert zu speichern? Gesucht ist das kleinste n mit 2ⁿ − 1 ≥ Wert. Für Zahlen bis 1000 sind es 10 Bit, denn 2⁹ − 1 = 511 reicht nicht, 2¹⁰ − 1 = 1023 reicht.

```python
%schaubild 10-bitbreite 640 450
```

**Probier aus:**

- Gehe mit + von 1 bis 5 Bit und zähle jeweils die Muster.
- Stelle 8 Bit ein. Welche Beispiele aus der rechten Tabelle kennst du schon?
- Stelle 32 Bit ein. Gut vier Milliarden Adressen klingt nach viel. Reicht das für alle Geräte der Welt?

> **Merke:** n Bit ergeben 2ⁿ Werte, von 0 bis 2ⁿ − 1. Ein Byte hat 8 Bit und damit 256 Werte von 0 bis 255.

## Teil 6: Gesamtbild: der Umrechner

Im Umrechner kommt alles zusammen. Er arbeitet mit 16 Bit, also zwei Byte. Du kannst auf drei Wegen eine Zahl eingeben: Lampen anklicken, eine Dezimalzahl eintippen oder ein Bitmuster eintippen. Die anderen Darstellungen ziehen sofort nach.

```python
%schaubild 10-umrechner 640 370
```

**Probier aus:**

- Tippe als Dezimalzahl dein Geburtsjahr ein. Wie viele Bit braucht es ohne führende Nullen?
- Tippe 256 ein. Warum leuchtet nur eine einzige Lampe?
- Tippe als Bitmuster 1111 1111 1111 1111 ein. Welche Zahl ist das, und wie hängt sie mit 2¹⁶ zusammen?
- Hole dir eine Zufallszahl, decke die Dezimalzahl mit der Hand ab und rechne sie aus den Lampen selbst aus.

Drei Dinge lohnen einen genaueren Blick:

- **Die 0 zählt mit.** Mit n Bit gibt es 2ⁿ Werte, die größte Zahl ist aber 2ⁿ − 1. Dieser Unterschied um eins ist eine beliebte Falle in Prüfungen.
- **Eine angehängte 0 verdoppelt.** Hängst du an eine Binärzahl rechts eine 0 an, rückt jede Ziffer eine Stelle nach links und ist doppelt so viel wert. Im Zehnersystem verzehnfacht eine angehängte 0 die Zahl.
- **Ungerade Zahlen enden auf 1.** Alle Stellenwerte außer dem letzten sind gerade. Ob eine Binärzahl gerade oder ungerade ist, entscheidet also allein das niedrigstwertige Bit.

## Auf einen Blick

| n | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 16 | 32 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2ⁿ | 1 | 2 | 4 | 8 | 16 | 32 | 64 | 128 | 256 | 512 | 1024 | 65.536 | 4.294.967.296 |

- **Stellenwertsystem zur Basis b:** Ziffern 0 bis b − 1, Stellenwerte b⁰, b¹, b², …
- **Wert einer Zahl:** Summe aus Ziffer · Stellenwert
- **Binär → dezimal:** Stellenwerte aller Einsen addieren
- **Dezimal → binär:** Restwertmethode (durch 2 teilen, Reste von unten nach oben) oder Subtraktionsmethode (größte passende Zweierpotenz abziehen)
- **n Bit:** 2ⁿ Werte, von 0 bis 2ⁿ − 1
- **Bit:** eine Binärziffer. **Byte:** 8 Bit, Werte 0 bis 255
- **MSB:** höchstwertiges Bit (links). **LSB:** niedrigstwertiges Bit (rechts)

## Übungen

1. Rechne ins Zehnersystem um: a) 1011 0110₂ b) 0110 0100₂

   <details>
   <summary>Lösung anzeigen</summary>

   a) 128 + 32 + 16 + 4 + 2 = 182
   b) 64 + 32 + 4 = 100

   </details>

2. Rechne mit der Restwertmethode ins Zweiersystem um und gib das Ergebnis mit 8 Bit an: a) 200 b) 77

   <details>
   <summary>Lösung anzeigen</summary>

   a) 200 : 2 = 100 Rest 0, 100 : 2 = 50 Rest 0, 50 : 2 = 25 Rest 0, 25 : 2 = 12 Rest 1, 12 : 2 = 6 Rest 0, 6 : 2 = 3 Rest 0, 3 : 2 = 1 Rest 1, 1 : 2 = 0 Rest 1. Von unten nach oben: 1100 1000₂.
   Probe: 128 + 64 + 8 = 200.

   b) 77 : 2 = 38 Rest 1, 38 : 2 = 19 Rest 0, 19 : 2 = 9 Rest 1, 9 : 2 = 4 Rest 1, 4 : 2 = 2 Rest 0, 2 : 2 = 1 Rest 0, 1 : 2 = 0 Rest 1. Von unten nach oben: 100 1101₂, mit 8 Bit 0100 1101₂.
   Probe: 64 + 8 + 4 + 1 = 77.

   </details>

3. Ein Kunde lässt für sein Lager Etiketten mit Barcodes drucken. Jedes Fach bekommt eine Nummer von 0 bis 1500. Wie viele Bit braucht eine Fachnummer mindestens? Wie viele Fächer könnte man mit dieser Bitzahl höchstens nummerieren?

   <details>
   <summary>Lösung anzeigen</summary>

   Gesucht ist das kleinste n mit 2ⁿ − 1 ≥ 1500. Mit 10 Bit ist die größte Zahl 2¹⁰ − 1 = 1023, das reicht nicht. Mit 11 Bit ist sie 2¹¹ − 1 = 2047, das reicht. Man braucht also **11 Bit**. Damit lassen sich 2¹¹ = **2048** Fächer nummerieren (Nummern 0 bis 2047).

   </details>

4. **Bonus:** Hängt man an eine Binärzahl rechts eine 0 an, verdoppelt sich ihr Wert. Begründe das mit den Stellenwerten. Was bewirkt eine angehängte 0 im Fünfersystem? Und was passiert im Zweiersystem, wenn du statt einer 0 eine 1 anhängst?

   <details>
   <summary>Lösung anzeigen</summary>

   Durch das Anhängen rückt jede Ziffer eine Stelle nach links. Ihr Stellenwert wird dabei mit der Basis malgenommen, im Zweiersystem also verdoppelt. Die neue Stelle ganz rechts ist 0 und trägt nichts bei. Beispiel: 101₂ = 5, 1010₂ = 10.

   Im Fünfersystem wird jeder Stellenwert mit 5 malgenommen, die Zahl verfünffacht sich: 12₅ = 7, 120₅ = 35.

   Hängt man eine 1 an, kommt zum verdoppelten Wert noch 1 dazu: aus x wird 2 · x + 1. Beispiel: 101₂ = 5, 1011₂ = 11.

   </details>

## Trainer

Übe die Umrechnungen, bis sie sitzen. Für die Prüfung solltest du binär → dezimal mit 8 Bit in unter einer Minute schaffen.

```python
%schaubild 10-trainer 640 200
```

## Weiterlesen

- **Nächste Module:** 11 Hexadezimal und Oktal (kürzere Schreibweise für Bitmuster), 12 Binär rechnen (Addition, Überlauf, negative Zahlen)
- **Lehrbuch:** Sascha Kersken, *IT-Handbuch für Fachinformatiker*, Kapitel 2.3 „Informationsspeicherung im Computer“
- **Lernfelder:** LF 3 (IP-Adressen und Subnetzmasken bauen darauf auf), LF 5 (Daten im Computer darstellen)
