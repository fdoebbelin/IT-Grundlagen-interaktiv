---
name: handoff
description: Beendet eine Sitzung sauber. Bringt HANDOFF.md auf den neuen Stand, gleicht README.md, PLANUNG.md und Fachverträge ab, prüft mit den schnellen Tests und bereitet Commit und Push vor (nur nach Rückfrage). Verwenden bei /handoff, „Übergabe“, „Sitzung beenden“, „Schluss für heute“, „Stand sichern“, „für den anderen Rechner sichern“ oder bevor eine Cloud-Sitzung endet.
---

# Handoff: Sitzung übergeben

Ziel: Die nächste Sitzung, auf diesem oder einem anderen Rechner, kann mit `/pickup` ohne Rückfragen weitermachen. Dazu muss der Stand in `HANDOFF.md` stehen und **auf GitHub liegen**. Eine Cloud-Sitzung verliert alles, was nicht hochgeladen ist, sobald ihr Container abgeräumt wird.

## 1. Rolle feststellen

Wie bei `/pickup`: Ein Zweig, der auf `-bau` endet, heißt Umsetzungssitzung. Ein Auftrag als `pruefer` oder ein Start mit `tests/tdg/pruefung.settings.json` heißt Testsitzung. Alles andere ist die Hauptsitzung.

**Test- und Umsetzungssitzung ändern HANDOFF.md nicht.** Die Testsitzung darf laut ihren Rechten keine `*.md` im Wurzelordner schreiben. Eine Änderung im Worktree gäbe beim Zusammenführen Konflikte. Diese beiden Sitzungen schreiben stattdessen eine kurze Übergabe in den Chat, die die Kursleitung in die Hauptsitzung mitnimmt:

- was entstanden ist (Dateien, Commits auf dem eigenen Zweig)
- was offen oder unfertig ist
- Fragen und Unklarheiten zum Fachvertrag. Sie sind besonders wichtig, denn der Fachvertrag ist die einzige gemeinsame Grundlage.

Gibt es nicht committete Änderungen, fragen, ob du sie auf dem eigenen Zweig committen sollst. Danach ist für diese Rollen hier Schluss.

## 2. Sammeln, was geschehen ist

Hauptsitzung:

```bash
git status --short --branch
```

Commits seit der letzten Übergabe:

```bash
git log --oneline "$(git log -1 --format=%H -- HANDOFF.md)"..HEAD
```

Dazu der Gesprächsverlauf: Aufträge, Entscheidungen der Kursleitung, Probleme und ihre Ursachen, was nicht fertig wurde, was nicht geprüft werden konnte.

## 3. HANDOFF.md neu schreiben

Den Aufbau der Datei beibehalten. **Ersetzen, nicht anhängen**, denn die Geschichte steht in Git.

- **`## Stand (Datum)`**: heutiges Datum, ausgeschrieben („20. Dezember 2026“). Der Gesamtstand des Kurses in wenigen Punkten: fertige Module und Zahl der Schaubilder, Zustand der Kursseite und der Testsuite, laufende TDG-Durchgänge (Zweig, Worktree, wie weit). Zahlen nachzählen, nicht schätzen.
- **`## Letzte Sitzung (Datum)`**: nur diese Sitzung. Sie ersetzt die vorige. Was erledigt wurde, mit Commits oder Pull Requests. Was ausprobiert und verworfen wurde, wenn das die nächste Sitzung vor einem Umweg bewahrt.
- **`Gelernt:`**: neue Erkenntnisse, die beim Weiterarbeiten helfen, jeweils mit Ursache. Ältere Punkte, die noch gelten, bleiben stehen. Was dauerhaft gilt, gehört als Regel in `AGENTS.md`. Was geplant ist, gehört in `PLANUNG.md`. Verschiebst du etwas, sag es im Bericht.
- **`## Nächste Schritte`**: nach Priorität. Erledigte streichen, neue ergänzen, Reihenfolge prüfen. Jeder Schritt so konkret, dass man ohne Rückfrage anfangen kann: welches Modul, welche Datei, welcher Befehl, welche Entscheidung die Kursleitung noch treffen muss.

Läuft ein TDG-Durchgang, kommt in die Tabelle oben die Zeile **„Nächste Rolle“**: Rolle, Modul, Ordner, Startbefehl und der Aufruf `/pickup <rolle> NN`. Was die Tests eines noch nicht gebauten Moduls prüfen, steht nie in HANDOFF.md.

Nicht in HANDOFF.md: Namen von Lernenden oder andere persönliche Angaben, Zugangsdaten, Modellnamen, ganze Befehlsausgaben.

## 4. Abgleichen

Nach `AGENTS.md`, Abschnitt „Dokumentation aktuell halten“:

- **README.md:** Modultabelle mit fünf Spalten und der Satz „Fertig sind bisher die Module …“
- **PLANUNG.md:** Status ✅ bei fertigen Modulen, offene Punkte, Entscheidungen der Kursleitung
- **Fachverträge:** Status in `tests/fachvertraege/`, etwa wenn die Kursleitung einen freigegeben hat
- **AGENTS.md:** neue dauerhafte Regeln

Kleine Lücken trägst du nach. Größere meldest du.

## 5. Prüfen

```bash
cd tests && npm run test:einheit && npm run test:aufbau
```

Der Aufbautest prüft auch, ob README.md und PLANUNG.md zu den Modulen passen. Wurden in der Sitzung Module oder Schaubilder geändert und ihre Browsertests seitdem nicht ausgeführt, auch diese laufen lassen (`npx playwright test schaubilder/NN.spec.js`) und an `werkzeuge/pruefen.py` erinnern. Ergebnisse ehrlich berichten, auch was nicht geprüft wurde.

## 6. Commit und Push vorbereiten

```bash
git status --short
```

Zeig, was sich geändert hat, und schlag eine Commit-Nachricht im Muster `Bereich: was` vor. Gehört die Übergabe zu einer größeren Änderung, kommt sie in deren Commit. Sonst passt `Übergabe: Stand vom <Datum>`.

Dann fragen, mit Zweig und Ziel ausgeschrieben, z. B.: „Soll ich HANDOFF.md und PLANUNG.md committen und auf den Zweig `modul-23` hochladen?“

- **Ohne ausdrückliche Zustimmung kein Commit und kein Push** (`AGENTS.md`, „Git-Arbeitsweise“).
- Auf `main` nur nach Absprache, sonst auf den Zweig der Arbeit: `git push -u origin <zweig>`.
- Nicht committete Arbeit, die bewusst liegen bleibt, gehört als erster nächster Schritt in HANDOFF.md.

## 7. Abschluss

Ein kurzer Bericht: was jetzt in HANDOFF.md steht, was hochgeladen ist und was nicht, was ungeprüft blieb. Der erste nächste Schritt, mit dem `/pickup` beim nächsten Mal einsteigt.
