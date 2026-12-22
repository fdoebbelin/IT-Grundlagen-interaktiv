# Übergabe

Wer eine Sitzung beginnt, liest diese Datei nach [AGENTS.md](AGENTS.md) (am einfachsten mit `/pickup`), wer sie beendet, schreibt sie mit `/handoff` neu. Ältere Stände stehen in der Git-Geschichte.

| | |
|---|---|
| Stand | 22.12.2026 10:21 |
| Von Rechner | fedora |
| Branch | `main` @ de35f11 (Pull Request #14 zusammengeführt) |
| Uncommittet | nein |

## Ziel

Der Pilot (Module 00, 10, 12, 23, 24, 26, 43, 44, 51) ist fertig. Jetzt werten ihn die Lernenden über **GitHub Issues** aus, bevor Phase 2 beginnt. Der Weg dafür steht und ist einmal vollständig durchlaufen.

## Erledigt in dieser Session

- **Umgebung auf fedora neu eingerichtet:** `.venv/`, `tests/node_modules/` und Chromium fehlten trotz anderslautender Übergabe. Der Ordner `~/Nextcloud/IT-Grundlagen-Quellen/` ist jetzt synchronisiert, `quellen.py` meldet 6 von 6.
- **Pull Request #10:**
  - `MITMACHEN.md`: Motivation, Einführung in GitHub Issues, Leitfaden für die Pilotphase. In der README ganz oben verlinkt.
  - Formulare in `.github/ISSUE_TEMPLATE/`: `1-pilot-modul.yml`, `2-pilot-abschluss.yml`, `3-fehler.yml`, `4-vorschlag.yml`, dazu `config.yml` (leere Issues aus).
  - Labels auf GitHub angelegt: `pilot`, `rückmeldung`, `abschluss`, `fehler`, `vorschlag`.
  - Kursseite: Abschnitt „Mitmachen“ auf der Startseite. In der Kopfleiste jeder Modulseite „Fehler melden“ (Titel mit Modulnummer vorbelegt) und „Rückmeldung geben“. Beides in `werkzeuge/lite_bauen.py` und `werkzeuge/startseite.html`, Fachvertrag und Tests ergänzt.
  - `werkzeuge/rueckmeldungen.py`: Bericht aus allen Issues, ohne Benutzernamen. Er wird nach `auswertung/` geschrieben, das in `.gitignore` steht.
  - Aufbautest: Vorlagen und `MITMACHEN.md` nennen jedes fertige Modul.
- **Pull Request #12:** Der Browser ist in den Formularen jetzt eine Auswahlliste. Issues mit dem Label `invalid` zählen in der Auswertung nicht.
- **Probelauf:**
  - Probe-Issue #11 angelegt, ausgewertet, kommentiert, geschlossen und als `invalid` markiert.
  - Die Kursleitung hat über das echte Formular einen Vorschlag eingereicht (#13), die Auswertung hat ihn erkannt.
- **Pull Request #14 (schließt #13):** Das Byte auf der Startseite stellt Aufgaben mit Zufallszahlen von 1 bis 255 statt der festen Reihe 42, 100, …. Fachvertrag Kursseite und Tests sind angepasst.
- **Geprüft:** Einheiten- und Aufbautests (196), ganzes Projekt `kursseite` (18), Startseiten-Tests fünfmal wiederholt, CI an allen Pull Requests grün. Nicht gelaufen sind diesmal die ganze Suite und `pruefen.py` für alle Module, Schaubilder wurden nicht geändert.

## Nächster Schritt

1. **Pilotauswertung starten:** den Lernenden den Link auf `MITMACHEN.md` geben. Sammeln mit `uv run python werkzeuge/rueckmeldungen.py --ausgabe auswertung/bericht.md`, jedes Issue beantworten. Erledigtes per „Closes #N“ im Pull Request schließen.
2. **Entscheidungen zum Prüfungskatalog** (PLANUNG.md, offene Fragen 2 und 4): Modul 32 RAID, Modul 54 SQL oder ER-Modelle, Modul 52 Pseudocode/UML statt Struktogramm, Block G, fehlende AP1-Themen.
3. **Zweige aufräumen (nur nach Rückfrage):**
   - lokal und auf GitHub: `rueckmeldung`, `rueckmeldung-auswertung`, `byte-zufall`
   - nur auf GitHub: `modul-23`, `modul-24`, `modul-26`, `modul-43`, `modul-44`, `modul-51`, `quellen`, `quellen-pruefungskatalog`
4. Weiter offen aus der letzten Übergabe:
   - `44-borgen` per Tastatur bedienbar machen
   - Fachverträge 00, 10, 12 und Kursseite freigeben
   - TDG mit zwei Sitzungen probeweise durchspielen
   - Phase 2

## Entscheidungen

- **Rückmeldungen über GitHub Issues mit Formularen** (YAML-Vorlagen statt Markdown), damit die Antworten einheitlich und auswertbar sind. Ein Issue pro Modul.
- **Abschluss- und Probe-Issues:** Die Auswertung zählt auch geschlossene Issues, weil bearbeitete Rückmeldungen geschlossen werden. Probe-Issues und Unbrauchbares bekommen das Label `invalid`.
- **Datenschutz:** Der Bericht nennt nur Issue-Nummern und landet nicht im Repository. `MITMACHEN.md` weist darauf hin, dass Issues öffentlich sind.
- **Byte auf der Startseite:** Zufallszahl, nie die eingestellte und nie die vorige Zahl. Die Kursleitung hat das im Gespräch freigegeben.

## Sackgassen und Erkenntnisse

- **Formulare über `gh`:** Sie lassen sich mit `gh` nicht absenden. `gh issue create --body-file` mit „### Frage\n\nAntwort“ ahmt sie nach. Die GraphQL-Abfrage `issueTemplates` listet nur Markdown-Vorlagen, keine Formulare. `contactLinks` zeigt, ob `config.yml` gelesen wurde.
- **Hinweiszeilen von `gh`:** `gh pr create` und `gh pr view` schreiben Hinweise mit URLs. `$(… | grep http)` fängt sie mit ein. `| head -1` oder `--json` nehmen.
- **`$` in der Startseite:** `werkzeuge/startseite.html` ist ein `string.Template`. Im eingebetteten JavaScript kein `$` und keine `${…}` verwenden.
- **Links in der Kopfleiste:** Auf dem Handy brachen sie um. `white-space: nowrap` und ein schmalerer Abstand unter 480 px beheben das.
- **Vor weiteren Commits auf einen PR-Zweig** mit `gh pr view N --json state` prüfen, ob er schon zusammengeführt ist.
- **Ältere Erkenntnisse** (p5.js 2, Playwright, Testserver, Trainer-Referenzen) stehen in der vorigen Fassung dieser Datei: `git show 037d980:HANDOFF.md`.

## Relevante Dateien

- `MITMACHEN.md`: Leitfaden für Lernende
- `.github/ISSUE_TEMPLATE/`: Formulare. Ein neues Modul gehört in die Auswahllisten, der Aufbautest prüft das.
- `werkzeuge/rueckmeldungen.py`: Auswertung
- `werkzeuge/startseite.html`, `werkzeuge/lite_bauen.py`: Startseite, Kopfleiste der Modulseiten
- `tests/fachvertraege/kursseite.md`, `tests/kursseite/kursseite.spec.js`: Vertrag und Tests der Kursseite

## Nicht in Git

- **Auf fedora vorhanden:** `.venv/`, `tests/node_modules/`, Chromium für Playwright (`~/.cache/ms-playwright`), `_site/` und `auswertung/bericht.md`.
- **Auf einem anderen Rechner:** Befehle in AGENTS.md, Abschnitt „Befehle“.
- **Quellen:** in `~/Nextcloud/IT-Grundlagen-Quellen/`, auf fedora vollständig.
- **GitHub:** `gh` ist angemeldet.
