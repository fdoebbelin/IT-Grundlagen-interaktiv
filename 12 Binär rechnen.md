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

# 12 Binär rechnen

Ein Prozessor rechnet Milliarden Mal pro Sekunde, aber er kann im Kern nur sehr wenig: Bits addieren und Bits verschieben. Abziehen, negative Zahlen, Verdoppeln und Halbieren führt er alles darauf zurück. Dabei hat jedes Ergebnis eine feste Breite, zum Beispiel 8 Bit. Was nicht hineinpasst, geht verloren.

In diesem Modul rechnest du schriftlich im Zweiersystem, wie du es aus der Grundschule kennst. Du siehst, was passiert, wenn ein Ergebnis zu groß wird, wie ein Computer negative Zahlen speichert und warum er zum Subtrahieren nur addieren muss.

**Lernfeld 5 · AP1 ●●●**

## Lernziele

- Du addierst Binärzahlen schriftlich und notierst die Überträge.
- Du erkennst einen Überlauf, wenn ein Ergebnis nicht in die feste Bitbreite passt.
- Du stellst negative Zahlen im Zweierkomplement dar und liest sie wieder ab.
- Du subtrahierst, indem du das Zweierkomplement addierst.
- Du erklärst, warum Schieben nach links verdoppelt und nach rechts halbiert.

```python
%load_ext schaubild
```

Dieses Modul hat sechs Teile:

1. Binär addieren
2. Feste Bitbreite und Überlauf
3. Negative Zahlen: das Zweierkomplement
4. Subtrahieren durch Addieren
5. Schieben: mal 2 und durch 2
6. Gesamtbild: ein Rechenwerk für 8 Bit

## Teil 1: Binär addieren

Binärzahlen addierst du genau wie Dezimalzahlen: Du schreibst sie untereinander und rechnest Spalte für Spalte, von rechts nach links. Wird eine Spalte zu groß, schreibst du die letzte Ziffer hin und nimmst den Rest als **Übertrag** in die nächste Spalte mit.

Im Zehnersystem passiert das ab 10, im Zweiersystem schon ab 2. In einer Spalte stehen höchstens drei Einsen: eine aus jeder Zahl und eine aus dem Übertrag. Deshalb gibt es nur vier Fälle:

| In der Spalte | Summe | schreibe | Übertrag |
|---|---|---|---|
| keine 1 | 0 | 0 | 0 |
| eine 1 | 1 | 1 | 0 |
| zwei Einsen | 2 = 10₂ | 0 | 1 |
| drei Einsen | 3 = 11₂ | 1 | 1 |

Der Übertrag ist oft eine Kette: Eine 1 wandert über mehrere Spalten nach links, weil sie in jeder Spalte wieder auf eine 1 trifft. Im Beispiel 91 + 46 entstehen so sechs Überträge hintereinander.

```python
%schaubild 12-addition 640 460
```

**Probier aus:**

- Gehe das Beispiel 91 + 46 mit ▶ durch. In welchen Spalten gilt die Regel „1 + 1 + 1“?
- Stelle A = 0000 1111 und B = 0000 0001 ein. Wie weit wandert der Übertrag?
- Stelle zwei Zahlen ein, deren Summe größer als 255 ist. Was passiert am Ende in der linken Spalte?

> **Merke:** Binär addieren: Spalte für Spalte von rechts. 1 + 1 = 10₂ (schreibe 0, Übertrag 1), 1 + 1 + 1 = 11₂ (schreibe 1, Übertrag 1).

## Teil 2: Feste Bitbreite und Überlauf

Auf Papier kannst du immer noch eine Stelle davorschreiben. Im Computer hat jede Zahl eine feste **Bitbreite**: Ein Speicherplatz für 8 Bit hat genau acht Stellen, nicht neun. Ergibt eine Rechnung eine größere Zahl, fehlt für das oberste Bit der Platz. Es geht verloren, und übrig bleibt ein falsches Ergebnis. Das heißt **Überlauf** (englisch *overflow*).

