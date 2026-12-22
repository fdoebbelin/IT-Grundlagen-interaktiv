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

# 51 Compiler und Interpreter

Eine App lädst du für dein Smartphone, ein Spiel für Windows, ein Werkzeug „für Mac mit Apple-Prozessor“. Warum gibt es dasselbe Programm in so vielen Fassungen? Und warum läuft ein Python-Skript überall dort, wo Python installiert ist?

Die Antwort steckt im Übersetzen. Ein Prozessor versteht nur Bitmuster, wie du sie beim Kleinen Klaus in Modul 24 gesehen hast. Menschen schreiben Programme aber in lesbaren Sprachen. Dazwischen arbeitet ein Übersetzer, und davon gibt es zwei Grundformen: den Compiler und den Interpreter.

**Lernfeld 5 · AP1 ●●●**

## Lernziele

- Du erklärst, warum Quelltext in Maschinencode übersetzt werden muss, und unterscheidest Hochsprache, Assemblersprache und Maschinencode.
- Du beschreibst, wie ein Compiler und wie ein Interpreter arbeitet.
- Du unterscheidest formale und inhaltliche Fehler und gibst an, wann Compiler und Interpreter sie bemerken.
- Du erklärst die Aufgabe des Linkers und den Unterschied zwischen statischem und dynamischem Binden.
- Du begründest, auf welchen Plattformen Maschinencode, Bytecode oder Quelltext lauffähig ist.
- Du schätzt ab, wann ein Compiler und wann ein Interpreter schneller ans Ziel kommt.

```python
%load_ext schaubild
```

Dieses Modul hat sieben Teile:

1. Drei Sprachen für dieselbe Rechnung
2. Der Compiler übersetzt alles vorher
3. Der Interpreter übersetzt Zeile für Zeile
4. Wann fällt ein Fehler auf?
5. Bibliotheken und Linker
6. Bytecode und virtuelle Maschine
7. Gesamtbild: Das Wettrennen der Übersetzer

## Teil 1: Drei Sprachen für dieselbe Rechnung

Ein Programm schreibst du als **Quelltext** (auch Quellcode, *source code*) in einer **Hochsprache** wie Python, Java oder C. Eine Zeile wie `c = a + b` ist für Menschen gut lesbar. Der Prozessor kann damit nichts anfangen. Er versteht nur seinen **Maschinencode**: Bitmuster aus seinem Befehlssatz.

Dazwischen liegt die **Assemblersprache**. Sie schreibt jeden Maschinenbefehl als lesbares Merkwort, etwa LADE 8 statt 0001 1000. Ein Befehl in Assemblersprache entspricht genau einem Maschinenbefehl.

| Ebene | Beispiel | wer liest sie? |
|---|---|---|
| Hochsprache | `c = a + b` | Menschen |
| Assemblersprache | LADE 8, ADDIERE 9, SPEICHERE 10, HALT | Fachleute, die nah an der Hardware arbeiten |
| Maschinencode | 0001 1000, 0011 1001, 0010 1010, 0000 0000 | der Prozessor |

Damit du jeden Schritt nachvollziehen kannst, benutzen die Teile 1 bis 4 eine ausgedachte, sehr kleine Hochsprache. Sie kennt nur Zeilen wie `x = y + z − w` und wird für den Kleinen Klaus aus Modul 24 übersetzt. Die Regel ist einfach: Der erste Wert wird geladen, jeder weitere addiert oder subtrahiert, das Ergebnis gespeichert. Eine Zeile mit k Rechenzeichen ergibt also k + 2 Befehle. Am Programmende steht HALT.

```python
%schaubild 51-ebenen 640 350
```

**Probier aus:**

- Klicke bei „c = a + b“ nacheinander alle vier Befehle an. Aus welchem Teil des Quelltexts stammt SPEICHERE 10?
- Wähle „d = a + b + c“. Wie viele Befehle entstehen, und passt das zur Regel k + 2, mit HALT dazu?
- Vergleiche ADDIERE 9 (bei „c = a + b“) und SUBTRAHIERE 9 (bei „c = a − b“) im Maschinencode. Welcher Teil des Musters ändert sich, welcher bleibt gleich?
- Woher kommt das HALT, das im Quelltext gar nicht steht?

