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

# 24 Die CPU bei der Arbeit

Du tippst auf ein Symbol, und eine App öffnet sich. Dahinter führt der Prozessor Millionen winziger Befehle aus: eine Zahl laden, zwei Zahlen addieren, das Ergebnis ablegen, zu einer anderen Stelle springen. Jeder einzelne Befehl ist so einfach, dass du ihn von Hand nachspielen kannst.

Genau das machst du in diesem Modul. Dein Rechner heißt **Kleiner Klaus**. Er ist ausgedacht, hat nur 16 Speicherzellen und kennt acht Befehle. Er arbeitet aber nach demselben Prinzip wie der Prozessor in deinem PC.

**Lernfeld 2 · AP1 ●●**

## Lernziele

- Du nennst die wichtigsten Register eines Prozessors und erklärst, wofür sie da sind.
- Du liest einen Maschinenbefehl als Bitmuster aus Befehlscode und Adresse.
- Du beschreibst den Befehlszyklus mit den Phasen Holen, Dekodieren und Ausführen.
- Du erklärst, wie Sprünge und Flags aus einer Liste von Befehlen Schleifen und Entscheidungen machen.
- Du verfolgst ein kleines Programm Schritt für Schritt und gibst an, was in den Registern steht.

```python
%load_ext schaubild
```

Dieses Modul hat fünf Teile:

1. Register: Merkzettel im Prozessor
2. Befehle sind Bitmuster
3. Der Befehlszyklus
4. Sprünge und Flags
5. Gesamtbild: Der Kleine Klaus

## Teil 1: Register: Merkzettel im Prozessor

In Modul 23 hast du gesehen, wie Befehle und Daten über den Bus in den Prozessor kommen. Dort brauchen sie einen Platz. Diese Plätze heißen **Register**: sehr kleine, sehr schnelle Speicher direkt im Prozessor. Ein Register hält meist nur eine einzige Zahl.

Der Kleine Klaus hat diese Register:

| Register | enthält | gehört zum |
|---|---|---|
| **Befehlszähler** (*program counter*, PC, auch Befehlszeiger) | die Adresse des nächsten Befehls | Steuerwerk |
| **Befehlsregister** (*instruction register*, IR) | den Befehl, der gerade ausgeführt wird | Steuerwerk |
| **Akkumulator** (kurz Akku) | die Zahl, mit der gerade gerechnet wird, und danach das Ergebnis | Rechenwerk |
| **Flags** (Statusbits) | einzelne Bits, die sich merken, wie die letzte Rechnung ausging | Rechenwerk |

Der Name Befehlszähler führt leicht in die Irre: Er zählt nicht, wie viele Befehle schon gelaufen sind. Er zeigt auf die Speicherzelle, aus der der nächste Befehl kommt.

Das Schaubild führt das Programm „c = a + b“ aus Modul 23 aus. Der grüne Pfeil zeigt auf den nächsten Befehl.

```python
%schaubild 24-register 640 360
```

**Probier aus:**

- Klicke alle vier Register an und lies, wofür sie da sind.
- Führe mit ▶ den ersten Befehl aus. Welcher Befehl steht im Befehlsregister, und auf welche Zelle zeigt der Befehlszähler?
- Gehe weiter bis zum dritten Befehl. Was steht danach in Zelle 10, und was steht noch im Akkumulator?

> **Merke:** Register sind kleine, schnelle Speicher im Prozessor. Der Befehlszähler enthält die Adresse des nächsten Befehls, das Befehlsregister den aktuellen Befehl, der Akkumulator die Zahl, mit der gerechnet wird.

## Teil 2: Befehle sind Bitmuster

Im Speicher gibt es nur Bits. Auch ein Befehl wie „LADE 8“ ist dort ein Bitmuster, ein **Maschinenbefehl**. Beim Kleinen Klaus passt jeder Befehl in ein Byte:

- Die linken 4 Bit sind der **Befehlscode** (*opcode*). Er sagt, was zu tun ist.
- Die rechten 4 Bit sind die **Adresse**. Sie sagt, welche Speicherzelle gemeint ist. Mit 4 Bit gibt es 2⁴ = 16 Adressen, von 0 bis 15.

