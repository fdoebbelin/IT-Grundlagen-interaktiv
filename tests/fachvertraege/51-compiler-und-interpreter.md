# Fachvertrag: Modul 51 Compiler und Interpreter

> **Stand:** freigegeben (Pilotphase: Vertrag, Tests und Modul aus einer Sitzung) · **geprüft von:** frd · **Datum:** 22.12.2026
>
> Grundlage von `tests/schaubilder/51.spec.js` und, für die Rechnung, `tests/einheit/rechnen.spec.js` (Abschnitt „Modul 51“).

## Zweck

Lernende erklären, warum ein Programm aus einer Hochsprache übersetzt werden muss, und unterscheiden Compiler und Interpreter: wann übersetzt wird, wann Fehler auffallen, was beim Kunden installiert sein muss und welcher Weg bei vielen Wiederholungen schneller ist. Sie beschreiben die Aufgabe des Linkers und erklären, wie Bytecode und eine virtuelle Maschine dasselbe Programm auf verschiedenen Plattformen laufen lassen. Lernfeld 5, AP1 ●●●.

Bezug zum Prüfungskatalog (2. Auflage 2024, AP1): Fragenkomplex 04, Themenkreis 06 „Compiler, Linker, Interpreter“ sowie „Debugging, formale und inhaltliche Fehler“, und Fragenkomplex 03, Themenkreis 01 „Entwicklungssysteme, z. B. Compiler, virtuelle Maschinen, Interpreter, Editoren und Debugger“.

## Entscheidungen der Kursleitung

Alle vom 22.12.2026:

- **Sieben Teile**, Compiler und Interpreter bleiben getrennte Schaubilder, Linker und Plattform bekommen je einen Teil.
- **AP1 ●●●**, weil der Prüfungskatalog Compiler, Linker und Interpreter ausdrücklich für die AP1 nennt.
- **JIT** kommt nur im Text vor, nicht im Wettrennen.
- **Weiterlesen:** IT-Handbuch Abschnitt 1.2.3. Für den Linker steht dort nur der Prüfungskatalog als Bezug, weil das Lehrbuch ihn nicht behandelt.

## Die Beispielsprache

Der Quelltext ist in einer kleinen, erfundenen Hochsprache geschrieben. Eine Zeile ist eine Zuweisung `Name = Wert` oder `Name = Wert + Wert …` mit `+` und `−`. Werte sind Namen von Variablen. Gerechnet wird wie beim Kleinen Klaus (Modul 24) mit 8 Bit, Ergebnisse mod 256.

**Übersetzungsregel** für den Kleinen Klaus: Eine Zeile `x = y op₁ z₁ op₂ z₂ …` wird zu LADE y, je Operand ADDIERE bzw. SUBTRAHIERE, zum Schluss SPEICHERE x. Eine Zeile mit k Rechenzeichen ergibt also k + 2 Befehle. Am Ende des Programms steht HALT. Der Compiler legt die Variablen direkt hinter die Befehle, in der Reihenfolge, in der er sie zum ersten Mal braucht. In jeder Zeile liest er erst die Werte rechts, dann das Ziel links: Bei `c = a + b` bekommt a die erste freie Zelle, dann b, dann c.

**Das Beispielprogramm** der Teile 2 bis 4, mit a = 7 und b = 5:

| Zeile | Quelltext | Befehle des Kleinen Klaus | Ergebnis |
|---|---|---|---|
| 1 | `c = a + b` | LADE 10, ADDIERE 11, SPEICHERE 12 | c = 12 |
| 2 | `d = c + c` | LADE 12, ADDIERE 12, SPEICHERE 13 | d = 24 |
| 3 | `e = d − a` | LADE 13, SUBTRAHIERE 10, SPEICHERE 14 | e = 17 |
| – | (Programmende) | HALT | |

Zellen 0 bis 9: die zehn Befehle. Zelle 10 a, 11 b, 12 c, 13 d, 14 e. Das übersetzte Programm läuft unverändert im Kleinen Klaus aus Modul 24 und liefert dort dieselben Werte.

## Teile und Schaubilder

