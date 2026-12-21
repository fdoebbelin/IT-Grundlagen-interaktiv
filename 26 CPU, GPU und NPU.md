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

# 26 CPU, GPU und NPU

Im Datenblatt eines neuen Notebooks stehen oft gleich drei Recheneinheiten: eine CPU, eine GPU und eine NPU. Warum reicht nicht eine einzige, möglichst schnelle? Weil Aufgaben verschieden sind. Ein Meisterkoch bereitet ein schwieriges Menü schneller zu als hundert Küchenhilfen. Sollen aber tausend Kartoffeln geschält werden, gewinnen die Küchenhilfen.

In diesem Modul findest du heraus, welche Aufgaben sich aufteilen lassen, warum Grafikprozessoren auch für künstliche Intelligenz (KI) genutzt werden und weshalb die schnellste Einheit nicht immer die beste Wahl ist.

**Lernfeld 2 · AP1 ●●**

## Lernziele

- Du unterscheidest Aufgaben, die sich aufteilen lassen, von solchen, die Schritt für Schritt laufen müssen.
- Du erklärst, was SIMD bedeutet, und berechnest, wie viele Anweisungen dadurch wegfallen.
- Du begründest, wann eine GPU schneller ist als eine CPU und wann nicht.
- Du beschreibst Multiplizieren und Addieren als Kern vieler KI-Berechnungen.
- Du vergleichst Recheneinheiten nach Rechenleistung pro Watt und wählst für eine Praxissituation die passende aus.

```python
%load_ext schaubild
```

Dieses Modul hat fünf Teile:

1. Nacheinander oder gleichzeitig?
2. Eine Anweisung, viele Daten
3. Viele Pixel: Arbeit für die GPU
4. Multiplizieren und Addieren: der Kern der KI
5. Gesamtbild: Das Wettrennen

## Teil 1: Nacheinander oder gleichzeitig?

Ein **Kern** (*core*) ist ein vollständiges Rechenwerk mit eigenem Steuerwerk. Er arbeitet ein Programm Befehl für Befehl ab, wie der Kleine Klaus in Modul 24. Heutige Prozessoren haben mehrere Kerne, die gleichzeitig arbeiten. Ob das hilft, hängt von der Aufgabe ab:

- **Unabhängige Teilaufgaben** brauchen einander nicht. 12 Fotos verkleinern: Jeder Kern nimmt sich ein Foto. Das heißt **parallel** arbeiten.
- Bei einer **Kette** braucht jeder Schritt das Ergebnis des vorigen. Ein Sparkonto mit Zinsen, die jedes Jahr auf Cent gerundet werden: Das dritte Jahr kannst du erst rechnen, wenn das zweite fertig ist. Das heißt **seriell** arbeiten.

Bei n unabhängigen Teilaufgaben und k Kernen braucht man n : k Runden, aufgerundet. 12 Teilaufgaben auf 5 Kernen ergeben 12 : 5 = 2 Rest 2, also 3 Runden.

Die meisten Programme sind gemischt: Ein Teil läuft nacheinander, der Rest lässt sich verteilen. Der serielle Teil begrenzt dann, wie schnell es überhaupt werden kann, egal wie viele Kerne du hinzufügst. Diese Beobachtung heißt **Amdahlsches Gesetz**.

In diesem Modul zählen wir in **Takten**. Hier dauert jede Teilaufgabe einen Takt.

```python
%schaubild 26-parallel 640 390
```

**Probier aus:**

- Gehe die 12 unabhängigen Teilaufgaben mit 4 Kernen durch. Stelle dann 5 Kerne ein. Wird es schneller?
- Wähle „Kette aus 12 Schritten“ und 16 Kerne. Was tun die Kerne 2 bis 16?
- Wähle „erst 4 Schritte Kette, dann 8 unabhängige“. Ab wie vielen Kernen wird es nicht mehr schneller?

> **Merke:** Mehr Kerne helfen nur bei Teilaufgaben, die nicht aufeinander warten. Eine Kette wird durch mehr Kerne nicht schneller.

## Teil 2: Eine Anweisung, viele Daten