| Befehlscode | Befehl | Bedeutung |
|---|---|---|
| 0000 | HALT | Programm beenden |
| 0001 | LADE n | Wert aus Zelle n in den Akkumulator holen |
| 0010 | SPEICHERE n | Akkumulator in Zelle n schreiben |
| 0011 | ADDIERE n | Wert aus Zelle n zum Akkumulator addieren |
| 0100 | SUBTRAHIERE n | Wert aus Zelle n vom Akkumulator abziehen |
| 0101 | SPRINGE n | mit dem Befehl in Zelle n weitermachen |
| 0110 | SPRINGE WENN NULL n | nur springen, wenn das letzte Ergebnis 0 war |
| 0111 | SPRINGE WENN ÜBERTRAG n | nur springen, wenn die letzte Rechnung einen Übertrag hatte |

Alle Befehle zusammen, die ein Prozessor versteht, heißen sein **Befehlssatz** (*instruction set*). Der Befehlssatz des Kleinen Klaus hat acht Befehle. Echte Prozessoren haben Hunderte.

```python
%schaubild 24-befehle 640 330
```

**Probier aus:**

- Das Schaubild beginnt mit LADE 8. Schalte zwei Lampen um, sodass ADDIERE 9 entsteht. Welche sind es?
- Welcher Zahl entspricht das Muster von ADDIERE 9? Woher weiß der Prozessor, ob der Befehl oder die Zahl gemeint ist?
- Schalte alle Lampen aus. Welcher Befehl ist das?
- Schalte die Lampe ganz links ein. Was sagt der Kleine Klaus dazu?

> **Merke:** Ein Maschinenbefehl besteht aus Befehlscode (was tun?) und meist einer Adresse (womit?). Demselben Bitmuster sieht man nicht an, ob es ein Befehl oder eine Zahl ist.

## Teil 3: Der Befehlszyklus

Der Prozessor macht im Grunde immer dasselbe. Für jeden Befehl durchläuft er drei Phasen, den **Befehlszyklus** (*fetch–decode–execute cycle*):

1. **Holen** (*fetch*): Das Steuerwerk holt den Befehl aus der Speicherzelle, auf die der Befehlszähler zeigt, ins Befehlsregister. Der Befehlszähler rückt um 1 vor.
2. **Dekodieren** (*decode*): Das Steuerwerk zerlegt das Bitmuster in Befehlscode und Adresse und stellt fest, was zu tun ist.
3. **Ausführen** (*execute*): Jetzt passiert die eigentliche Arbeit. Ein Wert wird geladen, gerechnet, gespeichert, oder der Befehlszähler wird für einen Sprung neu gesetzt.

Dann beginnt der Zyklus von vorn. Manche Bücher zählen vier oder fünf Phasen, etwa mit einer eigenen Phase für das Zurückschreiben des Ergebnisses. Das Prinzip bleibt gleich.

```python
%schaubild 24-zyklus 640 390
```

**Probier aus:**

- Gehe die ersten drei Schritte durch. In welcher Phase rückt der Befehlszähler vor?
- Vergleiche das Befehlsregister nach dem Holen und nach dem Dekodieren. Was hat sich in der Anzeige geändert?
- In welchen Phasen greift der Prozessor beim Befehl ADDIERE 9 auf den Speicher zu, in welcher nicht?
- Wie viele Schritte braucht das ganze Programm mit seinen vier Befehlen?

> **Merke:** Befehlszyklus: Holen, Dekodieren, Ausführen, immer wieder. Der Befehlszähler rückt schon beim Holen auf den nächsten Befehl vor.

## Teil 4: Sprünge und Flags

Bisher lief jedes Programm von oben nach unten durch. Damit könnte ein Rechner nichts wiederholen und nichts entscheiden. Dafür gibt es **Sprungbefehle** (*jump*, *branch*). Ein Sprung tut etwas sehr Einfaches: Er schreibt eine neue Adresse in den Befehlszähler. Beim nächsten Holen geht es dann dort weiter.

- Ein **unbedingter Sprung** (SPRINGE) springt immer.
- Ein **bedingter Sprung** (SPRINGE WENN …) springt nur, wenn ein bestimmtes Flag auf 1 steht. Sonst geht es mit dem nächsten Befehl weiter.