| Teil | Schaubild | zeigt |
|---|---|---|
| 1 Drei Sprachen für dieselbe Rechnung | `51-ebenen` | Quelltext, Assemblersprache und Maschinencode einer Rechnung |
| 2 Der Compiler übersetzt alles vorher | `51-compiler` | erst das ganze Programm übersetzen und speichern, dann ausführen |
| 3 Der Interpreter übersetzt Zeile für Zeile | `51-interpreter` | übersetzen und ausführen wechseln sich ab, bei jedem Start neu |
| 4 Wann fällt ein Fehler auf? | `51-fehler` | formale und inhaltliche Fehler bei Compiler und Interpreter |
| 5 Bibliotheken und Linker | `51-linker` | Objektdatei, Bibliothek, statisches und dynamisches Binden |
| 6 Bytecode und virtuelle Maschine | `51-plattform` | welche Auslieferung auf welcher Plattform läuft |
| 7 Gesamtbild: Das Wettrennen der Übersetzer | `51-vergleich` | Compiler und Interpreter bei Schleifen und mehreren Starts |
| Trainer | `51-trainer` | vier Aufgabenarten |

## Verhalten je Schaubild

### `51-ebenen`

- **Anfangszustand:** Quelltext `addieren` „c = a + b“, kein Befehl angeklickt.
- **Darstellung:** drei Spalten von links nach rechts: „Quelltext (Hochsprache)“, „Assemblersprache“ (Befehle des Kleinen Klaus mit Adresse), „Maschinencode“ (8 Bit je Befehl, Befehlscode und Adresse abgesetzt). Pfeile zeigen die Übersetzung.
- **Bedienung:** Auswahl „Quelltext:“ wechselt das Programm und hebt die Markierung auf. Klick auf einen Befehl (Assemblersprache oder Maschinencode) markiert ihn in beiden Spalten und den Teil des Quelltexts, aus dem er stammt. Noch ein Klick auf denselben Befehl hebt die Markierung auf.

| Wert | Quelltext | Befehle |
|---|---|---|
| `addieren` | `c = a + b` | LADE 8, ADDIERE 9, SPEICHERE 10, HALT |
| `subtrahieren` | `c = a − b` | LADE 8, SUBTRAHIERE 9, SPEICHERE 10, HALT |
| `dreisumme` | `d = a + b + c` | LADE 8, ADDIERE 9, ADDIERE 10, SPEICHERE 11, HALT |

- **Beispiele:** `addieren`, Befehl 2: ADDIERE 9 = 0011 1001, stammt aus „+ b“. `dreisumme`, Befehl 4: SPEICHERE 11 = 0010 1011, stammt aus „d =“. HALT = 0000 0000, stammt aus dem Programmende.
- **Invarianten:** Der Maschinencode ist genau die Kodierung aus Modul 24 (`kodiere`). Eine Zeile mit k Rechenzeichen ergibt k + 2 Befehle, dazu HALT.

### `51-compiler`

- **Anfangszustand:** erster Start, Schritt 0 von 7, Maschinenprogramm leer, c, d, e noch ohne Wert („–“).
- **Ablauf beim ersten Start** (7 Schritte):
  - Schritte 1 bis 3: Der Compiler übersetzt Zeile 1, 2, 3. Je Schritt erscheinen die drei Befehle im Maschinenprogramm.
  - Schritt 4: HALT kommt dazu, das Maschinenprogramm wird als Datei gespeichert (10 Befehle, 10 Byte).
  - Schritte 5 bis 7: Der Prozessor führt die Befehle von Zeile 1, 2, 3 aus. c = 12, dann d = 24, dann e = 17.
- **Bedienung:** Auswahl „Start:“ (`erster`, `zweiter`) beginnt von vorn. Beim zweiten Start liegt die Datei schon vor: 3 Schritte, nur Ausführen, der Compiler arbeitet nicht.
- **Zähler:** „Übersetzte Zeilen in diesem Start“ (erster Start am Ende 3, zweiter 0) und „ausgeführte Zeilen“ (am Ende 3).
- **Invarianten:** Ausgeführt wird erst, wenn alle Zeilen übersetzt sind.

### `51-interpreter`

