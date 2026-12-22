# Übergabe

Wer eine Sitzung beginnt, liest diese Datei nach [AGENTS.md](AGENTS.md) (am einfachsten mit `/pickup`), wer sie beendet, schreibt sie mit `/handoff` neu. Ältere Stände stehen in der Git-Geschichte.

| | |
|---|---|
| Stand | 22.12.2026, 14:30 Uhr, Tests für Modul 11 geschrieben, Bauordner steht bereit |
| **Nächste Rolle** | **`bau`, Modul 11**, Ordner `~/Projekte/worktrees/it-grundlagen-11` (Zweig `modul-11-bau`). Start dort: `claude --settings tests/tdg/umsetzung.settings.json`, dann `/pickup bau 11` |
| Von Rechner | fedora |
| Branch | `main` ab eb92750 (Pull Request #27). Dazu `modul-11` (Tests, auf GitHub) und `modul-11-bau` (nur auf fedora) |
| Uncommittet | nein |
| Chat-Protokoll | keins zu dieser Sitzung (frühere Sitzung vom selben Tag: `2026-12-22 Pruefungskatalog und Modul 51.md`) |

## Ziel

Der Pilot (Module 00, 10, 12, 23, 24, 26, 43, 44, 51) ist fertig, die Lernenden werten ihn über **GitHub Issues** aus. Die Rückmeldungen werden gesammelt, beantwortet und eingearbeitet, bevor Phase 2 beginnt. Daneben läuft der TDG-Durchgang für das vorgezogene Modul 11 „Hexadezimal und Oktal“.

## Erledigt in dieser Session

- **Pull Request #18:** Die vier Formulare in `.github/ISSUE_TEMPLATE/` weisen neue Issues `fdoebbelin` zu. Bei #21 und #22 hat die Zuweisung funktioniert, die Push-Mitteilungen kamen auf dem iPhone der Kursleitung an.
- **Issue #15 (Abschlussrückmeldung mit Anhang) ausgewertet, beantwortet, geschlossen. Pull Request #19:**
  - Modul 10: Kondensator gilt für DRAM. Modul 12: Überlauf beim Linksschieben getrennt ohne und mit Vorzeichen. Modul 43: Übung 3 b) mit verschiedenen Masken. Modul 51: Laufzeitfehler im Text und im Spickzettel.
  - Fachverträge 12 und 51 angepasst. Der von 51 schloss Laufzeitfehler vorher aus.
  - README verspricht nicht mehr den ganzen AP1-Stoff. PLANUNG.md: Liste der fertigen Module berichtigt, neue offene Frage 5 mit den Wünschen aus #15.
  - `werkzeuge/rueckmeldungen.py`: Leere Auswahlfelder („None“) zählen nicht mehr als Antwort.