Die Flags setzt das Rechenwerk bei jeder Addition und Subtraktion:

| Flag | ist 1, wenn … |
|---|---|
| **Null** (*zero flag*) | das Ergebnis 0 ist |
| **Übertrag** (*carry flag*) | bei der Addition ein Übertrag in die 9. Stelle entsteht (Modul 12) |

Auch bei der Subtraktion a − b gibt es einen Übertrag, weil das Rechenwerk sie als Addition ausführt. Beim Kleinen Klaus heißt Übertrag 1 dann: a ist mindestens so groß wie b.

Das ist nicht bei jedem Prozessor so. ARM-Prozessoren machen es wie der Kleine Klaus. x86-Prozessoren, wie sie in den meisten PCs stecken, melden es nach einer Subtraktion genau umgekehrt: Dort heißt Übertrag 1, dass a kleiner als b ist und „geborgt“ werden musste (*borrow*). Das Ergebnis im Register ist in beiden Fällen dasselbe, nur das Flag hat die andere Bedeutung.

| Rechnung | Ergebnis (8 Bit) | Übertrag beim Kleinen Klaus und bei ARM | Übertrag bei x86 |
|---|---|---|---|
| 7 − 5 | 2 | 1 | 0 |
| 5 − 5 | 0 | 1 | 0 |
| 5 − 7 | 254 | 0 | 1 |

Das Programm im Schaubild zählt von n bis 0 herunter. SPRINGE 1 führt zurück nach oben, so entsteht eine **Schleife**. SPRINGE WENN NULL 4 führt aus ihr hinaus.

```python
%schaubild 24-spruenge 640 330
```

**Probier aus:**

- Gehe mit n = 3 alle Befehle durch. Wie viele Runden macht die Schleife, und was steht in der letzten Runde im Null-Flag?
- Wie viele Befehle führt der Prozessor für n = 3 aus, wie viele für n = 6? Benutze „ans Ende“.
- Stelle n = 0 ein und führe die ersten beiden Befehle aus. Welche Zahl steht im Akkumulator?
- Springe bei n = 0 ans Ende. Wie viele Runden waren es, und warum?

> **Merke:** Ein Sprung schreibt eine neue Adresse in den Befehlszähler. Bedingte Sprünge prüfen dafür ein Flag. Aus beidem entstehen Schleifen und Entscheidungen.

## Teil 5: Gesamtbild: Der Kleine Klaus

Jetzt arbeitet alles zusammen: Register, Bitmuster, Befehlszyklus und Sprünge. Der Kleine Klaus hat fünf Programme, und du bestimmst die Zahlen a und b. Bei allen rechnet er mit 8 Bit, also mit Zahlen von 0 bis 255.

| Programm | Idee |
|---|---|
| c = a + b | laden, addieren, speichern |
| c = a − b | laden, subtrahieren, speichern |
| c = die größere Zahl | a − b rechnen und am Übertrag erkennen, welche Zahl größer ist |
| c = a + b, höchstens 255 | gibt es einen Übertrag, wird stattdessen 255 gespeichert |
| p = a · b | b-mal a addieren, denn Multiplizieren kann der Kleine Klaus nicht |

```python
%schaubild 24-klaus 640 400
```

**Probier aus:**

- Rechne „c = a + b“ mit a = 200 und b = 100. Was kommt heraus? Vergleiche mit „c = a + b, höchstens 255“.
- Wähle „c = die größere Zahl“ und „Befehl für Befehl“. Welche Befehle laufen bei a = 7 und b = 5, welche bei a = 5 und b = 7?
- Rechne „p = a · b“ mit a = 7 und b = 5, danach mit a = 5 und b = 7. Das Ergebnis ist gleich. Welche Rechnung braucht mehr Schritte?
- Schalte den Speicher auf „als Bitmuster“. Woran könntest du ohne die Farben noch erkennen, wo die Daten liegen?

Drei Dinge lohnen einen genaueren Blick:

- **Echte Prozessoren haben mehr Register.** Statt eines einzigen Akkumulators gibt es mehrere Allzweckregister, bei 64-Bit-PCs (x86-64) klassisch 16 mit je 64 Bit. „64-Bit-Prozessor“ heißt vor allem, dass Register und Adressen für 64 Bit ausgelegt sind.
- **Befehlssätze passen nicht zusammen.** Ein Programm für x86-Prozessoren besteht aus anderen Bitmustern als eines für ARM-Prozessoren, wie sie in Smartphones stecken. Deshalb musst du beim Herunterladen oft die passende Version wählen. Mehr dazu in Modul 51.
- **Niemand muss Bitmuster tippen.** Die lesbare Schreibweise mit Wörtern wie LADE und SPRINGE heißt **Assemblersprache**. Die meisten Programme entstehen heute in Hochsprachen wie Python oder C. Aus einer Zeile werden dann oft viele Maschinenbefehle, wie bei p = a · b.

## Auf einen Blick

| Register | enthält |
|---|---|
| Befehlszähler (PC) | Adresse des nächsten Befehls |
| Befehlsregister (IR) | aktueller Befehl |
| Akkumulator | Rechenwert und Ergebnis |
| Flags | Null, Übertrag und andere Statusbits |

| Phase | was passiert |
|---|---|
| 1 Holen (*fetch*) | Befehl aus dem Speicher ins Befehlsregister, Befehlszähler + 1 |
| 2 Dekodieren (*decode*) | Bitmuster in Befehlscode und Adresse zerlegen |
| 3 Ausführen (*execute*) | laden, rechnen, speichern oder springen |

- **Maschinenbefehl:** Befehlscode + Adresse, beim Kleinen Klaus 4 Bit + 4 Bit. Beispiel: 0001 1000 = LADE 8
- **Befehlssatz:** alle Befehle, die ein Prozessor versteht. Verschiedene Prozessorfamilien haben verschiedene Befehlssätze.
- **Sprung:** neuer Wert im Befehlszähler. Unbedingt: immer. Bedingt: nur, wenn das Flag 1 ist.
- **Schleife:** Sprung zurück, dazu ein bedingter Sprung hinaus. Fehlt der Ausgang, läuft sie endlos.
- **Null-Flag:** Ergebnis ist 0. **Übertrag-Flag:** Übertrag in die 9. Stelle. Nach a − b heißt 1 beim Kleinen Klaus und bei ARM a ≥ b, bei x86 dagegen a < b.

## Übungen

Die Befehlscodes stehen in der Tabelle in Teil 2.

1. Übersetze zwischen Befehl und Bitmuster des Kleinen Klaus: a) SPEICHERE 10, b) SPRINGE WENN NULL 6, c) 0100 1011. d) Ein anderer Rechner hat ebenfalls 4 Bit für den Befehlscode, aber 12 Bit für die Adresse. Wie viele Befehle und wie viele Speicherzellen kann er höchstens unterscheiden?

   <details>
   <summary>Lösung anzeigen</summary>

   a) SPEICHERE = 0010, 10 = 1010, zusammen **0010 1010**.

   b) SPRINGE WENN NULL = 0110, 6 = 0110, zusammen **0110 0110**. Links ist es der Befehlscode, rechts die Adresse.

   c) 0100 = SUBTRAHIERE, 1011 = 8 + 2 + 1 = 11, also **SUBTRAHIERE 11**.

   d) 2⁴ = **16** Befehle und 2¹² = **4096** Speicherzellen.

   </details>

2. Ordne jeden Vorgang der Phase Holen, Dekodieren oder Ausführen zu:
   a) Das Rechenwerk addiert zwei Zahlen.
   b) Der Befehlszähler rückt um 1 vor.
   c) Das Steuerwerk erkennt am Befehlscode 0011, dass addiert werden soll.
   d) Der Befehl gelangt aus dem Speicher ins Befehlsregister.
   e) Ein Sprung schreibt eine neue Adresse in den Befehlszähler.

   <details>
   <summary>Lösung anzeigen</summary>

   a) **Ausführen**

   b) **Holen**: Der Befehlszähler zeigt danach schon auf den nächsten Befehl.

   c) **Dekodieren**

   d) **Holen**

   e) **Ausführen**: Der Sprung überschreibt den Wert, der beim Holen entstanden ist.

   </details>