- **Anfangszustand:** erster Start, Schritt 0 von 6, c, d, e ohne Wert.
- **Ablauf** (6 Schritte, bei jedem Start gleich): ungerade Schritte übersetzen die nächste Zeile, gerade Schritte führen sie aus. Schritt 2: c = 12, Schritt 4: d = 24, Schritt 6: e = 17.
- **Darstellung:** Der Interpreter zeigt die übersetzten Befehle der aktuellen Zeile, behält sie aber nicht. Es entsteht keine Datei („keine Datei: Der Quelltext wird bei jedem Start neu übersetzt“).
- **Bedienung:** Auswahl „Start:“ (`erster`, `zweiter`) beginnt von vorn. Beim zweiten Start wird wieder jede Zeile übersetzt.
- **Zähler** wie bei `51-compiler`: am Ende bei jedem Start 3 übersetzte und 3 ausgeführte Zeilen.
- **Invarianten:** Zeile k wird ausgeführt, bevor Zeile k + 1 übersetzt wird. Die Endwerte sind dieselben wie beim Compiler.

### `51-fehler`

- **Anfangszustand:** Fehler `keiner`.
- **Darstellung:** links der Quelltext mit Zeilennummern, die fehlerhafte Zeile markiert. Rechts zwei Spalten „Compiler“ und „Interpreter“, je mit Meldung und den Werten von c, d, e. Kein Ablauf, das Ergebnis steht sofort da.
- **Bedienung:** Auswahl „Fehler:“

| Wert | Zeile 3 lautet | Compiler | Interpreter |
|---|---|---|---|
| `keiner` | `e = d − a` | übersetzt, läuft: c = 12, d = 24, e = 17 | läuft: c = 12, d = 24, e = 17 |
| `formal` | `e = d −` | Fehlermeldung beim Übersetzen, Zeile 3: Nach „−“ fehlt ein Wert. Nichts wurde ausgeführt: c, d, e „–“. | Zeilen 1 und 2 laufen (c = 12, d = 24), Abbruch in Zeile 3 mit derselben Meldung, e „–“. |
| `inhaltlich` | `e = d + a` | läuft ohne Meldung: e = 31 | läuft ohne Meldung: e = 31 |

- Bei `inhaltlich` steht unter beiden Spalten: „Erwartet war e = 17. Kein Übersetzer meldet das, denn die Zeile ist gültig. Erst ein Test mit bekanntem Ergebnis zeigt den Fehler.“
- **Invarianten:** Ein formaler Fehler verhindert beim Compiler jede Ausführung. Ein inhaltlicher Fehler führt bei beiden zum selben falschen Ergebnis.

### `51-linker`

Modellwerte, im Schaubild so bezeichnet: eigener Programmteil 4 KiB, die Funktion `zeige` aus der Bibliothek 12 KiB, die ganze Bibliothek „anzeige“ 60 KiB.

- **Anfangszustand:** Binden `statisch`, Bibliothek auf dem Zielrechner `vorhanden`, Schritt 0 von 4.
- **Ablauf** (4 Schritte):
  1. Der Compiler übersetzt den eigenen Quelltext in eine **Objektdatei** (4 KiB). Sie ruft `zeige` auf, die Stelle ist noch offen („zeige: ?“).
  2. Der Linker sucht `zeige` in der fertig übersetzten Bibliothek „anzeige“ und findet sie.
  3. `statisch`: Der Linker kopiert den Code von `zeige` hinein. Ausführbare Datei 16 KiB. `dynamisch`: Der Linker trägt nur einen Verweis auf die Bibliothek ein. Ausführbare Datei 4 KiB.
  4. Start auf dem Zielrechner. `statisch`: läuft, unabhängig von der Bibliothek. `dynamisch` mit `vorhanden`: Die Bibliothek (60 KiB) wird beim Start dazugeladen, das Programm läuft. `dynamisch` mit `fehlt`: „Programm startet nicht: Bibliothek anzeige nicht gefunden.“
- **Bedienung:** Auswahl „Binden:“ (`statisch`, `dynamisch`) und „Bibliothek auf dem Zielrechner:“ (`vorhanden`, `fehlt`) beginnen von vorn.
- **Invarianten:** Bei `statisch` ändert „Bibliothek auf dem Zielrechner“ nichts am Ergebnis. Die Objektdatei allein ist nie startbar.