Ein Foto soll heller werden. Dafür wird zu jedem Bildpunkt (**Pixel**) dieselbe Zahl addiert. Ein einfaches Rechenwerk braucht für acht Pixel acht Additionen, jede mit einer eigenen Anweisung.

Es geht auch anders: Ein breites Register nimmt mehrere Werte nebeneinander auf, und eine einzige Anweisung bearbeitet alle zugleich. Das heißt **SIMD** (*single instruction, multiple data*), auf Deutsch: eine Anweisung, viele Daten. Du kannst es dir wie einen Stempel vorstellen, der vier Felder auf einmal bedruckt.

Wie viele Werte hineinpassen, hängt von den Breiten ab. In ein Register mit 128 Bit passen 128 : 8 = 16 Werte zu je 8 Bit oder 128 : 32 = 4 Werte zu je 32 Bit. Bei PC-Prozessoren sind SIMD-Register mit 128, 256 und teils 512 Bit üblich.

Das Schaubild hellt acht Pixel um 50 auf. Eine Graustufe reicht von 0 (schwarz) bis 255 (weiß), deshalb ist bei 255 Schluss.

```python
%schaubild 26-simd 640 300
```

**Probier aus:**

- Gehe die Pixel einzeln durch. Wie viele Anweisungen sind nötig?
- Stelle 4 Werte je Anweisung ein. Wie viele Anweisungen sind es jetzt, und welche Pixel sind nach der ersten fertig?
- Vergleiche das Ergebnis bei 1 und bei 8 Werten. Was ändert sich, was bleibt gleich?

> **Merke:** SIMD heißt: Eine Anweisung bearbeitet mehrere Werte gleichzeitig. Das Ergebnis bleibt gleich, die Zahl der Anweisungen sinkt.

## Teil 3: Viele Pixel: Arbeit für die GPU

Ein Bildschirm mit 1920 × 1080 Pixeln hat 2.073.600 Bildpunkte, die sich 60-mal in der Sekunde ändern können. Dafür entstand der **Grafikprozessor** (*graphics processing unit*, **GPU**). Er ist anders gebaut als die CPU:

| | CPU | GPU |
|---|---|---|
| Kerne | wenige, dafür starke | sehr viele einfache |
| gut bei | Ketten, Entscheidungen, wechselnden Aufgaben | derselben Rechnung für sehr viele Werte |
| Rolle | führt Betriebssystem und Programme aus | bekommt Arbeit von der CPU zugeteilt |

Vorsicht beim Vergleichen: Was Hersteller bei GPUs als Kerne zählen, sind meist einzelne Rechenwerke. Sie führen in Gruppen dieselbe Anweisung aus, ähnlich wie bei SIMD. Mit CPU-Kernen ist die Zahl nicht vergleichbar.

Eine Grafikkarte hat eigenen Speicher. Die Daten müssen erst dorthin **transportiert** werden, und das kostet Zeit. Steckt die GPU mit im Prozessor, teilt sie sich den Arbeitsspeicher mit der CPU, und dieser Weg wird kürzer.

Ab hier rechnen wir mit einem **Modell**. Die Zahlen sind erfunden, nur die Verhältnisse sind typisch:

- **CPU:** 4 Kerne, 1 Takt je Teilaufgabe
- **GPU:** 128 Kerne, 4 Takte je Teilaufgabe, vorher 8 Takte Datentransport

Im Schaubild wird ein Graustufenbild schwarz-weiß: Jeder Pixel über 127 wird weiß, jeder andere schwarz. Kein Pixel braucht seinen Nachbarn, die Teilaufgaben sind also unabhängig.

```python
%schaubild 26-bild 640 370
```

**Probier aus:**

- Wer ist bei 16 Pixeln schneller? Woran liegt das?
- Vergrößere das Bild. Bei welcher Pixelzahl steht es unentschieden?
- Stelle 1024 Pixel ein. Wie viele Takte brauchen CPU und GPU?
- Schalte den Datentransport aus und geh zurück auf 16 Pixel. Was ändert sich?

> **Merke:** Eine GPU gewinnt durch Menge, nicht durch schnelle Kerne. Sie lohnt sich bei vielen gleichen, unabhängigen Rechnungen. Bei kleinen Aufgaben kostet der Datentransport mehr, als sie einspart.