Am besten stellt man sich die Zahlen einer festen Bitbreite im Kreis vor, wie die Stunden auf einer Uhr. Mit 4 Bit gibt es 16 Muster, von 0000 bis 1111. Addieren heißt, im Uhrzeigersinn weiterzuzählen. Nach 1111 kommt wieder 0000. Wer über diese Nahtstelle läuft, hat einen Überlauf.

Das Schaubild zeigt den Ring für 4 Bit, damit alle Muster Platz haben. Für 8 Bit funktioniert er genauso, nur mit 256 Stellen. Dann ergibt zum Beispiel 200 + 100 nicht 300, sondern 300 − 256 = 44.

```python
%schaubild 12-zahlenring 640 430
```

**Probier aus:**

- Drücke „+ Summand“. Der Zeiger rechnet 13 + 5. Wo landet er, und was steht im Speicher?
- Stelle den Summanden auf 15 und addiere ein paar Mal. Wo landet der Zeiger jedes Mal, verglichen mit seinem Start?
- Drücke „auf 0“ und dann „−1“. Welches Bitmuster steht jetzt im Speicher?

> **Merke:** Eine Zahl mit n Bit reicht von 0 bis 2ⁿ − 1. Ist ein Ergebnis größer, fällt das oberste Bit weg: ein Überlauf. Mit 8 Bit ist 200 + 100 = 44.

## Teil 3: Negative Zahlen: das Zweierkomplement

Bisher waren alle Zahlen positiv. Für negative Zahlen braucht der Computer ein Vorzeichen, aber er hat nur Bits. Die Lösung heißt **Zweierkomplement**: Man teilt den Zahlenring in zwei Hälften. Die Muster mit einer führenden 0 sind wie bisher die Zahlen ab 0 aufwärts. Die Muster mit einer führenden 1 sind die negativen Zahlen. Sie liegen dort, wo man vom Nullpunkt aus rückwärts hinzählt: Ein Schritt rückwärts von 0000 führt zu 1111, also ist 1111 die −1.

Mit 4 Bit reicht der Bereich damit von −8 bis 7, mit 8 Bit von −128 bis 127. Allgemein gilt für n Bit: von −2ⁿ⁻¹ bis 2ⁿ⁻¹ − 1. Es gibt eine negative Zahl mehr als positive, weil die 0 in der positiven Hälfte liegt.

So bildest du das Muster für −x:

1. Schreibe x als Binärzahl mit der vollen Bitbreite.
2. Drehe alle Bits um: aus 0 wird 1, aus 1 wird 0. Das allein heißt **Einerkomplement**.
3. Addiere 1.

Beispiel mit 8 Bit: 5 = 0000 0101. Umgedreht: 1111 1010. Plus 1: **1111 1011** = −5.

Dieselbe Regel funktioniert auch rückwärts. Willst du wissen, welche Zahl 1111 1011 ist, bildest du wieder das Zweierkomplement und erhältst 0000 0101, also ist das Muster −5. Es gibt noch einen zweiten Weg: Im Zweierkomplement zählt das höchste Bit nicht +128, sondern −128. Dann ist 1111 1011 = −128 + 64 + 32 + 16 + 8 + 2 + 1 = −5.

Ob ein Bitmuster eine Zahl mit oder ohne Vorzeichen ist, sieht man ihm nicht an. 1111 1011 ist ohne Vorzeichen 251 und mit Vorzeichen −5. Das legt das Programm fest, etwa durch den Datentyp einer Variablen.

```python
%schaubild 12-zweierkomplement 640 490
```

**Probier aus:**

- Gehe für x = 5 mit ▶ durch beide Schritte. Wo liegt das umgedrehte Muster im Ring, und wo liegt −x?
- Klicke im Ring auf 3, dann auf −3. Wo liegen x und −x zueinander?
- Bilde −0. Was passiert mit der 1, die du addierst?
- Bilde −(−8). Warum klappt das nicht?

> **Merke:** −x im Zweierkomplement: alle Bits umdrehen, dann 1 addieren. Eine führende 1 bedeutet negativ. 8 Bit mit Vorzeichen reichen von −128 bis 127.

## Teil 4: Subtrahieren durch Addieren

Das Zweierkomplement hat einen großen Vorteil: Ein Rechenwerk braucht keine eigene Schaltung zum Subtrahieren. Statt A − B rechnet es A + (−B):

