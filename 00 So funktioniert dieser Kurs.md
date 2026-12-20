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

# 00 So funktioniert dieser Kurs

Wie wird aus Strom eine Zahl? Was passiert im Prozessor, wenn du eine Taste drückst? Und wie findet ein Datenpaket seinen Weg durchs Netz? Dieser Kurs erklärt die Grundlagen der IT so, dass du sie ausprobieren kannst. Jedes Thema hat **Schaubilder**, an denen du etwas einstellst, anklickst oder Schritt für Schritt ablaufen lässt.

Programmieren musst du dafür nicht. Hinter jedem Schaubild steckt zwar ein kleines Programm, aber das bleibt verborgen. Du siehst nur Text, Schaubilder und Aufgaben.

Der Kurs richtet sich an angehende Fachinformatikerinnen und Fachinformatiker und deckt den Stoff ab, der in Teil 1 der Abschlussprüfung (AP1) vorkommt. Er passt aber für alle, die verstehen wollen, wie Computer und Netzwerke funktionieren.

**Einstieg · AP1 ●**

<!-- vorschau: 00-eva -->

## Lernziele

- Du öffnest ein Modul und bringst seine Schaubilder zum Laufen.
- Du bedienst Schaubilder mit der Maus, mit Knöpfen und mit Reglern.
- Du lässt Abläufe Schritt für Schritt ablaufen.
- Du übst mit einem Trainer und schaust dir Lösungen an.
- Du kennst den Aufbau der Module.

```python
%load_ext schaubild
```

Dieses Modul hat fünf Teile:

1. Ein Modul öffnen
2. Schaubilder bedienen
3. Abläufe Schritt für Schritt
4. Üben mit Trainer und Lösungen
5. Wie ein Modul aufgebaut ist

## Teil 1: Ein Modul öffnen

Jedes Modul ist ein **Notebook**: eine Seite, die Text und kleine Programme mischt. Die Programme erzeugen die Schaubilder. Wie sie erscheinen, hängt davon ab, wo du das Modul öffnest:

- **Auf der Kursseite im Browser** laufen die Programme von selbst. Beim ersten Öffnen eines Moduls dauert das einige Sekunden, weil der Browser zuerst Python lädt. Die Leiste oben führt mit **← Alle Module** zurück zur Übersicht.
- **In JupyterLab**, ob auf dem eigenen Rechner oder über den Link „in JupyterLab mit Code“ auf der Kursseite, startest du sie selbst: Wähle im Menü **Run** den Punkt **Run All Cells** (in deutscher Oberfläche: **Ausführen → Alle Zellen ausführen**). Nach ein paar Sekunden erscheinen die Schaubilder an ihren Stellen im Text.

Die Programme selbst siehst du auf der Kursseite gar nicht, in JupyterLab sind sie zu einer schmalen Leiste eingeklappt. Neugierige finden den Code im Ordner `schaubilder/` des Kurses. Für diesen Kurs brauchst du ihn nicht.

Das erste Schaubild steht in Teil 2. Wenn dort eine Reihe Lampen erscheint, hat alles geklappt.

> **Merke:** Erscheint kein Schaubild, warte einige Sekunden. In JupyterLab führst du alle Zellen aus. Steht unter einem Schaubild eine rote Zeile, ist etwas schiefgegangen. In beiden Fällen hilft meist, die Seite neu zu laden.

## Teil 2: Schaubilder bedienen

Schaubilder reagieren auf zwei Arten:

- **In der Zeichenfläche** klickst du Dinge direkt an, zum Beispiel Lampen.
- **Unter der Zeichenfläche** liegen Knöpfe, Regler, Auswahllisten und Eingabefelder. Die erreichst du auch mit der Tabulatortaste und bedienst sie mit der Tastatur.

```python
%schaubild 00-lampen 640 200
```

**Probier aus:**

- Klicke auf eine Lampe. Sie schaltet zwischen 0 (aus) und 1 (an) um.
- Stelle mit dem Regler acht Lampen ein und schalte jede zweite an.
- Springe mit der Tabulatortaste zum Regler und verändere ihn mit den Pfeiltasten.

Die Lampen begegnen dir im ganzen Kurs wieder. Eine leuchtende gelbe Lampe bedeutet immer 1, eine graue immer 0.

## Teil 3: Abläufe Schritt für Schritt

Viele Vorgänge in einem Computer laufen in Schritten ab, und zwar sehr schnell: Milliarden Schritte pro Sekunde. Damit du sie verfolgen kannst, haben solche Schaubilder eine **Ablaufsteuerung**:

| Knopf | Wirkung |
|---|---|
| ⏮ | zurück zum Anfang |
| ◀ | einen Schritt zurück |
| ▶ | einen Schritt weiter |
| ▶▶ abspielen | alle Schritte nacheinander, das Tempo stellst du mit dem Regler ein |

Als Beispiel dient das wichtigste Grundprinzip der Datenverarbeitung: das **EVA-Prinzip**. Jeder Computer, vom Taschenrechner bis zum Großrechner, arbeitet nach demselben Muster. Er nimmt Daten auf (**Eingabe**), bearbeitet sie (**Verarbeitung**) und gibt ein Ergebnis aus (**Ausgabe**).

```python
%schaubild 00-eva 640 290
```

**Probier aus:**

- Gehe mit ▶ durch alle drei Schritte. Wo befindet sich das Signal (der blaue Punkt) jeweils?
- Gehe mit ◀ einen Schritt zurück und wieder vor.
- Spiele den Ablauf mit ▶▶ ab, einmal langsam und einmal mit Tempo 5.

