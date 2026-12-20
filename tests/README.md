# Testsuite

Alle Tests des Kurses an einem Ort: für die Rechenfunktionen, den Aufbau der Module, das Verhalten jedes Schaubilds und die gebaute Kursseite. Die Suite dokumentiert, was der Kurs heute kann, und ist die Grundlage für testgetriebenes Bauen neuer Module ([TDG.md](TDG.md)).

Sie läuft lokal im Terminal. Die CI führt nur die beiden schnellen Projekte ohne Browser aus.

## Starten

Einmal einrichten (aus dem Kursordner):

```sh
uv sync
cd tests
npm ci
npx playwright install chromium
```

Dann aus dem Ordner `tests/`:

| Befehl | was läuft | Dauer etwa |
|---|---|---|
| `npm test` | alles | 3 min |
| `npm run test:einheit` | Rechenfunktionen, ohne Browser | 1 s |
| `npm run test:aufbau` | Aufbau der Module, ohne Browser | 1 s |
| `npm run test:schaubilder` | jedes Schaubild im Browser | 2 min |
| `npm run test:kursseite` | Startseite, Voici, JupyterLab | 1 min |
| `npm run test:ui` | Oberfläche zum Auswählen, Zuschauen und Nachsehen | |
| `npm run bericht` | HTML-Bericht des letzten Laufs öffnen | |

Einzelne Dateien oder Tests: `npx playwright test schaubilder/12.spec.js` oder `npx playwright test -g "Zweierkomplement"`.

Die Tests der Kursseite brauchen die gebaute Seite. Ohne sie werden sie übersprungen:

```sh
cd ..
uv run --group lite --group pruefen python werkzeuge/lite_bauen.py
```

Ist Chromium schon an anderer Stelle installiert (etwa in einer Cloud-Sitzung), zeigt `CHROMIUM` auf die Programmdatei: `CHROMIUM=/pfad/zu/chrome npm test`.

## Ordner

| Ordner | Inhalt |
|---|---|
| `einheit/` | Einheitentests für `schaubilder/rechnen.js`, gegen eingebaute JavaScript-Rechnung als Referenz |
| `aufbau/` | Prüft jedes Modul gegen „Aufbau eines Moduls“ in AGENTS.md, dazu README und PLANUNG |
| `schaubilder/` | Browsertests, eine Datei je Modul (`00.spec.js`, `10.spec.js`, …) |
| `kursseite/` | Browsertests der gebauten Seite in `_site/` |
| `hilfen/` | `schaubild.js` (Bedienhilfen für die Tests), `server.py` (liefert Schaubilder und Kursseite aus), `fehlerprotokoll.js` (Fehler ohne Testcode, für die Umsetzungssitzung) |
| `fachvertraege/` | was jedes Modul können soll, in Worten, mit Schnittstelle. Eine Datei je Modul |
| `tdg/` | Prüf- und Umsetzungskontext, Rechteeinstellungen für die beiden Sitzungen. Ablauf in [TDG.md](TDG.md), mit herdr in [HERDR.md](HERDR.md) |
| `bericht/`, `ergebnisse/` | entstehen beim Lauf: HTML-Bericht, Bildschirmfotos und Spuren fehlgeschlagener Tests (nicht eingecheckt) |

## Wie ein Browsertest funktioniert