1. −B bilden: Bits von B umdrehen, 1 addieren.
2. A und −B schriftlich addieren.
3. Entsteht ein Übertrag in eine 9. Stelle, fällt er weg.

Beispiel 45 − 23 mit 8 Bit:

| | Bitmuster | Wert |
|---|---|---|
| B | 0001 0111 | 23 |
| umgedreht | 1110 1000 | |
| + 1 = −B | 1110 1001 | −23 |
| A | 0010 1101 | 45 |
| A + (−B) | **1** 0001 0110 | |
| ohne 9. Bit | 0001 0110 | 22 |

Ist B größer als A, entsteht kein 9. Bit, und das Ergebnis beginnt mit einer 1. Es ist negativ: 23 − 45 ergibt 1110 1010 = −22.

Dass die Rechnung aufgeht, siehst du am Zahlenring: −B zu addieren heißt, so weit vorwärts zu zählen, dass man nach einer ganzen Runde B Stellen vor dem Start landet. Das 9. Bit ist genau diese ganze Runde.

```python
%schaubild 12-subtraktion 640 440
```

**Probier aus:**

- Gehe 45 − 23 mit ▶ durch. In welchem Schritt entsteht das 9. Bit?
- Stelle A = 23 und B = 45 ein. Woran erkennst du am Ergebnis, dass es negativ ist?
- Stelle A und B auf denselben Wert. Welches Muster kommt heraus, und was passiert mit dem Übertrag?
- Stelle B = 0 ein. Was ist −0?

> **Merke:** A − B = A + (−B). Das Rechenwerk bildet das Zweierkomplement von B und addiert. Ein Übertrag in die 9. Stelle wird gestrichen.

## Teil 5: Schieben: mal 2 und durch 2

In Modul 10 hast du gesehen: Hängt man an eine Binärzahl rechts eine 0 an, verdoppelt sich ihr Wert. Ein Rechenwerk macht das mit fester Bitbreite, indem es alle Bits eine Stelle nach links **schiebt** (*shift*). Rechts rückt eine 0 nach, links fällt ein Bit hinaus. Bei Zahlen ohne Vorzeichen gilt: War es eine 1, gibt es einen Überlauf.

Mit Vorzeichen kommt es auf das höchste Bit an. Ändert es sich beim Schieben, hat das Ergebnis das falsche Vorzeichen, und das ist ein Überlauf. Beispiel: 0100 0000₂ = 64 wird zu 1000 0000₂. Hinausgefallen ist nur eine 0, trotzdem steht dort mit Vorzeichen −128 statt 128. Das nächste Schaubild rechnet ohne Vorzeichen.

Schieben nach rechts halbiert. Das Bit, das rechts hinausfällt, ist der Rest der Division durch 2. Aus 13 = 0000 1101 wird 0000 0110 = 6, und die hinausgefallene 1 ist der Rest: 13 : 2 = 6 Rest 1.

Schieben ist für einen Prozessor viel einfacher als Malnehmen oder Teilen. Darum ersetzen Compiler eine Multiplikation mit 2, 4 oder 8 oft durch Schieben um eine, zwei oder drei Stellen.

```python
%schaubild 12-schieben 640 350
```

**Probier aus:**

- Schiebe 13 fünfmal nach links. Bei welchem Schritt stimmt das Ergebnis nicht mehr?
- Drücke „auf 1“ und schiebe nach links, bis die 1 hinausfällt. Welche Zahlen erscheinen?
- Stelle eine ungerade Zahl ein und schiebe nach rechts. Was fällt hinaus?

> **Merke:** Einmal nach links schieben = mal 2, einmal nach rechts schieben = durch 2 (ganzzahlig). Ohne Vorzeichen zeigt eine links hinausgeschobene 1 einen Überlauf an, mit Vorzeichen ein geändertes höchstes Bit. Rechts ist das hinausgeschobene Bit der Rest.

## Teil 6: Gesamtbild: ein Rechenwerk für 8 Bit