### `51-plattform`

Drei Zielrechner, Plattform = Betriebssystem und Prozessor: `windows-x86` „Windows · x86-64“, `macos-arm` „macOS · ARM“, `linux-arm` „Linux · ARM“.

- **Anfangszustand:** Weg `nativ`, übersetzt für Windows · x86-64, auf allen drei Rechnern ist eine Laufzeitumgebung (virtuelle Maschine und Interpreter) installiert.
- **Bedienung:**
  - Auswahl „Weg:“: `nativ` (Compiler → Maschinencode), `bytecode` (Compiler → Bytecode → virtuelle Maschine), `interpreter` (Quelltext → Interpreter).
  - Auswahl „Übersetzt für:“ mit den drei Plattformen, wirkt nur bei `nativ`.
  - Klick auf einen Rechner schaltet dort die Laufzeitumgebung ein oder aus.
- **Ergebnis je Rechner:**

| Weg | ausgeliefert wird | läuft, wenn | sonst |
|---|---|---|---|
| `nativ` | Maschinencode für eine Plattform | die Plattform genau passt | „läuft nicht: Maschinencode für {Plattform}, neu übersetzen“ |
| `bytecode` | eine Bytecode-Datei für alle | eine virtuelle Maschine installiert ist | „läuft nicht: virtuelle Maschine fehlt“ |
| `interpreter` | der Quelltext | ein Interpreter installiert ist | „läuft nicht: Interpreter fehlt“ |

- **Beispiele:** `nativ` für Windows · x86-64: nur dieser Rechner läuft. `nativ` für macOS · ARM: Linux · ARM läuft nicht, obwohl der Prozessor gleich ist. `bytecode`, Laufzeitumgebung auf Linux · ARM aus: Windows und macOS laufen, Linux nicht.
- **Invarianten:** Bei `nativ` spielt die Laufzeitumgebung keine Rolle. Bei `interpreter` steht der Hinweis „Der Quelltext ist beim Kunden lesbar.“

### `51-vergleich`

**Taktmodell** (Modellwerte, im Schaubild so bezeichnet): Eine Zeile übersetzen dauert 4 Takte, eine übersetzte Zeile ausführen 1 Takt.

Programm mit Z = 4 Zeilen:

```
summe = 0
wiederhole n mal:
    summe = summe + a
zeige summe
```

Ausgeführte Zeilen je Start: A = 2 + 2n (Zeilen 1 und 4 einmal, Kopf und Rumpf der Schleife je n-mal).

| | Gesamtzeit bei s Starts |
|---|---|
| Compiler | 4 · Z + s · A = 16 + s · A (übersetzt nur beim ersten Start) |
| Interpreter | s · A · (4 + 1) = 5 · s · A (übersetzt jede ausgeführte Zeile neu) |

- **Anfangszustand:** n = 10, s = 1, Schritt 0 von 10, Takt 0.
- **Bedienung:** Regler „Wiederholungen n:“ (0 bis 20, Start 10) und „Starts:“ (1 bis 5, Start 1) beginnen von vorn. „ans Ende“ springt zu Schritt 10.
- **Ablauf:** 10 Schritte. G ist die größere der beiden Gesamtzeiten, Schritt s zeigt Takt T = ⌈s · G : 10⌉. Jede Bahn zeigt, was bis Takt T fertig ist: Compiler zuerst „{u} von 4 Zeilen übersetzt“ (u = ⌊T : 4⌋, höchstens 4), danach ausgeführte Zeilen; Interpreter ausgeführte Zeilen ⌊T : 5⌋. Ausgeführte Zeilen zählen über alle Starts, höchstens s · A.
- **Ergebnis** (Takte):

| n | s | A | Compiler | Interpreter | schneller |
|---|---|---|---|---|---|
| 0 | 1 | 2 | 18 | 10 | Interpreter |
| 1 | 1 | 4 | 20 | 20 | Gleichstand |
| 10 | 1 | 22 | 38 | 110 | Compiler |
| 0 | 5 | 2 | 26 | 50 | Compiler |
| 20 | 5 | 42 | 226 | 1050 | Compiler |