> **Merke:** Der Prozessor führt nur Maschinencode aus. Quelltext in einer Hochsprache muss deshalb übersetzt werden. Aus einer Zeile Quelltext werden meist mehrere Maschinenbefehle.

## Teil 2: Der Compiler übersetzt alles vorher

Ein **Compiler** übersetzt den ganzen Quelltext, bevor das Programm zum ersten Mal läuft. Das Ergebnis speichert er als Datei, die direkt ausführbar ist, unter Windows etwa eine `.exe`-Datei. Diesen Vorgang nennt man **Kompilieren**.

Danach braucht das Programm den Compiler nicht mehr. Du kannst die Datei an Kunden weitergeben, ohne den Quelltext mitzuliefern. Jeder Start beginnt sofort mit dem Ausführen.

Das Beispielprogramm hat drei Zeilen. Am Anfang ist a = 7 und b = 5.

| Zeile | Quelltext |
|---|---|
| 1 | `c = a + b` |
| 2 | `d = c + c` |
| 3 | `e = d − a` |

```python
%schaubild 51-compiler 640 400
```

**Probier aus:**

- Gehe die ersten vier Schritte durch. Wie viele Befehle stehen am Ende im Maschinenprogramm, und welche Zelle bekommt die Variable e?
- Ab welchem Schritt hat c einen Wert? Was ist bis dahin schon alles passiert?
- Stelle „zweiter Start“ ein. Wie viele Zeilen übersetzt der Compiler jetzt?
- Der Compiler legt die Variablen hinter die zehn Befehle. Welche Werte stehen am Ende in den Zellen 12, 13 und 14?

> **Merke:** Ein Compiler übersetzt das ganze Programm vorher und speichert den Maschinencode als Datei. Bei jedem weiteren Start wird nur noch ausgeführt.

## Teil 3: Der Interpreter übersetzt Zeile für Zeile

Ein **Interpreter** geht anders vor. Er nimmt die erste Zeile, übersetzt sie und lässt sie sofort ausführen. Dann kommt die zweite Zeile an die Reihe, und so weiter. Eine Datei mit Maschinencode entsteht nicht. Wer das Programm benutzen will, braucht den Quelltext und einen installierten Interpreter.

Weil der Interpreter nichts behält, übersetzt er bei jedem Start alles neu. Dafür kann er sofort loslegen: Die erste Zeile läuft schon, bevor der Rest überhaupt angesehen wurde. Sprachen, die man meist mit einem Interpreter ausführt, heißen oft **Skriptsprachen**, ihre Programme **Skripte**.

```python
%schaubild 51-interpreter 640 400
```

**Probier aus:**

- Gehe zwei Schritte weiter. Was ist der Unterschied zum Compiler nach zwei Schritten?
- Wie viele Schritte braucht der Interpreter für das ganze Programm, und wie viele Zeilen übersetzt er dabei?
- Stelle „zweiter Start“ ein. Was übersetzt der Interpreter jetzt noch einmal?
- Vergleiche die Endwerte von c, d und e mit denen des Compilers.

> **Merke:** Ein Interpreter übersetzt und führt abwechselnd aus, Zeile für Zeile, bei jedem Start von Neuem. Es entsteht keine ausführbare Datei.

## Teil 4: Wann fällt ein Fehler auf?

Fehler im Quelltext teilt man in zwei Arten ein:

- Ein **formaler Fehler** (*syntax error*, Syntaxfehler) verletzt die Regeln der Sprache: ein Tippfehler im Befehl, eine fehlende Klammer, ein Rechenzeichen ohne Wert dahinter. Der Übersetzer erkennt ihn, weil er die Zeile nicht übersetzen kann.
- Ein **inhaltlicher Fehler** (*logic error*, logischer Fehler) ist ein Denkfehler. Die Zeile ist gültig, sie tut nur nicht, was gemeint war, etwa `+` statt `−`. Kein Übersetzer kann das merken. Er weiß ja nicht, was du vorhattest.