Im Prozessor übernimmt das **Rechenwerk** diese Aufgaben (englisch *arithmetic logic unit*, ALU, mehr dazu in Modul 23). Das Schaubild ist ein kleines Rechenwerk für 8 Bit. Es addiert, subtrahiert über das Zweierkomplement und schiebt. Rechts steht, was das Ergebnis bedeutet, und zwar in beiden Deutungen: ohne Vorzeichen (0 bis 255) und mit Vorzeichen (−128 bis 127).

Das Rechenwerk weiß nicht, welche Deutung gemeint ist. Es liefert ein Bitmuster und meldet zusätzlich, ob es einen Übertrag oder einen Überlauf gab. Welche Meldung zählt, entscheidet das Programm.

```python
%schaubild 12-rechenwerk 640 430
```

**Probier aus:**

- Am Anfang steht 200 + 100. In welcher Deutung stimmt das Ergebnis?
- Tippe A = 100 und B = 100 ein. Stimmt das Ergebnis jetzt?
- Wähle „A − B“ und tippe A = −5, B = 7 ein. Warum entsteht ein 9. Bit, obwohl das Ergebnis negativ ist?
- Wähle „A : 2“ und tippe A = −6 ein. Was geht schief?

Drei Dinge lohnen einen genaueren Blick:

- **Übertrag und Überlauf sind zwei Meldungen.** Ohne Vorzeichen ist eine Addition falsch, wenn ein Übertrag in die 9. Stelle entsteht. Mit Vorzeichen ist sie falsch, wenn zwei Zahlen mit gleichem Vorzeichen ein Ergebnis mit anderem Vorzeichen liefern, etwa 100 + 100 = −56. Prozessoren melden beides getrennt, in eigenen Statusbits, den **Flags**.
- **Das 9. Bit beim Subtrahieren ist kein Fehler.** Bei A + (−B) entsteht es immer dann, wenn A ohne Vorzeichen gelesen mindestens so groß ist wie B und B nicht 0 ist. Es ist die eine Runde um den Zahlenring, die beim Bilden von −B dazukam.
- **Negative Zahlen schiebt man anders.** Beim Rechtsschieben rückt von links eine 0 nach. Für negative Zahlen ist das falsch, aus −6 wird 125. Prozessoren kennen deshalb auch ein **arithmetisches Schieben**, das die führende 1 kopiert: Aus 1111 1010 (−6) wird 1111 1101 (−3).

## Auf einen Blick

| Rechnung | Regel |
|---|---|
| 0 + 0 | 0 |
| 0 + 1 | 1 |
| 1 + 1 | 10₂: schreibe 0, Übertrag 1 |
| 1 + 1 + 1 | 11₂: schreibe 1, Übertrag 1 |

| Bitbreite | ohne Vorzeichen | mit Vorzeichen (Zweierkomplement) |
|---|---|---|
| 4 Bit | 0 bis 15 | −8 bis 7 |
| 8 Bit | 0 bis 255 | −128 bis 127 |
| 16 Bit | 0 bis 65.535 | −32.768 bis 32.767 |
| n Bit | 0 bis 2ⁿ − 1 | −2ⁿ⁻¹ bis 2ⁿ⁻¹ − 1 |

- **Überlauf:** Das Ergebnis passt nicht in die feste Bitbreite. Das oberste Bit geht verloren.
- **Zweierkomplement von x (= −x):** alle Bits umdrehen, 1 addieren. Funktioniert in beide Richtungen.
- **Führende 1** (mit Vorzeichen): Die Zahl ist negativ. Das höchste Bit zählt −2ⁿ⁻¹, bei 8 Bit −128.
- **Subtraktion:** A − B = A + (−B), ein Übertrag in die 9. Stelle fällt weg.
- **Schieben:** links = · 2, rechts = : 2 (Rest fällt hinaus). Überlauf beim Linksschieben: ohne Vorzeichen, wenn eine 1 hinausfällt, mit Vorzeichen, wenn sich das höchste Bit ändert

## Übungen

