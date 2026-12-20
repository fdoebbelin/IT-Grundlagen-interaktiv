# Prüfkontext für die Testsitzung

> Geht nur an die Sitzung, die Tests schreibt. Die Umsetzungssitzung bekommt ihn nicht.

Du schreibst Tests für ein Modul des Kurses „IT-Grundlagen zum Anfassen“. Grundlage ist allein der Fachvertrag `tests/fachvertraege/NN-….md`. Den Code der Schaubilder kennst du nicht, und du brauchst ihn nicht.

## Was du schreibst

- `tests/schaubilder/NN.spec.js`: Browsertests, je Schaubild ein `test.describe`, je Verhalten aus dem Fachvertrag ein `test`. Testnamen sind deutsche Sätze, die das Verhalten nennen („13 + 5 läuft über die Nahtstelle: Überlauf, übrig bleibt 2“).
- `tests/einheit/rechnen.spec.js`: Für jede neue Rechenfunktion, die der Fachvertrag verlangt, einen Test gegen eine **unabhängige Referenz**: eingebaute JavaScript-Funktionen (`toString`, `parseInt`, `Int8Array`, Bitoperatoren) oder eine zweite, ganz anders gebaute Rechnung. Nie dieselbe Rechnung noch einmal.
- Die Aufbautests (`tests/aufbau/`) prüfen jedes Modul automatisch. Sie brauchen keine Ergänzung.

## Womit du arbeitest

- Framework: Playwright Test (`@playwright/test`). Aufruf aus `tests/`: `npx playwright test --project=schaubilder schaubilder/NN.spec.js`
- Jedes Schaubild ist unter `/schaubild/NAME.html` als eigene Seite erreichbar.
- Hilfen aus `tests/hilfen/schaubild.js`: `oeffne`, `zustand`, `druecke`, `stelle`, `tippe`, `klicke`, `ohneFehler`, `trainerLoesung`, `loeseAufgaben`. Jede Bedienhilfe wartet danach auf das nächste gezeichnete Bild.
- Beobachten nur über die Schnittstelle im Fachvertrag: den Zustandstext (`#zustand`), die Beschriftungen der Bedienelemente und die Namen der Klickziele. Keine Pixel, keine Koordinaten, keine internen Variablen.
- `test.afterEach(async ({ page }) => ohneFehler(page))` in jeder Datei.
- Vorbild: `tests/schaubilder/12.spec.js`.

## Regeln

- Jede Erwartung muss sich aus einem Satz im Fachvertrag ableiten lassen. Fehlt ein Satz, schreibst du keinen Test dafür, sondern notierst eine offene Frage.
- Konkrete Werte selbst nachrechnen und im Testnamen oder einem kurzen Kommentar begründen.
- Pro Schaubild mindestens: Anfangszustand, jedes Bedienelement, die Beispiele aus dem Fachvertrag, jede Grenze und jeder Fehlerfall.
- Für Trainer: `loeseAufgaben` für jede Stufe und ein Abgleich der Lösung mit einer unabhängigen Rechnung. Selbstkonsistenz allein (Lösung wird als richtig erkannt) findet keinen Rechenfehler.
- Am Ende liste auf: welche Sätze des Fachvertrags welche Tests abdecken, und welche offenen Fragen du hast.
- Du änderst nichts außerhalb von `tests/`.