Daneben gibt es den **Laufzeitfehler** (*runtime error*). Das Programm ist gültig übersetzt und läuft, stößt aber auf etwas, das es nicht ausführen kann: eine Division durch 0 oder eine Datei, die fehlt. Dann bricht es mit einer Meldung ab, wenn der Fall nicht vorgesehen ist. Beim nächsten Start mit anderen Eingaben kann alles gut gehen. Die Ursache ist oft ein Denkfehler, etwa eine vergessene Prüfung der Eingabe.

Beim formalen Fehler unterscheiden sich die beiden Übersetzer. Der Compiler meldet ihn, bevor überhaupt etwas läuft. Der Interpreter führt die Zeilen davor schon aus und bricht erst ab, wenn er bei der fehlerhaften Zeile ankommt.

```python
%schaubild 51-fehler 640 340
```

**Probier aus:**

- Wähle den formalen Fehler. Welche Werte hat c beim Compiler, welche beim Interpreter?
- Wähle den inhaltlichen Fehler. Welcher Übersetzer meldet ihn?
- Wie groß ist e beim inhaltlichen Fehler, und wie groß sollte es sein? Rechne die Differenz aus.

Das Schaubild zeigt das Prinzip. Viele echte Interpreter, etwa der von Python, prüfen zuerst die ganze Datei auf formale Fehler und übersetzen sie in eine Zwischenform. Erst dann läuft die erste Zeile. Wirklich Zeile für Zeile arbeitet zum Beispiel die Kommandozeile (Shell): Steht ein Schreibfehler in Zeile 5 eines Shell-Skripts, sind die Zeilen 1 bis 4 schon gelaufen.

Inhaltliche Fehler findest du mit **Tests**: Du lässt das Programm mit Werten laufen, deren richtiges Ergebnis du kennst. Beim Suchen hilft der **Debugger**. Er hält das Programm an einer gewählten Stelle an (Haltepunkt, *breakpoint*), lässt es Schritt für Schritt weiterlaufen und zeigt dabei die Werte der Variablen. Editor, Compiler oder Interpreter und Debugger stecken meist gemeinsam in einer **integrierten Entwicklungsumgebung** (*integrated development environment*, IDE).

> **Merke:** Formale Fehler meldet der Compiler vor dem Start. Ein Interpreter, der Zeile für Zeile arbeitet, meldet sie erst, wenn er die Zeile erreicht. Inhaltliche Fehler meldet kein Übersetzer, sie zeigen sich erst beim Testen. Ein Laufzeitfehler bricht das Programm ab, während es läuft.

## Teil 5: Bibliotheken und Linker

Kaum ein Programm entsteht ganz neu. Häufig gebrauchte Funktionen, etwa zum Anzeigen, Drucken oder Rechnen, stehen fertig übersetzt in **Bibliotheken** (*libraries*). Dein Programm ruft sie nur auf.

Deshalb macht der Compiler aus deinem Quelltext zunächst eine **Objektdatei**. Sie enthält Maschinencode, aber an der Stelle, an der eine Bibliotheksfunktion aufgerufen wird, ist noch eine Lücke. Diese Lücken schließt der **Linker** (deutsch auch Binder). Er verbindet Objektdateien und Bibliotheken zu einem ausführbaren Programm. Dafür gibt es zwei Wege:

| | statisch gebunden | dynamisch gebunden |
|---|---|---|
| Was der Linker tut | kopiert den Code der Funktion in die Datei | trägt nur einen Verweis auf die Bibliothek ein |
| Programmdatei | größer | kleiner |
| auf dem Zielrechner nötig | nichts weiter | die Bibliothek, sonst startet das Programm nicht |
| Fehler in der Bibliothek beheben | jedes Programm neu binden | Bibliothek einmal austauschen |

Dynamisch geladene Bibliotheken heißen unter Windows **DLL** (*dynamic link library*, Dateiendung `.dll`), unter Linux *shared object* (`.so`). Mehrere Programme können sich dieselbe Bibliothek teilen.

