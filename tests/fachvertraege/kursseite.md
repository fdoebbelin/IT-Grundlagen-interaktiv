# Fachvertrag: Kursseite

> **Stand:** nachträglich aus dem Bestand beschrieben, Entwurf zur Prüfung durch die Kursleitung · **geprüft von:** – · **Datum:** 20.12.2026
>
> Grundlage von `tests/kursseite/kursseite.spec.js`. Gemeint ist die gebaute Seite in `_site/`, wie GitHub Pages sie ausliefert.

## Zweck

Lernende öffnen den Kurs im Browser, ohne etwas zu installieren. Die Startseite macht neugierig und zeigt, welche Module fertig sind. Jedes fertige Modul öffnet sich als Seite, auf der alle Schaubilder von selbst erscheinen und kein Code zu sehen ist. Wer den Code sehen will, kommt in JupyterLab.

## Startseite

- **Kopf:** Kurstitel als Überschrift, ein Link „Mit Modul NN starten →“ (das erste fertige Fachmodul), eine Zeile „f von g Modulen fertig“.
- **Byte:** acht Lampen als Knöpfe („Bit für 1“ … „Bit für 128“) mit Dezimal- und Binäranzeige. Es zählt von selbst hoch, solange niemand eine Lampe anklickt und die Person keine reduzierte Bewegung eingestellt hat. Nach dem ersten Klick steht es still und stellt eine Aufgabe „Stell die Zahl z ein.“
  - z ist eine Zufallszahl von 1 bis 255. Sie ist nie die Zahl, die gerade eingestellt ist, und nie dieselbe wie die vorige Aufgabe (Vorschlag aus Issue #13).
  - Ist die Zahl erreicht, nennt es ihre Zerlegung in Stellenwerte, etwa „Geschafft: 42 = 32 + 8 + 2. Wie das funktioniert, zeigt Modul 10.“, und einen Knopf „Nächste Zahl“. Bei einer Zweierpotenz entfällt die Zerlegung („Geschafft: 64. …“).
- **Lernkarte:** die Blöcke aus PLANUNG.md. Fertige Module sind Karten mit Vorschaubild, Nummer, Titel, Inhalt und AP1-Bezug und verlinken das Modul. Geplante Module stehen gestrichelt und ohne Link.
- **Mitmachen:** ein Abschnitt „Mitmachen“ unter der Lernkarte mit drei Links auf GitHub: „Rückmeldung geben“ (MITMACHEN.md), „Fehler melden“ (Vorlage `3-fehler.yml`), „Vorschlag machen“ (Vorlage `4-vorschlag.yml`).
- **Fuß:** AP1-Legende, Link „in JupyterLab mit Code“, Link auf GitHub.

## Modulseiten (Voici)

- Jedes fertige Modul ist unter `voici/render/NN Titel.html` erreichbar.
- Nach dem Laden erscheinen alle Schaubilder des Moduls (eines je `%schaubild`-Zeile), ohne dass jemand etwas ausführen muss. Das darf beim ersten Öffnen bis etwa eine Minute dauern.
- Codezellen sind nicht zu sehen, es gibt keine Fehlerausgaben, und kein Schaubild zeigt eine rote Fehlerzeile.
- Lösungen sind eingeklappt und lassen sich aufklappen.
- Oben steht ein Link „← Alle Module“ zurück zur Startseite.
- Rechts daneben stehen „Fehler melden“ (Vorlage `3-fehler.yml`, Titel vorbelegt mit „[Fehler] Modul NN: “) und „Rückmeldung geben“ (MITMACHEN.md). Beide öffnen sich in einem neuen Tab.

## Warme Farben

- Startseite (im Kopf) und jede Modulseite (rechts in der Kopfleiste) haben einen Umschalter „Warme Farben“ (Vorschlag aus Issue #16). Er legt einen warmen Farbton über die ganze Seite, auch über die Schaubilder. Weiß wird zu einem Cremeton.
- Der Browser merkt sich die Wahl. Sie gilt auf allen Seiten des Kurses, bis man sie zurücknimmt. Ohne Wahl ist die Seite hell.
- Die Kopfleiste passt auch mit dem Umschalter auf ein 360 px breites Handy. Dort steht nur das Symbol, ein halb gefüllter Kreis.
- Gedruckt wird immer ohne Farbton. JupyterLab hat eigene Themen und keinen Umschalter.

## JupyterLab

- Der Link im Fuß öffnet JupyterLab mit einem Modul als Notebook. Die Codezellen sind dort sichtbar.

## Nicht-Ziele

Kein Speichern von Fortschritt zwischen Besuchen (geplant als Idee 5 in HANDOFF.md). Keine Anmeldung. Keine Suche.

## Schnittstelle

| Art | Name oder Kennung | Bedeutung |
|---|---|---|
| Link | „Mit Modul NN starten →“ | Kopf |
| Element | `.kopf .stand` | `{f} von {g} Modulen fertig · …` |
| Knöpfe | „Bit für 1“ … „Bit für 128“, `aria-pressed` | Lampen des Bytes |
| Element | `#dezimal`, `#binaer` | `{z}` und `{xxxx xxxx}₂` |
| Element | `#aufgabe` | Aufgabe und Rückmeldung |
| Knopf | „Nächste Zahl“ | nach gelöster Aufgabe |
| Karten | `ul.fertig a` mit `.nr`, `.name`, `img` | fertige Module |
| Link | „← Alle Module“ | auf jeder Modulseite |
| Abschnitt | „Mitmachen“ mit „Rückmeldung geben“, „Fehler melden“, „Vorschlag machen“ | Startseite |
| Links | „Fehler melden“, „Rückmeldung geben“ | Kopfleiste jeder Modulseite |
| Knopf | „Warme Farben“, `aria-pressed` | Umschalter auf Startseite und Modulseiten |
| Element | `iframe.schaubild` | ein Schaubild auf der Modulseite |
| Link | „in JupyterLab mit Code“ | Fuß |