- **Issue #16, Pull Request #20:** Umschalter „Warme Farben“ auf Startseite und Modulseiten, mit Fachvertrag und drei Tests. Online geprüft: Der Knopf ist auf der veröffentlichten Startseite. Die Kursleitung hat den Umschalter ausprobiert, er arbeitet überall korrekt.
- **Issue #17** (Modul 00, positiv) beantwortet und geschlossen.
- **Issue #21, Pull Request #24:** Modul 43, Teil 4 erklärt genauer, welche Bits die Hostbits sind (Schaubild `43-bereich`, Tabelle zu /30).
- **Issues #22 und #23** (Oktal und Hexadezimal gewünscht) beantwortet. Modul 11 ist vorgezogen, AP1-Bezug auf ●● gesetzt.
- **Modul 11, Fachvertrag und Tests:** Fachvertrag freigegeben (Pull Request #25), danach vier Klärungen ergänzt (862ac3b, bisher nur in `modul-11` und `modul-11-bau`, nicht auf `main`). Tests auf dem Zweig `modul-11` (6fc058f). Sie sind rot, solange das Modul fehlt.
- **Pull Request #27:** Skills `rolle-fachvertrag`, `rolle-tests`, `rolle-bau`, `rolle-abnahme`, Start mit `/pickup <rolle> NN`. Regeln in AGENTS.md. Der Start über `/pickup` ist noch nicht erprobt, Ersatz ist `/rolle-bau 11`.
- **Geprüft:** Einheiten- und Aufbautests (196), Kursseite (21, nach der letzten Änderung am Symbol 14 davon erneut), `pruefen.py` und Schaubildtests für 10, 12, 43, 51. Nicht gelaufen: Schaubildtests für 00, 23, 24, 26, 44 (Schaubilder unverändert).

## Nächster Schritt

1. **Modul 11 bauen** (Rolle `bau`, siehe Tabelle oben), in einer neuen Sitzung im Bauordner. Vorher oder währenddessen liest die Kursleitung die Tests auf dem Zweig `modul-11`, diese Prüfung steht noch aus.
2. **Danach Abnahme:** im Kursordner `git switch modul-11`, neue Sitzung mit `claude`, dann `/pickup abnahme 11`. Der Pull Request schließt Issue #22.
3. **Issue #26** (Rückmeldung zu Modul 12) auswerten und beantworten, noch nicht gelesen.
4. **Entscheidungen der Kursleitung** (PLANUNG.md, offene Fragen 2, 4, 5): zuerst RAID (32), SQL (54) und Struktogramm (52), dann Block G, Lernstand, neue Themen, Lizenz, GitHub Discussions.
5. Weiter offen:
   - Klickziele auf der Leinwand per Tastatur bedienbar machen (betrifft nicht nur `44-borgen`)
   - Fachverträge 00, 10, 12 und Kursseite freigeben
   - Phase 2 nach Modul 11

## Entscheidungen

- **Rollen als Projekt-Skills**, Regel dazu in AGENTS.md, weil ein persönlicher Skill `/pickup` Vorrang vor dem im Projekt hat.
- **Fachvertrag und Tests in getrennten Commits:** Der Bauordner zweigt vom Fachvertrag ab und enthält die Tests nicht.
- **Zuweisung in den Formularen**, weil die GitHub-App bei Zuweisungen Push-Mitteilungen schickt (Alternative: E-Mail über *Watch*).
- **Farbfilter über der ganzen Seite** (`mix-blend-mode: multiply` in `werkzeuge/lite_bauen.py`, Farbwert `#ffedd1`). Er färbt auch die iframes der Schaubilder. Verworfen: eigene Farben in `gemeinsam.js` und `gemeinsam.css`, das hätte alle Schaubilder betroffen.
- **Laufzeitfehler in Modul 51 nur im Text**, nicht in Schaubild oder Trainer.
- **Rückmeldungen:** ein Issue pro Modul. Probe-Issues und Unbrauchbares bekommen das Label `invalid`, geschlossene Issues zählen in der Auswertung mit. Der Bericht bleibt lokal in `auswertung/`.

## Sackgassen und Erkenntnisse

- **Anhänge in Issues** liest `rueckmeldungen.py` nicht, sie müssen einzeln geladen werden. Der Anhang von #15 ist mit KI-Hilfe entstanden: Aussagen am Kurs prüfen, einige waren schon erledigt.
- **Zeichen wie ◐** sind je nach Schriftart winzig. Der Halbkreis ist deshalb per CSS gezeichnet (`.halbkreis`).
- **Kursseiten-Tests** lassen sich in zwei Gruppen nebeneinander ausführen, wenn der Testserver schon läuft und jede Gruppe ein eigenes `--output` hat. Mehr ist auf fedora (8 GB RAM) nicht ratsam.
- **`10-stellenwerttafel`, Test „an den Grenzen 0 und 9999“** brauchte unter Last einmal einen zweiten Anlauf, einzeln fünfmal fehlerfrei. Ursache ungeklärt, vermutlich Auslastung.
- **`$` in `werkzeuge/startseite.html`:** Die Datei ist ein `string.Template`, im JavaScript dort kein `$`.
- **Formulare** lassen sich mit `gh` nicht absenden, `gh issue create --body-file` mit „### Frage\n\nAntwort“ ahmt sie nach.
- **Ältere Erkenntnisse:** `git show 037d980:HANDOFF.md`.

## Relevante Dateien

- `tests/fachvertraege/11-hexadezimal-und-oktal.md`, `tests/TDG.md`, `tests/HERDR.md`, `.claude/skills/rolle-*/`: für Modul 11
- `PLANUNG.md`, Abschnitt 8: offene Fragen
- `werkzeuge/rueckmeldungen.py`: Auswertung der Issues
- `werkzeuge/lite_bauen.py`, `werkzeuge/startseite.html`: Kursseite, Umschalter
- `tests/fachvertraege/kursseite.md`, `tests/kursseite/kursseite.spec.js`: Vertrag und Tests der Kursseite

## Nicht in Git

- **Zweig `modul-11-bau` samt Worktree** liegt nur auf fedora, mit eigener `.venv/`. Auf einem anderen Rechner: `git fetch`, dann `git worktree add ../worktrees/it-grundlagen-11 -b modul-11-bau 862ac3b`, dort `git merge origin/main` und `uv sync`.
- **Auf fedora vorhanden:** `.venv/`, `tests/node_modules/`, Chromium für Playwright, `_site/` (aktueller Stand), `auswertung/bericht.md` (ohne #21 bis #23 und #26).
- **Auf einem anderen Rechner:** Befehle in AGENTS.md, Abschnitt „Befehle“.
- **Quellen:** `~/Nextcloud/IT-Grundlagen-Quellen/`, auf fedora vollständig (6 von 6).
- **GitHub:** `gh` muss angemeldet sein.