## Teil 4: Multiplizieren und Addieren: der Kern der KI

Dieser Teil ist eine Vertiefung. Ein **neuronales Netz**, etwa zur Bilderkennung, besteht aus Schichten. Jede Schicht nimmt Zahlen entgegen, multipliziert sie mit gelernten **Gewichten** und zählt die Ergebnisse zusammen. Der Grundschritt ist immer derselbe:

Summe neu = Summe alt + Wert · Gewicht

Er heißt **Multiplizier-Addition** (*multiply-accumulate*, MAC). Werte und Gewichte stehen in Tabellen aus Zahlen, den **Matrizen**. Eine Schicht zu berechnen heißt vor allem, Matrizen zu multiplizieren.

So entsteht ein Feld der Ergebnismatrix C: Nimm eine Zeile von A und eine Spalte von B, multipliziere die Zahlen paarweise und addiere. Für das Feld in Zeile 1, Spalte 1 ist das 1 · 5 + 2 · 7 = 19.

Eine Matrix mit z Zeilen und m Spalten mal eine Matrix mit m Zeilen und s Spalten braucht z · m · s Multiplizier-Additionen. Bei 2 × 2 mal 2 × 2 sind das 8. Bei 1000 × 1000 mal 1000 × 1000 ist es schon eine Milliarde.

Die Felder von C sind voneinander unabhängig, man kann sie gleichzeitig berechnen. Deshalb eignen sich GPUs gut für KI. Eine **NPU** (*neural processing unit*) geht noch weiter: Sie besteht vor allem aus Multiplizier-Addierern und ist auf solche Rechnungen spezialisiert.

```python
%schaubild 26-matrix 640 330
```

**Probier aus:**

- Gehe mit einem Rechenwerk die ersten zwei Schritte durch. Wie entsteht die 19?
- Welche Zeile und welche Spalte ergeben das Feld in Zeile 2, Spalte 1?
- Wähle 4 Rechenwerke. Wie viele Schritte sind es, und wie viele Multiplizier-Additionen insgesamt?

> **Merke:** KI-Modelle bestehen zum größten Teil aus Multiplizier-Additionen. Weil sich diese gut verteilen lassen, sind GPUs und NPUs dafür gebaut.

## Teil 5: Gesamtbild: Das Wettrennen

Jetzt treten alle drei gegeneinander an. Zum Modell aus Teil 3 kommen die NPU und der Energiebedarf hinzu. Die Energie ist die Zahl der Takte mal die Energieeinheiten je Takt.

| Modellwerte | CPU | GPU | NPU |
|---|---|---|---|
| Recheneinheiten | 4 | 128 | 16 |
| Takte je Teilaufgabe | 1 | 4 | 1 |
| Datentransport | – | 8 Takte | – |
| Energieeinheiten je Takt | 8 | 32 | 2 |
| kann | alles | alles | nur Multiplizieren und Addieren |

Beispiel: Die GPU braucht für 1024 unabhängige Teilaufgaben 1024 : 128 = 8 Runden zu 4 Takten, dazu 8 Takte Transport. Das sind 40 Takte und 40 · 32 = 1280 Energieeinheiten.

Das Modell trennt schärfer als die Wirklichkeit: Auch CPU-Kerne haben SIMD-Rechenwerke, die hier fehlen, und echte NPUs können etwas mehr als Multiplizieren und Addieren.

```python
%schaubild 26-wettrennen 640 420
```

**Probier aus:**

- Lass das Bild mit 1024 Teilaufgaben laufen. Wie viele Teilaufgaben sind nach dem ersten Schritt bei CPU und GPU fertig?
- Wähle „Kette“. Wer gewinnt, und wie viele Kerne der GPU arbeiten?
- Wähle „KI-Schicht“ mit 1024 Teilaufgaben. Wer ist am schnellsten, wer am sparsamsten?
- Verkleinere die KI-Schicht auf 16 Teilaufgaben. Welchen Platz belegt die GPU jetzt, und warum?

Drei Dinge lohnen einen genaueren Blick:

- **Rechenleistung pro Watt.** Bei Notebooks und Handys zählt nicht nur das Tempo, sondern auch Akku und Wärme. Die Leistung von KI-Einheiten wird oft in **TOPS** angegeben (*tera operations per second*, Billionen Rechenoperationen je Sekunde). Eine NPU mit 40 TOPS bei 8 Watt schafft 40 : 8 = 5 TOPS pro Watt (Rechenbeispiel). TOPS sind Spitzenwerte. Vergleichen darfst du sie nur bei gleicher Genauigkeit der Zahlen, etwa 8 Bit.
- **Trainieren und Anwenden sind zweierlei.** Beim **Training** lernt ein Modell seine Gewichte. Große Modelle trainiert man meist auf vielen GPUs oder ähnlichen Beschleunigern im Rechenzentrum. Das Anwenden eines fertigen Modells heißt **Inferenz**. Dafür ist die NPU im Notebook gedacht, etwa um bei einer Videokonferenz den Hintergrund unscharf zu machen.
- **Die Software muss mitspielen.** Eine GPU oder NPU hilft nur, wenn das Programm sie nutzt. Frage deshalb vor dem Kauf zuerst, welche Programme laufen sollen und was sie unterstützen.

## Auf einen Blick

| | CPU | GPU | NPU |
|---|---|---|---|
| ausgeschrieben | *central processing unit* | *graphics processing unit* | *neural processing unit* |
| Bauweise | wenige starke Kerne | sehr viele einfache Rechenwerke | viele Multiplizier-Addierer |
| Stärke | Ketten, Entscheidungen, wechselnde Aufgaben | dieselbe Rechnung für sehr viele Werte | KI-Modelle sparsam anwenden |
| Schwäche | sehr große gleichförmige Aufgaben | Ketten, kleine Aufgaben | fast alles andere |

| Begriff | Bedeutung |
|---|---|
| seriell | nacheinander, jeder Schritt wartet auf den vorigen |
| parallel | gleichzeitig, die Teilaufgaben sind unabhängig |
| SIMD | eine Anweisung bearbeitet mehrere Werte |
| Multiplizier-Addition (MAC) | Summe + Wert · Gewicht, Grundschritt vieler KI-Berechnungen |
| Training / Inferenz | Modell lernt / fertiges Modell wird angewendet |
| TOPS | Billionen Rechenoperationen je Sekunde |

- **Takte:** (Teilaufgaben : Kerne, aufgerundet) · Takte je Teilaufgabe
- **SIMD:** Werte je Anweisung = Registerbreite : Wertbreite
- **Matrizen:** (z × m) mal (m × s) braucht z · m · s Multiplizier-Additionen
- **Effizienz:** Rechenleistung pro Watt = TOPS : Watt

| Arbeitsplatz | worauf es ankommt |
|---|---|
| Büro: Text, Tabellen, Browser | CPU mit einigen Kernen, die GPU im Prozessor genügt |
| 3D-Konstruktion, Videoschnitt | leistungsfähige GPU, oft als eigene Grafikkarte |
| KI-Funktionen auf dem Notebook | NPU, damit der Akku länger hält |
| große KI-Modelle trainieren | GPUs mit viel eigenem Speicher, meist im Server |

## Übungen

1. Eine Firma will 100 Fotos verkleinern. Jedes Foto dauert auf einem Kern 3 Sekunden, die Fotos sind unabhängig voneinander. a) Wie lange dauert es auf einem Kern? b) Wie lange auf 8 Kernen? c) Ein SIMD-Register ist 256 Bit breit. Wie viele Pixelwerte zu je 8 Bit bearbeitet eine Anweisung?

   <details>
   <summary>Lösung anzeigen</summary>

   a) 100 · 3 s = **300 Sekunden** (5 Minuten).

   b) 100 : 8 = 12 Rest 4, aufgerundet 13 Runden. 13 · 3 s = **39 Sekunden**. In der letzten Runde arbeiten nur vier Kerne.

   c) 256 : 8 = **32 Werte** je Anweisung.

   </details>