- **Darstellung:** zwei Bahnen „Compiler“ und „Interpreter“. Balken mit Übersetzen (Farbe `steuerung`) und Ausführen (Farbe `daten`), beschriftet mit Text und Zahl. Bei Schritt 10 zusätzlich „Erste Zeile läuft nach: Compiler 17 Takten, Interpreter 5 Takten“.
- **Invarianten:** Fortschritt nimmt nie ab. Bei Schritt 10 sind beide fertig. Bei Gleichstand heißt es „Gleichstand“.

### Trainer `51-trainer`

| Stufe | Beschriftung | Aufgabe | Lösung |
|---|---|---|---|
| `befehle` | Befehle zählen | Programm aus 1 bis 3 Zeilen mit je 1 bis 4 Rechenzeichen. Frage: Wie viele Befehle erzeugt der Compiler für den Kleinen Klaus, HALT mitgezählt? | Summe der (k + 2) je Zeile, plus 1 |
| `takte` | Takte | Z (3 bis 12) Zeilen, A (Z bis 60) ausgeführte Zeilen je Start, s (1 bis 5) Starts. Gefragt ist Compiler oder Interpreter, Taktmodell wie oben | 4 · Z + s · A bzw. 5 · s · A |
| `fehler` | Fehler | Programm mit L (4 bis 9) Zeilen, formaler Fehler in Zeile k (2 bis L). Gefragt: Wie viele Zeilen führt der Compiler bzw. der Interpreter aus, bevor er abbricht? | Compiler 0, Interpreter k − 1 |
| `begriffe` | Begriffe | eine Aussage aus einer festen Liste, Antwort einer der Begriffe Compiler, Interpreter, Linker, virtuelle Maschine (in der Frage genannt) | der passende Begriff |
| `mix` | Mischung | eine der vier | |

- Zahlen gelten mit Leerzeichen und führenden Nullen.
- Bei `begriffe` gelten Groß- und Kleinschreibung gleich, ein Artikel davor („der Linker“) ist erlaubt, „VM“ gilt für virtuelle Maschine, „Binder“ für Linker.
- Der Rechenweg zeigt bei `befehle` die Befehle je Zeile, bei `takte` die Formel mit eingesetzten Zahlen, bei `fehler` die Begründung, bei `begriffe` einen Satz zur Erklärung.
- Die gezeigte Lösung wird immer als richtig erkannt.

## Was der Modultext klarstellen muss

- **Das Modell vereinfacht:** Echte Interpreter wie der von Python prüfen meist erst die ganze Datei auf Schreibfehler und übersetzen in Bytecode, bevor etwas läuft. Zeile für Zeile arbeiten etwa Kommandozeilen-Shells. Teil 3 und 4 zeigen das reine Prinzip.
- **Mischformen:** Java und C# übersetzen in Bytecode für eine virtuelle Maschine. Ein **Just-in-Time-Compiler** (JIT) übersetzt häufig ausgeführte Teile erst zur Laufzeit in Maschinencode. Kommt nur im Text vor.
- **Statisches Binden** im Modell kopiert nur die benötigte Funktion, wie es Linker meist tun. Dynamische Bibliotheken heißen unter Windows DLL, unter Linux Shared Object (`.so`).
- **Plattform** heißt Betriebssystem und Prozessor zusammen. Gleicher Prozessor reicht nicht.
- **Werkzeuge:** Editor, Compiler, Linker und Debugger stecken oft gemeinsam in einer **integrierten Entwicklungsumgebung** (IDE). Der **Debugger** hilft bei inhaltlichen Fehlern: Programm anhalten, Variablen ansehen. Nur Text, kein Schaubild.
- **Sprachen zuordnen** (typische Umsetzung, Tabelle): C, C++ und Rust kompiliert, Java und C# Bytecode, Python, JavaScript und Shell-Skripte interpretiert bzw. JIT. Mit dem Hinweis, dass es auf die Umsetzung ankommt, nicht auf die Sprache.

## Nicht-Ziele