Das Schaubild rechnet mit Modellgrößen: 4 KiB eigener Code, 12 KiB für die Funktion `zeige` aus der Bibliothek „anzeige“, die ganze Bibliothek hat 60 KiB.

```python
%schaubild 51-linker 640 380
```

**Probier aus:**

- Gehe die vier Schritte mit „statisch“ durch. Wie groß ist die ausführbare Datei, und woraus besteht sie?
- Stelle „dynamisch“ ein. Wie groß ist die Datei jetzt?
- Stelle zusätzlich „Bibliothek auf dem Zielrechner: fehlt“ ein. Was passiert beim Start? Und was passiert mit „statisch“?

> **Merke:** Der Linker verbindet Objektdateien und Bibliotheken zu einem ausführbaren Programm. Statisch gebunden steckt alles in der Datei. Dynamisch gebunden muss die Bibliothek auf dem Zielrechner vorhanden sein.

## Teil 6: Bytecode und virtuelle Maschine

Maschinencode passt immer nur zu einer **Plattform**. Damit ist die Kombination aus Prozessor und Betriebssystem gemeint. Der Prozessor bestimmt den Befehlssatz (Modul 24). Das Betriebssystem bestimmt, wie eine ausführbare Datei aufgebaut ist und wie das Programm etwa auf Dateien oder den Bildschirm zugreift. Ein Programm für Windows auf x86-64 läuft deshalb weder auf einem Mac mit ARM-Prozessor noch unter Linux. Wer mehrere Plattformen beliefern will, muss für jede einzeln kompilieren.

Einen Mittelweg gehen Sprachen wie Java und C#. Ihr Compiler erzeugt keinen Maschinencode, sondern **Bytecode**. Das ist ein Code für einen gedachten Prozessor, den es gar nicht als Hardware gibt. Auf jedem Zielrechner führt eine **virtuelle Maschine** (VM) den Bytecode aus, bei Java die *Java Virtual Machine* (JVM). Die virtuelle Maschine ist selbst ein Programm, das für jede Plattform passend gebaut wurde. So läuft dieselbe Bytecode-Datei überall, wo eine virtuelle Maschine installiert ist.

| Weg | ausgeliefert wird | beim Kunden nötig | läuft auf |
|---|---|---|---|
| Compiler → Maschinencode | ausführbare Datei | nichts weiter | genau einer Plattform |
| Compiler → Bytecode | Bytecode-Datei | virtuelle Maschine | jeder Plattform mit VM |
| Interpreter | Quelltext | Interpreter | jeder Plattform mit Interpreter |

```python
%schaubild 51-plattform 640 360
```

**Probier aus:**

- Kompiliere für „macOS · ARM“. Warum läuft das Programm nicht auf „Linux · ARM“, obwohl der Prozessor derselbe ist?
- Wähle den Weg über Bytecode. Auf wie vielen Rechnern läuft die eine Datei?
- Entferne mit einem Klick die Laufzeitumgebung auf einem Rechner. Welche Wege funktionieren dort noch?
- Wähle den Interpreter. Was gibt der Hersteller damit aus der Hand?

> **Merke:** Maschinencode ist an eine Plattform aus Prozessor und Betriebssystem gebunden. Bytecode läuft auf jeder Plattform, für die es eine virtuelle Maschine gibt.

## Teil 7: Gesamtbild: Das Wettrennen der Übersetzer

Welcher Übersetzer ist schneller? Das hängt davon ab, wie oft eine Zeile läuft. Das Schaubild rechnet mit einem einfachen Modell:

| Modellwerte | Takte |
|---|---|
| eine Zeile übersetzen | 4 |
| eine übersetzte Zeile ausführen | 1 |

Das Programm hat 4 Zeilen, zwei davon stehen in einer Schleife, die n-mal wiederholt wird. Je Start laufen deshalb A = 2 + 2 · n Zeilen.

