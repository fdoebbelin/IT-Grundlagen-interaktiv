---
name: pickup
description: Nimmt die Arbeit am Kurs zu Beginn einer Sitzung wieder auf. Holt den neuesten Stand von GitHub, liest HANDOFF.md, sieht sich Arbeitsordner, Zweige und Worktrees an, lässt die schnellen Tests laufen und schlägt den nächsten Schritt vor. Verwenden bei /pickup, „weitermachen“, „wo waren wir“, „Sitzung beginnen“, „Stand holen“, nach einem Rechnerwechsel oder wenn eine Sitzung ohne konkreten Auftrag beginnt.
---

# Pickup: Sitzung aufnehmen

Ziel: In wenigen Minuten weißt du und weiß die Kursleitung, wo die Arbeit steht, ob der Stand mit GitHub übereinstimmt und was als Nächstes dran ist. **Du fängst danach nicht ungefragt an zu arbeiten.** Du schlägst vor und wartest auf den Auftrag.

Die Kursleitung arbeitet abwechselnd in Cloud-Sitzungen und auf einem eigenen Linux-Rechner. Deshalb steht der Abgleich mit GitHub am Anfang.

## 1. Rolle feststellen

**Nennt der Aufruf eine Rolle** (`/pickup fachvertrag`, `tests`, `bau` oder `abnahme`, dahinter eventuell die Modulnummer), lade sofort den Skill `rolle-<rolle>` und folge nur ihm. Alles Weitere hier entfällt. Endet der Zweig auf `-bau`, gilt `rolle-bau` auch ohne Angabe.

Nach `tests/TDG.md` gibt es drei Arten von Sitzungen. Die Rolle bestimmt, was du lesen und ausführen darfst.

```bash
git branch --show-current
```

| Merkmal | Rolle | Was gilt |
|---|---|---|
| Zweig endet auf `-bau` (z. B. `modul-23-bau`, im Worktree) | **Umsetzung** | Unter `tests/` nur den Fachvertrag des Moduls und `tests/tdg/umsetzungskontext.md` lesen. **Keine Tests ausführen**, auch nicht die schnellen: Ihre Ausgabe verrät, was geprüft wird. Kein `git log -p`, kein `git show` oder `git diff` gegen andere Zweige, keine Pfade in den Kursordner außerhalb des Worktrees. |
| Auftrag oder Startbefehl nennt die Testsitzung (`pruefer`, `tests/tdg/pruefung.settings.json`) | **Test** | `tests/tdg/pruefkontext.md` und den Fachvertrag lesen. Keine Module (`[0-9]*.md`) und keine Schaubilder (`schaubilder/[0-9]*.js`) lesen. |
| sonst | **Hauptsitzung** | alles wie unten beschrieben |

Ist die Rolle unklar, etwa auf einem Zweig `modul-NN` ohne Hinweis im Auftrag, frag nach, bevor du weitermachst.

## 2. Stand mit GitHub abgleichen

```bash
git status --short --branch
```

```bash
git fetch --prune origin
```

Danach noch einmal `git status --short --branch` und auswerten:

- **sauber und nur hinter `origin`:** `git pull --ff-only`
- **eigene, nicht hochgeladene Commits oder geänderte Dateien:** nichts ziehen, nichts überschreiben, nichts verwerfen. Den Stand genau melden: welche Dateien, wie viele Commits voraus oder zurück.
- **Zweig ohne Upstream:** melden. Vielleicht wurde er auf einem anderen Rechner angelegt und nie hochgeladen.

Dann die offenen Baustellen:

```bash
git worktree list
```

```bash
git branch --list 'modul-*'
```

Offene Worktrees und Modulzweige gehören fast immer zu einem TDG-Durchgang, der noch läuft (`tests/HERDR.md`). Ist `gh` verfügbar und angemeldet, auch offene Pull Requests nennen. Fehlt es, diesen Punkt still überspringen. Über die REST-Schnittstelle geht es auch in Cloud-Sitzungen, in denen `gh pr list` abgewiesen wird:

```bash
gh api "repos/fdoebbelin/IT-Grundlagen-interaktiv/pulls?state=open" --jq '.[] | "#\(.number) \(.head.ref): \(.title)"'
```

## 3. Lesen

1. **`HANDOFF.md` ganz.** Dort stehen Stand, letzte Sitzung, Erkenntnisse und nächste Schritte.
2. Aus `PLANUNG.md` nur die Abschnitte, die zum ersten nächsten Schritt gehören, z. B. den Block des nächsten Moduls.
3. Gehört der nächste Schritt zu einem Modul, dessen Fachvertrag schon existiert (`tests/fachvertraege/NN-*.md`), auch den lesen, in der Umsetzungsrolle nur ihn.

`AGENTS.md` ist über `CLAUDE.md` schon geladen und muss nicht noch einmal gelesen werden.

Vergleiche HANDOFF.md mit dem, was Git zeigt. Widersprüche meldest du, statt sie still aufzulösen. Beispiele: Ein „nächster Schritt“ ist laut `git log` längst erledigt. Ein Zweig, von dem HANDOFF.md spricht, fehlt. Das Datum ist älter als die letzten Commits.

## 4. Umgebung ansehen

Nur nachsehen, nichts installieren:

- `.venv/` vorhanden? Sonst fehlt `uv sync`.
- `tests/node_modules/` vorhanden? Sonst fehlt `cd tests && npm ci && npx playwright install chromium`.
- `_site/` vorhanden? Sonst überspringt die Testsuite die Kursseite.
- Nur in der Hauptsitzung: `python3 werkzeuge/quellen.py` zeigt, welche Dokumente aus `QUELLEN.md` fehlen. In Cloud-Sitzungen fehlen sie immer, das ist kein Problem.

Fehlt etwas, nenne die Befehle aus `AGENTS.md`, Abschnitt „Befehle“. Ausführen nur auf Auftrag, denn die Installation dauert.

**Nur in der Hauptsitzung** und nur, wenn `tests/node_modules/` da ist, die schnellen Tests laufen lassen (etwa 1 Sekunde, ohne Browser):

```bash
cd tests && npm run test:einheit && npm run test:aufbau
```

Rot meldest du mit dem Namen der Tests, du reparierst nichts. Rot zu Sitzungsbeginn heißt meist: unfertige Arbeit oder ein Stand, der nicht zusammenpasst.

## 5. Bericht

Kurz, auf Deutsch, in dieser Reihenfolge:

1. **Rolle** dieser Sitzung
2. **Git:** Zweig, Abgleich mit `origin`, offene Änderungen, Worktrees und Modulzweige
3. **Stand** laut HANDOFF.md in zwei bis drei Sätzen, Widersprüche zu Git
4. **Umgebung und Tests:** was fehlt, Ergebnis der schnellen Tests
5. **Vorschlag für den nächsten Schritt:** meist der erste aus HANDOFF.md. Gibt es unfertige Arbeit (geänderte Dateien, ein laufender TDG-Durchgang), zuerst die.

Steht in HANDOFF.md eine Zeile „Nächste Rolle“, nenne den Startbefehl daraus. Rollen brauchen eine eigene Sitzung, sie beginnen nicht in dieser.

Schließe mit einer Frage, ob du so weitermachen sollst. Denk an die Arbeitsweise der Kursleitung: **ein Modul pro Auftrag**.