Keine Editierfläche für eigenen Quelltext. Keine Phasen eines Compilers im Einzelnen (lexikalische Analyse, Syntaxbaum, Optimierung), höchstens als Hinweis. Kein echter Befehlssatz, keine echten Dateigrößen, keine Benchmarks. Keine Programmierparadigmen (prozedural, objektorientiert) und keine Kontrollstrukturen: Die gehören zu Modul 52. Laufzeitfehler wie die Division durch null nur als kurzer Absatz im Text von Teil 4 (Rückmeldung aus Issue #15), nicht im Schaubild und nicht im Trainer.

## Schnittstelle

„Ablaufsteuerung“ ist die Leiste von `Ablauf`. Werte ohne Inhalt erscheinen als „–“. Nach „1“ steht die Einzahl (Zeile, Takt, Befehl).

| Schaubild | Bedienelemente | Klickziele | Zustand |
|---|---|---|---|
| `51-ebenen` | Auswahl „Quelltext:“ (`addieren`, `subtrahieren`, `dreisumme`) | „Befehl 1“ … „Befehl n“ | `Quelltext {Quelltext}: {n} Befehle. {Befehl 1 = Muster; …}. {Markiert: Befehl {i}, {Befehl} = {8 Bit}, stammt aus „{Teil}“.\|Nichts markiert.}` |
| `51-compiler` | Ablaufsteuerung, Auswahl „Start:“ (`erster`, `zweiter`) | – | `Compiler, {erster\|zweiter} Start: Schritt {s} von {g}. Übersetzte Zeilen: {u}. Ausgeführte Zeilen: {x}. Maschinenprogramm: {n} Befehle{, gespeichert}. c = {c}, d = {d}, e = {e}. {Erklärung}` |
| `51-interpreter` | Ablaufsteuerung, Auswahl „Start:“ (`erster`, `zweiter`) | – | `Interpreter, {erster\|zweiter} Start: Schritt {s} von 6. Übersetzte Zeilen: {u}. Ausgeführte Zeilen: {x}. c = {c}, d = {d}, e = {e}. {Erklärung}` |
| `51-fehler` | Auswahl „Fehler:“ (`keiner`, `formal`, `inhaltlich`) | – | `Fehler {keiner\|formal\|inhaltlich}, Zeile 3: {Quelltext}. Compiler: {Meldung} c = {c}, d = {d}, e = {e}. Interpreter: {Meldung} c = {c}, d = {d}, e = {e}.` |
| `51-linker` | Ablaufsteuerung, Auswahl „Binden:“ (`statisch`, `dynamisch`), „Bibliothek auf dem Zielrechner:“ (`vorhanden`, `fehlt`) | – | `Binden {statisch\|dynamisch}, Bibliothek {vorhanden\|fehlt}: Schritt {s} von 4. {Erklärung}` Ab Schritt 3 zusätzlich `Ausführbare Datei: {g} KiB.`, bei Schritt 4 `Programm {läuft\|startet nicht}.` |
| `51-plattform` | Auswahl „Weg:“ (`nativ`, `bytecode`, `interpreter`), „Übersetzt für:“ (`windows-x86`, `macos-arm`, `linux-arm`) | „Windows · x86-64“, „macOS · ARM“, „Linux · ARM“ | `Weg {Weg}: ausgeliefert wird {Auslieferung}. Windows · x86-64: {läuft\|läuft nicht: …}. macOS · ARM: {…}. Linux · ARM: {…}.` Bei `interpreter` zusätzlich `Der Quelltext ist beim Kunden lesbar.` |
| `51-vergleich` | Ablaufsteuerung, Regler „Wiederholungen n:“, „Starts:“, Knopf „ans Ende“ | – | `{n} Wiederholungen, {s} {Start\|Starts}: Takt {T} von {G}. Compiler: {u} von 4 Zeilen übersetzt, {x} Zeilen ausgeführt. Interpreter: {x} Zeilen ausgeführt.` Bei Schritt 10 zusätzlich `Zeit: Compiler {C}, Interpreter {I} Takte. Schneller: {Compiler\|Interpreter\|Gleichstand}.` |
| `51-trainer` | wie alle Trainer (Fachvertrag 00) | – | – |

## Offene Fragen

Keine.