- **Compiler:** übersetzt einmal alle 4 Zeilen, dann führt er bei jedem Start A Zeilen aus. Zeit: 4 · 4 + Starts · A.
- **Interpreter:** übersetzt jede Zeile, die läuft, jedes Mal neu. Zeit: Starts · A · (4 + 1).

Beispiel mit n = 10 und einem Start: A = 22. Der Compiler braucht 16 + 22 = 38 Takte, der Interpreter 22 · 5 = 110 Takte.

```python
%schaubild 51-vergleich 640 400
```

**Probier aus:**

- Lass das Rennen mit n = 10 laufen. Wer führt nach dem ersten Schritt, wer gewinnt?
- Stelle n = 0 ein. Wer ist jetzt schneller, und warum?
- Bei welchem n gibt es einen Gleichstand, wenn das Programm nur einmal startet?
- Lass n = 0 und erhöhe die Starts auf 5. Was ändert sich?

Drei Dinge lohnen einen genaueren Blick:

- **Echte Interpreter sind klüger als das Modell.** Python übersetzt den Quelltext zuerst in Bytecode und führt diesen aus. Für eingebundene Programmteile (Module) speichert es den Bytecode in `.pyc`-Dateien und spart sich beim nächsten Start die Übersetzung. Moderne Laufzeitumgebungen für Java, C# und JavaScript nutzen einen **Just-in-Time-Compiler** (JIT). Er beobachtet, welche Teile oft laufen, und übersetzt genau diese während der Ausführung in Maschinencode. So verschwimmt die Grenze zwischen Compiler und Interpreter.
- **Die Sprache entscheidet nicht allein.** Ob übersetzt oder interpretiert wird, hängt von der Umsetzung ab. Typisch ist: C, C++ und Rust werden kompiliert, Java und C# in Bytecode übersetzt, Python, JavaScript und Shell-Skripte von einem Interpreter oder einer Laufzeitumgebung mit JIT ausgeführt. Für fast jede Sprache gibt es aber auch Werkzeuge, die es anders machen.
- **Fremden Maschinencode übersetzen.** Manche Betriebssysteme bringen eine Übersetzungsschicht mit, die Maschinencode für einen anderen Prozessor beim Start oder während der Ausführung umsetzt (**Emulation**). So laufen etwa Programme für x86-64 auch auf manchen Rechnern mit ARM-Prozessor, meist etwas langsamer. Das ist eine Ausnahme, keine Regel.

## Auf einen Blick

| | Compiler | Interpreter |
|---|---|---|
| übersetzt | das ganze Programm, vorher | Zeile für Zeile, während der Ausführung |
| Ergebnis | ausführbare Datei mit Maschinencode | keine Datei |
| bei jedem Start | nur ausführen | erneut übersetzen |
| formaler Fehler | gemeldet, bevor etwas läuft | gemeldet, wenn die Zeile erreicht wird |
| ausgeliefert wird | Maschinencode | Quelltext |
| beim Kunden nötig | nichts weiter (passende Plattform) | ein Interpreter |
| Stärke | schnell bei vielen Wiederholungen | startet sofort, gut zum Ausprobieren |

- **Quelltext:** Programm in einer Hochsprache. **Maschinencode:** Bitmuster, die der Prozessor ausführt. **Assemblersprache:** Maschinenbefehle als Merkwörter, ein Befehl je Maschinenbefehl.
- **Objektdatei:** übersetzter Code mit offenen Stellen für Bibliotheksfunktionen. **Linker:** verbindet Objektdateien und Bibliotheken zu einem ausführbaren Programm, statisch (alles in der Datei) oder dynamisch (Verweis auf eine DLL bzw. `.so`).
- **Bytecode:** Code für einen gedachten Prozessor. **Virtuelle Maschine:** Programm, das Bytecode auf einer bestimmten Plattform ausführt (Java: JVM).
- **Just-in-Time-Compiler (JIT):** übersetzt häufig laufende Teile während der Ausführung in Maschinencode.
- **Plattform:** Prozessor und Betriebssystem zusammen.
- **Formaler Fehler:** verletzt die Regeln der Sprache, der Übersetzer meldet ihn. **Inhaltlicher Fehler:** gültig, aber falsch gedacht, nur Tests zeigen ihn. **Laufzeitfehler:** bricht das laufende Programm ab, etwa bei einer Division durch 0. **Debugger:** hält das Programm an, zeigt Variablen, führt schrittweise aus. **IDE:** Editor, Übersetzer und Debugger in einem Programm.
- **Modell:** Compiler 4 · Zeilen + Starts · A Takte, Interpreter Starts · A · 5 Takte (A: ausgeführte Zeilen je Start).