> **Merke:** EVA steht für Eingabe, Verarbeitung, Ausgabe. Tastatur, Maus und Sensoren sind Eingabegeräte, der Prozessor verarbeitet, Bildschirm, Drucker und Lautsprecher sind Ausgabegeräte.

## Teil 4: Üben mit Trainer und Lösungen

Viele Module enden mit einem **Trainer**. Er stellt dir zufällige Aufgaben und prüft deine Antwort. Wenn du nicht weiterkommst, zeigt er dir den Rechenweg. So kannst du beliebig oft üben, mit immer neuen Zahlen.

```python
%schaubild 00-trainer 640 200
```

**Probier aus:**

- Gib eine Antwort ein und drücke die Eingabetaste oder **Prüfen**.
- Lass dir den Rechenweg zeigen und hol dir mit **Neue Aufgabe** die nächste.
- Stelle die Stufe auf „schwer“.

Die Übungen am Ende jedes Moduls haben Lösungen zum Aufklappen. Probiere es hier aus:

**Frage:** Ist ein Mikrofon ein Eingabe- oder ein Ausgabegerät?

<details>
<summary>Lösung anzeigen</summary>

Ein Eingabegerät: Es nimmt Schall auf und wandelt ihn in Daten um. Ein Lautsprecher macht das Umgekehrte und ist deshalb ein Ausgabegerät.

</details>

## Teil 5: Wie ein Modul aufgebaut ist

Alle Module folgen demselben Aufbau:

1. **Einleitung und Lernziele:** worum es geht und was du danach kannst
2. **Teile:** Jeder Teil erklärt einen Gedanken. Dann kommt ein Schaubild, dazu Aufträge unter **Probier aus**, und am Ende ein **Merke**-Kasten mit dem Kern.
3. **Gesamtbild:** Im letzten Teil spielt alles zusammen.
4. **Auf einen Blick:** ein Spickzettel mit den wichtigsten Formeln und Begriffen, gut zum Wiederholen vor der Prüfung
5. **Übungen:** vier Aufgaben im Stil der Abschlussprüfung, die letzte als Bonus, mit Lösungen zum Aufklappen
6. **Trainer:** zufällige Aufgaben, so oft du willst
7. **Weiterlesen:** passende Lernfelder und Lehrbuchkapitel

Oben in jedem Modul steht außerdem, zu welchem **Lernfeld** der Berufsschule das Thema gehört und wie wichtig es für die AP1 ist:

| Zeichen | Bedeutung |
|---|---|
| ●●● | kommt in der AP1 häufig vor, unbedingt üben |
| ●● | hilft beim Verstehen und kommt manchmal vor |
| ● | Vertiefung für Neugierige |

Die Farben in den Schaubildern haben überall dieselbe Bedeutung:

| Farbe | Bedeutung |
|---|---|
| Gelb | 1, aktiv, Strom fließt |
| Grau | 0, inaktiv |
| Blau | Daten |
| Grün | Adressen |
| Orange | Steuersignale |
| Violett | Ergebnis |

Kein Schaubild verlässt sich allein auf die Farbe. Was eine Farbe zeigt, steht immer auch als Text oder Zahl daneben.

## Auf einen Blick

- Auf der Kursseite erscheinen die Schaubilder von selbst, in JupyterLab nach **Run → Run All Cells**.
- Gelb heißt 1, grau heißt 0.
- Ablaufsteuerung: ⏮ Anfang, ◀ zurück, ▶ weiter, ▶▶ abspielen.
- **EVA-Prinzip:** Eingabe → Verarbeitung → Ausgabe

## Übungen

1. Stelle im Lampen-Schaubild aus Teil 2 sechs Lampen ein. Schalte so viele an, dass genau die Hälfte leuchtet. Welche Lampen du wählst, ist egal.

2. Ordne zu: Tastatur, Bildschirm, Prozessor, Drucker, Scanner, Lautsprecher. Was gehört zur Eingabe, was zur Verarbeitung, was zur Ausgabe?

   <details>
   <summary>Lösung anzeigen</summary>

   Eingabe: Tastatur, Scanner. Verarbeitung: Prozessor. Ausgabe: Bildschirm, Drucker, Lautsprecher.

   </details>

3. Beschreibe das EVA-Prinzip an einem Geldautomaten. Nenne für Eingabe, Verarbeitung und Ausgabe je ein Beispiel.

   <details>
   <summary>Lösung anzeigen</summary>

   Eingabe: Karte einstecken, PIN und Betrag eintippen. Verarbeitung: PIN prüfen, Kontostand abfragen, Betrag abbuchen. Ausgabe: Geldscheine, Beleg, Meldungen auf dem Bildschirm. Andere passende Beispiele sind genauso richtig.

   </details>

4. **Bonus:** Ein Computer muss sich Daten auch merken können, etwa die eingegebene PIN, bis sie geprüft ist. Wo würdest du einen **Speicher** in das EVA-Bild einzeichnen? Mit welchen Teilen ist er verbunden?

   <details>
   <summary>Lösung anzeigen</summary>

   Der Speicher gehört zur Verarbeitung und ist mit ihr in beide Richtungen verbunden: Der Prozessor legt Daten dort ab und holt sie wieder. Oft spricht man deshalb vom **EVAS-Prinzip** (Eingabe, Verarbeitung, Ausgabe, Speicherung). Wie Prozessor und Speicher genau zusammenarbeiten, zeigt Modul 23 (Von-Neumann-Architektur).

   </details>

## Weiterlesen

- Das nächste Modul (10 Stellenwertsysteme) zeigt, wie ein Computer mit nur zwei Zuständen, 0 und 1, beliebige Zahlen darstellt.
- Eine Übersicht über alle Module steht in der Datei `README.md`.