3. Im Speicher stehen a = 60 in Zelle 8 und b = 20 in Zelle 9. Das Programm lautet: 0: LADE 8, 1: SUBTRAHIERE 9, 2: SPRINGE WENN NULL 4, 3: SPRINGE 1, 4: HALT. a) Welche Werte stehen nacheinander im Akkumulator? b) Wie viele Befehle führt der Prozessor insgesamt aus? c) Begründe, was passiert, wenn in Zelle 2 stattdessen SPRINGE 1 steht.

   <details>
   <summary>Lösung anzeigen</summary>

   a) **60, 40, 20, 0**. Der Prozessor lädt 60 und zieht in jeder Runde 20 ab.

   b) LADE läuft einmal. Es gibt drei Runden mit SUBTRAHIERE und SPRINGE WENN NULL, das sind 3 · 2 = 6 Befehle. SPRINGE 1 läuft nur nach den ersten beiden Runden, also zweimal. Dazu kommt HALT: 1 + 6 + 2 + 1 = **10 Befehle**.

   c) SPRINGE springt immer, ohne ein Flag zu prüfen. Zelle 3 und das HALT in Zelle 4 werden nie erreicht. Das Programm zieht ohne Ende 20 ab: eine **Endlosschleife**. Solange niemand eingreift, ist der Prozessor damit beschäftigt.

   </details>

4. **Bonus:** Eine Kundin meldet: „Das Programm zur Lagerverwaltung hängt, wenn ich als Menge 0 eingebe. Bei allen anderen Mengen geht es.“ Du findest im Programm eine Schleife wie in Teil 4: Sie zieht erst 1 ab und prüft danach, ob das Ergebnis 0 ist. a) Erkläre mit dem Schaubild aus Teil 4, was bei der Menge 0 passiert, wenn mit 8 Bit gerechnet wird. b) Bei 32 Bit dauert es viel länger. Wie viele Runden sind es dann? c) Wie muss das Programm geändert werden?

   <details>
   <summary>Lösung anzeigen</summary>

   a) Die Schleife rechnet zuerst 0 − 1. Das Ergebnis passt nicht in den Bereich von 0 bis 255, mit 8 Bit wird daraus **255**. Das Null-Flag ist 0, also läuft die Schleife weiter: 254, 253 und so fort. Erst nach **256 Runden** steht 0 im Akkumulator.

   b) Mit 32 Bit wird aus 0 − 1 die größte Zahl 2³² − 1. Bis zur 0 sind es 2³² = **4.294.967.296 Runden**. Macht das Programm in jeder Runde noch etwas Langsames, etwa einen Zugriff auf die Datenbank, wirkt es wie abgestürzt.

   c) Das Programm muss die Menge prüfen, **bevor** es abzieht: Ist sie 0, springt es sofort hinter die Schleife. So macht es auch das Programm „p = a · b“: Es erkennt am Übertrag-Flag, dass b schon 0 war, und hört auf, bevor es addiert.

   </details>

## Trainer

Übe, was du in den Teilen 2 bis 4 gesehen hast. Bei „Akkumulator verfolgen“ und „Durchläufe einer Schleife“ hilft es, die Werte Zeile für Zeile auf Papier mitzuschreiben.

```python
%schaubild 24-trainer 640 360
```

## Weiterlesen

- **Nächste Module:** 25 Schneller rechnen (Taktfrequenz, Pipeline und Cache), 26 CPU, GPU und NPU (viele einfache Rechenwerke statt weniger starker), 51 Compiler und Interpreter (wie aus Quelltext Maschinenbefehle werden)
- **Lehrbuch:** Sascha Kersken, *IT-Handbuch für Fachinformatiker\*innen*, 10. Auflage, Abschnitt 3.2.3 „Der virtuelle Prozessor“ und Abschnitt 4.2.1 „Aufbau und Aufgaben des Prozessors“ (dort heißt der Befehlszähler Befehlszeiger)
- **Lernfeld:** LF 2 (Arbeitsplätze nach Kundenwunsch ausstatten)