## Übungen

Die Befehlscodes des Kleinen Klaus stehen in Modul 24, Teil 2: LADE 0001, SPEICHERE 0010, ADDIERE 0011, SUBTRAHIERE 0100, HALT 0000.

1. a) Übersetze die Zeile `x = a − b + c` nach der Regel aus Teil 1 in Befehle des Kleinen Klaus. a liegt in Zelle 8, b in Zelle 9, c in Zelle 10, x in Zelle 11. Gib auch den Maschinencode an. b) Ein Programm hat 20 Zeilen. Bei jedem Start laufen 150 Zeilen, es wird dreimal gestartet. Wie viele Takte brauchen Compiler und Interpreter im Modell aus Teil 7? c) Das Programm wird nur einmal gestartet. Ab wie vielen ausgeführten Zeilen ist der Compiler schneller?

   <details>
   <summary>Lösung anzeigen</summary>

   a) Ein Rechenzeichen „−“, eines „+“, also 2 + 2 = 4 Befehle:

   | Befehl | Maschinencode |
   |---|---|
   | LADE 8 | 0001 1000 |
   | SUBTRAHIERE 9 | 0100 1001 |
   | ADDIERE 10 | 0011 1010 |
   | SPEICHERE 11 | 0010 1011 |

   Steht die Zeile allein, kommt noch HALT = 0000 0000 dazu.

   b) Compiler: 4 · 20 + 3 · 150 = 80 + 450 = **530 Takte**. Interpreter: 3 · 150 · 5 = **2250 Takte**.

   c) Compiler: 80 + A, Interpreter: 5 · A. Gleichstand bei 80 + A = 5 · A, also 4 · A = 80 und A = 20. Ab **21 ausgeführten Zeilen** ist der Compiler schneller.

   </details>

2. Ordne zu. a) Compiler, Interpreter, Linker oder virtuelle Maschine? (1) führt eine Bytecode-Datei unter Linux aus, (2) meldet einen Tippfehler in Zeile 40, bevor Zeile 1 läuft, (3) braucht der Kunde, wenn er ein Skript als Quelltext erhält, (4) setzt eine Objektdatei und eine Bibliothek zusammen. b) Formaler oder inhaltlicher Fehler? (1) `whlie` statt `while`, (2) der Rabatt wird addiert statt abgezogen, (3) eine schließende Klammer fehlt, (4) eine Schleife läuft 9-mal statt 10-mal.

   <details>
   <summary>Lösung anzeigen</summary>

   a) (1) **virtuelle Maschine**, (2) **Compiler**, (3) **Interpreter**, (4) **Linker**.

   b) (1) **formal**: Das Schlüsselwort ist falsch geschrieben, die Zeile verletzt die Regeln der Sprache. (2) **inhaltlich**: Die Rechnung ist gültig, aber falsch gedacht. (3) **formal**. (4) **inhaltlich**: Nur ein Test mit bekanntem Ergebnis zeigt den Fehler.

   </details>