1. Addiere schriftlich mit 8 Bit: 0110 1101₂ + 0011 0110₂. Gib das Ergebnis binär und dezimal an. Stimmt es, wenn beide Zahlen ohne Vorzeichen gemeint sind? Stimmt es mit Vorzeichen?

   <details>
   <summary>Lösung anzeigen</summary>

   <pre>
   Übertrag  1111 1
             0110 1101
           + 0011 0110
           -----------
             1010 0011
   </pre>

   Ergebnis: 1010 0011₂ = 163.

   Ohne Vorzeichen stimmt das: 109 + 54 = 163, und 163 passt in 8 Bit (höchstens 255). Es gibt keinen Übertrag in eine 9. Stelle.

   Mit Vorzeichen stimmt es nicht: 109 + 54 = 163 ist größer als 127. Das Ergebnis beginnt mit einer 1 und bedeutet −93. Zwei positive Zahlen ergeben eine negative, also ein Überlauf.

   </details>

2. Stelle mit 8 Bit im Zweierkomplement dar: a) −42 b) −100. c) Welche Zahl mit Vorzeichen ist 1011 1100₂?

   <details>
   <summary>Lösung anzeigen</summary>

   a) 42 = 0010 1010, umgedreht 1101 0101, plus 1: **1101 0110**

   b) 100 = 0110 0100, umgedreht 1001 1011, plus 1: **1001 1100**

   c) Die führende 1 zeigt eine negative Zahl. Umgedreht 0100 0011, plus 1: 0100 0100 = 68. Also **−68**. Probe mit dem zweiten Weg: −128 + 32 + 16 + 8 + 4 = −68.

   </details>

3. Ein Sensor im Kühlhaus speichert die Temperatur in Grad Celsius als 8-Bit-Zahl mit Vorzeichen. Morgens misst er 6 °C, also 0000 0110₂. Abends ist es 14 Grad kälter. Berechne 6 − 14 im Zweierkomplement und gib das Bitmuster an, das der Sensor abends speichert.

   <details>
   <summary>Lösung anzeigen</summary>

   −14 bilden: 14 = 0000 1110, umgedreht 1111 0001, plus 1: 1111 0010.

   <pre>
             0000 0110   (6)
           + 1111 0010   (−14)
           -----------
             1111 1000
   </pre>

   Es entsteht kein 9. Bit. Das Ergebnis **1111 1000₂** beginnt mit einer 1 und ist negativ: umgedreht 0000 0111, plus 1: 0000 1000 = 8. Der Sensor speichert also −8 °C.

   </details>

4. **Bonus:** Ein Programm halbiert Zahlen mit Vorzeichen, indem es sie um eine Stelle nach rechts schiebt. Für 1111 1010₂ liefert es 0111 1101₂. Welche Zahlen sind das? Erkläre den Fehler und wie man ihn vermeidet.

   <details>
   <summary>Lösung anzeigen</summary>

   1111 1010₂ ist mit Vorzeichen −6. Das Ergebnis 0111 1101₂ ist 125, richtig wäre −3.

   Beim Rechtsschieben rückt von links eine 0 nach. Damit wird aus der führenden 1 eine 0, und das Vorzeichen geht verloren. Dieses **logische Schieben** passt nur für Zahlen ohne Vorzeichen.

   Für Zahlen mit Vorzeichen braucht man das **arithmetische Schieben**: Von links rückt eine Kopie des höchsten Bits nach. Aus 1111 1010 wird dann 1111 1101 = −3.

   </details>

## Trainer

Die Stufen folgen den Teilen des Moduls. Für die Prüfung solltest du vor allem das Zweierkomplement in beide Richtungen sicher beherrschen.

```python
%schaubild 12-trainer 640 200
```

## Weiterlesen

- **Nächste Module:** 11 Hexadezimal und Oktal (Bitmuster kürzer schreiben), 21 Rechnen mit Gattern (wie ein Addierer aus Gattern entsteht), 23 Die Von-Neumann-Architektur (wo das Rechenwerk im Prozessor sitzt)
- **Lehrbuch:** Sascha Kersken, *IT-Handbuch für Fachinformatiker\*innen*, 10. Auflage, Abschnitt 2.3.2 „Bits und Bytes“, Unterabschnitt „Binäre Speicherung verschiedener Daten“
- **Lernfeld:** LF 5 (Daten im Computer darstellen und verarbeiten)