2. Ordne jeder Aufgabe die Einheit zu, die am besten passt (CPU, GPU oder NPU), und begründe kurz:
   a) eine 3D-Szene mit Millionen Pixeln berechnen
   b) auf dem Notebook im Akkubetrieb laufend Sprache mit einem fertigen KI-Modell erkennen
   c) das Betriebssystem und eine Buchhaltung ausführen
   d) Zinsen für 30 Jahre berechnen, jedes Jahr auf Cent gerundet

   <details>
   <summary>Lösung anzeigen</summary>

   a) **GPU**: dieselbe Rechnung für sehr viele, weitgehend unabhängige Pixel.

   b) **NPU**: ein fertiges Modell anwenden (Inferenz), dauerhaft und sparsam.

   c) **CPU**: wechselnde Aufgaben mit vielen Entscheidungen.

   d) **CPU**: eine Kette, denn jedes Jahr braucht das gerundete Ergebnis des vorigen.

   </details>

3. Ein Kollege sagt: „Die Grafikkarte hat Tausende Kerne, der Prozessor nur acht. Also läuft jedes Programm auf der Grafikkarte viel schneller.“ Begründe mit drei Argumenten, warum das nicht stimmt.

   <details>
   <summary>Lösung anzeigen</summary>

   - **Ketten lassen sich nicht aufteilen.** Wartet jeder Schritt auf den vorigen, arbeitet nur ein Kern, und ein einzelner GPU-Kern ist langsamer als ein CPU-Kern.
   - **Die Daten müssen erst zur Grafikkarte.** Bei kleinen Aufgaben dauert der Transport länger, als die GPU beim Rechnen einspart.
   - **Die Kernzahlen sind nicht vergleichbar.** GPU-Kerne sind einfache Rechenwerke, die in Gruppen dieselbe Anweisung ausführen.

   Außerdem muss das Programm für die GPU geschrieben sein. Viele Programme sind das nicht.

   </details>

4. **Bonus:** Du berätst ein Planungsbüro. Zehn Personen im Außendienst brauchen Notebooks. Sie nutzen täglich mehrere Stunden Videokonferenzen mit KI-Funktionen (Hintergrund ausblenden, Untertitel) im Akkubetrieb. Zur Wahl stehen: Gerät A erledigt die KI-Funktionen mit einer GPU (120 TOPS bei 60 Watt), Gerät B mit einer NPU (45 TOPS bei 9 Watt). Die Videosoftware braucht 30 TOPS und unterstützt beide. a) Berechne die Rechenleistung pro Watt. b) Welches Gerät empfiehlst du? c) Zwei Kolleginnen im Büro erstellen täglich 3D-Modelle. Was ändert sich für sie?

   <details>
   <summary>Lösung anzeigen</summary>

   a) Gerät A: 120 : 60 = **2 TOPS pro Watt**. Gerät B: 45 : 9 = **5 TOPS pro Watt**.

   b) **Gerät B.** Beide schaffen die nötigen 30 TOPS. Gerät B braucht für dieselbe Rechenarbeit aber nur etwa 40 Prozent der Energie (2 : 5 = 0,4). Das schont den Akku, und das Gerät wird weniger warm. Dass Gerät A mehr Spitzenleistung hat, nützt hier nichts.

   c) 3D-Modelle bedeuten sehr viele gleiche Rechnungen für Ecken und Pixel. Dafür brauchen die beiden eine **leistungsfähige GPU**. Eine NPU hilft bei der 3D-Darstellung kaum. Vorher sollte geklärt werden, welche Grafikkarten die 3D-Software unterstützt.

   </details>

## Trainer

Die Stufen „Takte“ und „SIMD“ üben die Teile 1 bis 3, „pro Watt“ das Gesamtbild. „Matrix“ gehört zur Vertiefung aus Teil 4.

```python
%schaubild 26-trainer 640 200
```

## Weiterlesen

- **Nächste Module:** 25 Schneller rechnen (Pipeline, Cache und Mehrkern), 15 Bilder und Töne kodieren (Pixel und Farbtiefe), 30 bis 35 (Hardware des Arbeitsplatzes)
- **Lehrbuch:** Sascha Kersken, *IT-Handbuch für Fachinformatiker\*innen*, 10. Auflage, Abschnitt 4.2 „Die Zentraleinheit“ (Mehrkernprozessoren und GPU). NPUs behandelt das Buch dort nicht.
- **Lernfeld:** LF 2 (Arbeitsplätze nach Kundenwunsch ausstatten)