3. Ein Hersteller bietet ein Werkzeug in zwei Fassungen an: als Java-Programm (eine `.jar`-Datei mit Bytecode) und als in C geschriebenes, kompiliertes Programm. a) Begründe, warum es vom Java-Programm nur eine Datei gibt, vom C-Programm aber je eine für Windows auf x86-64, für macOS auf ARM und für Linux auf x86-64. b) Nenne je einen Vorteil der beiden Fassungen. c) Das C-Programm ist dynamisch gegen eine Bibliothek gebunden. In der Bibliothek wird eine Sicherheitslücke geschlossen. Was muss auf den Rechnern geschehen?

   <details>
   <summary>Lösung anzeigen</summary>

   a) Maschinencode passt nur zu einer Plattform aus Prozessor und Betriebssystem. Das C-Programm muss deshalb für jede Plattform eigens kompiliert werden. Der Java-Compiler erzeugt Bytecode. Den führt auf jedem Rechner die passende virtuelle Maschine aus, deshalb genügt eine Datei.

   b) Java-Fassung: **eine Datei für alle Plattformen**. C-Fassung: **braucht keine virtuelle Maschine** und startet ohne deren Ladezeit, sie ist meist sparsamer mit Speicher.

   c) Die **Bibliothek wird auf jedem Rechner einmal ausgetauscht**. Das Programm selbst muss nicht neu gebunden werden, denn es enthält nur einen Verweis auf die Bibliothek. Bei statischem Binden müsste dagegen jedes Programm neu gebunden und verteilt werden.

   </details>

4. **Bonus:** Du betreust die Rechner einer Arztpraxis. a) Auf einem neuen PC startet das Abrechnungsprogramm nicht. Die Meldung lautet: „Die Datei druckhilfe.dll wurde nicht gefunden.“ Auf dem alten PC lief es. Erkläre die Ursache und nenne zwei Lösungen. b) Die Praxis kauft ein Notebook mit ARM-Prozessor und Windows. Vom Hersteller eines kleinen Hilfsprogramms gibt es nur eine Fassung für Windows auf x86-64. Welche Möglichkeiten gibt es, und welche Frage stellst du dem Hersteller?

   <details>
   <summary>Lösung anzeigen</summary>

   a) Das Programm ist **dynamisch** gegen die Bibliothek `druckhilfe.dll` gebunden. Auf dem alten PC war sie vorhanden, etwa weil sie bei einer früheren Installation mitkam. Auf dem neuen fehlt sie, deshalb bricht der Start ab. Lösungen: das Programm mit dem **vollständigen Installationspaket** des Herstellers neu installieren, das die Bibliothek mitbringt, oder die **fehlende Bibliothek** in der passenden Version aus einer vertrauenswürdigen Quelle (Hersteller) nachinstallieren. DLL-Dateien aus beliebigen Download-Seiten sind ein Sicherheitsrisiko.

   b) Der Maschinencode passt nicht zum ARM-Prozessor. Möglich ist, dass Windows ihn über seine **Emulation** trotzdem ausführt, meist etwas langsamer. Ob das bei diesem Programm zuverlässig klappt, muss man testen. Den Hersteller fragst du, ob es **eine Fassung für Windows auf ARM** gibt oder geben wird, denn nur die läuft ohne Übersetzungsschicht. Ist das Werkzeug unverzichtbar und läuft es nicht, bleibt ein Rechner mit x86-64-Prozessor.

   </details>

## Trainer

„Befehle zählen“ übt Teil 1, „Fehler“ Teil 4, „Takte“ das Gesamtbild. „Begriffe“ fragt Compiler, Interpreter, Linker und virtuelle Maschine ab.

```python
%schaubild 51-trainer 640 240
```

## Weiterlesen

- **Nächste Module:** 52 Algorithmen darstellen (Pseudocode und Schreibtischtest), 50 Das Betriebssystem (Prozesse und Speicher). Zurück zu 24 Die CPU bei der Arbeit (Maschinenbefehle des Kleinen Klaus).
- **Lehrbuch:** Sascha Kersken, *IT-Handbuch für Fachinformatiker\*innen*, 10. Auflage, Abschnitt 1.2.3 „Die Entwicklung der Programmiersprachen“ (Maschinensprache, Assembler, Compiler und Interpreter, moderne Mischformen) und Abschnitt 7.2 „Java“ (virtuelle Maschine). Den Linker behandelt das Buch nicht. Er steht im Prüfungskatalog der IHK für die AP1 ausdrücklich unter „Compiler, Linker, Interpreter“.
- **Lernfeld:** LF 5 (Software zur Verwaltung von Daten anpassen)