Ein Browsertest steuert einen echten Browser so, wie eine Person ihn bedienen würde: Seite öffnen, auf einen Knopf klicken, etwas eintippen. Dann prüft er, was auf der Seite steht. Das Werkzeug dafür ist [Playwright](https://playwright.dev/). Ein Beispiel aus `schaubilder/12.spec.js`:

```javascript
test("links schieben verdoppelt", async ({ page }) => {
  await druecke(page, "« links schieben (· 2)");
  await expect(zustand(page)).toHaveText(
    "Speicher 0001 1010 = 26. Verlauf: 13, 26. 13 · 2 = 26. …",
  );
});
```

Fünf Begriffe reichen für den Anfang:

- **Test und Gruppe.** `test("Name", async ({ page }) => { … })` ist ein Test. `page` ist ein frischer Browsertab, nur für diesen Test. `test.describe` fasst Tests zu einer Gruppe zusammen, `test.beforeEach` läuft vor jedem Test der Gruppe, hier: das Schaubild öffnen.
- **Locator.** Ein Locator beschreibt, *wie* man ein Element findet, nicht das Element selbst. Am besten so, wie ein Mensch es beschreiben würde: `page.getByRole("button", { name: "Prüfen" })` ist „der Knopf mit der Aufschrift Prüfen“. Das funktioniert, solange die Beschriftung stimmt, auch wenn sich das Aussehen ändert. Deshalb stehen die Beschriftungen in der Schnittstelle des Fachvertrags.
- **Automatisches Warten.** `await expect(locator).toHaveText(…)` prüft nicht nur einmal. Playwright wartet bis zu 8 Sekunden, bis der Text stimmt. Das ist nötig, weil Schaubilder animieren und zeichnen. Ein Test ist erst rot, wenn der Text in dieser Zeit nie stimmt.
- **`await`.** Jeder Schritt im Browser dauert etwas. `await` heißt: warte, bis dieser Schritt fertig ist, dann weiter. Ein vergessenes `await` ist der häufigste Fehler in Browsertests.
- **Zustand und Klickziele.** Eine Leinwand (`canvas`) ist für den Test nur ein Bild ohne Text. Deshalb schreibt jedes Schaubild seinen Zustand mit `beschreibe()` in ein unsichtbares Element `#zustand`. Bildschirmleser lesen es auch vor. Mit `klickziel()` meldet es, wo auf der Leinwand eine Lampe liegt. `klicke(page, "Bit 128")` klickt dann genau dorthin.

### Zuschauen und Nachsehen

| Befehl | wozu |
|---|---|
| `npm run test:ui` | **UI-Modus**: Tests auswählen und starten, jeden Schritt als Bild ansehen, mit Zeitleiste. Der beste Einstieg. |
| `npx playwright test schaubilder/00.spec.js --headed` | Der Browser ist sichtbar, man sieht die Klicks. |
| `npx playwright test -g "Überlauf" --debug` | Schritt für Schritt, mit Playwright Inspector. Locators lassen sich dort ausprobieren. |
| `npm run bericht` | HTML-Bericht: alle Tests, Dauer, bei Fehlern Bildschirmfoto und Spur. |
| `npx playwright show-trace ergebnisse/…/trace.zip` | **Trace Viewer**: Spur eines fehlgeschlagenen Tests mit DOM, Netz und Konsole zu jedem Schritt. |
| `npx playwright codegen http://127.0.0.1:8770/schaubild/10-bitlampen.html` | **Codegen**: Klicks aufzeichnen und als Testcode ausgeben (Server muss laufen: `uv run python hilfen/server.py 8770`). Gut, um Locators zu finden. Die Tests selbst schreiben wir trotzdem aus dem Fachvertrag. |

### Wackelige Tests

Ein Test, der mal grün und mal rot ist, heißt **flaky**. Meist liegt es an der Zeit: Der Test liest etwas, bevor die Seite fertig ist. Zwei Beispiele aus dem Aufbau dieser Suite:

- Nach dem Verstellen eines Reglers lagen die Lampen noch an der alten Stelle, weil p5 erst beim nächsten Bild neu zeichnet. Der Klick ging daneben. Lösung: Jede Bedienhilfe in `hilfen/schaubild.js` wartet mit `naechstesBild()` auf das nächste Bild.
- Nach „anhalten“ beschrieb der Zustand noch den vorletzten Zählschritt. Gleiche Ursache, gleiche Lösung.

Finden lässt sich so etwas mit `--repeat-each=5`, das jeden Test fünfmal laufen lässt. Browsertests werden einmal wiederholt (`retries: 1`). Ein Test, der erst im zweiten Anlauf grün wird, steht im Bericht als „flaky“ und sollte repariert werden.

### Was Tests finden und was nicht

Probe: In `rechnen.js` wurde beim Zweierkomplement das „+ 1“ weggelassen, ein typischer Fehler in der Prüfung. Elf Tests wurden rot, darunter alle zum Zweierkomplement, zur Subtraktion und zum Rechenwerk. Grün blieben aber die Trainer-Tests „gezeigte Lösungen werden als richtig erkannt“: Lösung und Prüfung rechnen mit derselben falschen Funktion und sind sich deshalb einig. Erst der Test, der die Lösung mit `Uint8Array` vergleicht, schlug an.

Daraus folgt eine Regel für alle Tests: **Jede Rechnung braucht eine unabhängige Referenz.** Dass ein Programm mit sich selbst übereinstimmt, beweist nichts.

## Neue Tests ergänzen

Für neue Module gilt der Ablauf in [TDG.md](TDG.md). Kurz:

1. Fachvertrag `fachvertraege/NN-titel.md` nach der [Vorlage](fachvertraege/VORLAGE.md)
2. `schaubilder/NN.spec.js` nach dem Vorbild `12.spec.js`, neue Rechenfunktionen in `einheit/rechnen.spec.js`
3. Die Aufbautests prüfen das neue Modul von selbst, sobald `NN Titel.md` im Kursordner liegt.
