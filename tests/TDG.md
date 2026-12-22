# Module testgetrieben bauen (TDG)

Ab der Zeit nach der Pilotphase entstehen neue Module mit **Test-Driven Generation (TDG)**. Die Idee stammt von Spehr. Die Auswertung für unseren Unterricht steht im internen Repo `fiae-fachteil-2027-intern` (`analyse/tdg-own-your-code.md`). Hier steht, wie wir sie für diesen Kurs mit Claude Code anwenden, in eigenen Worten.

Wie man die beiden Sitzungen mit herdr nebeneinander in einem Terminal betreibt, Schritt für Schritt mit allen Befehlen: [HERDR.md](HERDR.md).

Jede Sitzung hat eine Rolle und startet mit `/pickup <rolle> NN`: `fachvertrag`, `tests`, `bau`, `abnahme`. Die Skills dazu liegen unter `.claude/skills/rolle-…`. Die Aufträge zum Eintippen weiter unten braucht dann niemand mehr.

## Der Gedanke

Wenn dieselbe KI-Sitzung Tests und Code schreibt, prüfen die Tests leicht das, was der Code tut, und nicht das, was er tun soll. Deshalb trennen wir drei Dinge:

| Baustein | Inhalt | bekommt |
|---|---|---|
| **Fachvertrag** | beobachtbares Verhalten in Worten, mit Beispielen, Grenzen und Schnittstelle | Mensch schreibt oder gibt frei, beide Sitzungen lesen |
| **Prüfkontext** | Testebenen, Framework, Hilfen, Regeln für Tests | nur die Testsitzung ([tdg/pruefkontext.md](tdg/pruefkontext.md)) |
| **Umsetzungskontext** | Dateien, Projektregeln, Vorbilder, Sperren | nur die Umsetzungssitzung ([tdg/umsetzungskontext.md](tdg/umsetzungskontext.md)) |

Die Tests selbst (Dateien, Namen, Erwartungen) sieht die Umsetzungssitzung nie. Sie kennt nur die **Schnittstelle** aus dem Fachvertrag: Beschriftungen, Zustandstexte und Namen der Klickziele. Die Schnittstelle wird zuerst festgelegt, damit Tests überhaupt etwas ansprechen können, bevor es Code gibt.

## Ablauf für ein neues Modul

1. **Fachvertrag schreiben.** Kopie von [fachvertraege/VORLAGE.md](fachvertraege/VORLAGE.md) nach `fachvertraege/NN-titel.md`. Claude darf einen Entwurf machen, die Kursleitung prüft ihn mit der Kontrollfrage: Gäbe es ein Schaubild, das alles erfüllt und trotzdem falsch wäre? Erst nach der Freigabe geht es weiter. Commit: `Fachvertrag: Modul NN`.
2. **Testsitzung.** Neue Claude-Code-Sitzung im Kursordner, am besten mit eingeschränkten Rechten:
   ```sh
   claude --settings tests/tdg/pruefung.settings.json
   ```
   Auftrag: „Lies `tests/tdg/pruefkontext.md` und `tests/fachvertraege/NN-titel.md`. Schreibe die Tests für Modul NN.“ Die Tests sind danach rot, denn es gibt das Modul noch nicht.
3. **Tests prüfen.** Die Kursleitung liest die Tests, bis jede Erwartung erklärbar ist und auf einen Satz im Fachvertrag zurückgeht. Fehlende oder falsche Fälle werden in der Testsitzung nachgebessert. Commit: `Tests: Modul NN`.
4. **Umsetzungssitzung.** Neue Sitzung, ohne Zugriff auf die Tests:
   ```sh
   claude --settings tests/tdg/umsetzung.settings.json
   ```
   Auftrag: „Lies `tests/tdg/umsetzungskontext.md` und `tests/fachvertraege/NN-titel.md`. Baue Modul NN.“
5. **Diff sichten.** Vor dem Testlauf schaut die Kursleitung, was sich geändert hat: Zuerst die Reichweite (welche Dateien?), dann die Stellen mit Rechnung und Schnittstelle.
6. **Tests laufen lassen.**
   ```sh
   cd tests && npm test
   ```
   Grün und Diff verstanden: committen. Rot: weiter mit Schritt 7.
7. **Rot ist ein Diagnosefall.** Die Ursache wird in dieser Reihenfolge gesucht:
   1. Umgebung oder Testdaten (Server läuft nicht, Netz, Zeitverhalten wie in [README.md](README.md#wackelige-tests))
   2. das Schaubild
   3. der Test oder der Fachvertrag

   Liegt es am Schaubild, bekommt die Umsetzungssitzung nur das **Fehlerprotokoll**: erwartetes und beobachtetes Verhalten, nicht den Test. Liegt es am Test oder am Fachvertrag, wird das in der Testsitzung oder von der Kursleitung geändert.

   **Nie Test und Code im selben Schritt ändern.** Sonst weiß niemand mehr, wer recht hatte.

## Wann zwei Sitzungen, wann eine

| Änderung | Vorgehen |
|---|---|
| neues Modul, neues Schaubild, neue Rechenfunktion | zwei Sitzungen wie oben |
| Tippfehler, Layout, Text ohne neues Verhalten | eine Sitzung, danach `npm test` |
| Fehler in einem bestehenden Schaubild | Fachvertrag prüfen, Test ergänzen, der rot wird, dann reparieren (zwei Schritte, zwei Commits) |

## Grenzen

- Ein genauer, aber **falscher** Fachvertrag wird genau getestet und genau falsch gebaut. Dagegen hilft nur, ihn mit Beispielen aus Lehrbuch und Prüfung abzugleichen oder eine zweite Person lesen zu lassen.
- Zwei Sitzungen desselben Modells machen seltener denselben Fehler, aber sie sind nicht unabhängig. Wer mehr Abstand will, nimmt für eine Sitzung ein anderes Modell.
- Die Rechteeinstellungen in `tdg/*.settings.json` sind ein **Entwurf, noch nicht erprobt**. Die Shell kann eine Lesesperre umgehen (`cat`, `git show`), deshalb muss jede Shell-Anfrage bestätigt werden. Sicherer ist es, die Umsetzung in einem eigenen Git-Worktree auf einem Zweig ohne die neuen Tests laufen zu lassen.
- Was ein Schaubild didaktisch taugt, prüft kein Test. Das bleibt Ausprobieren und Lesen.

## Für die bestehenden Module

Die Module 00, 10 und 12 und die Kursseite entstanden vor dieser Arbeitsweise. Ihre Fachverträge sind nachträglich aus dem Bestand beschrieben und als Entwurf markiert. Die Tests halten das heutige Verhalten fest, sodass jede spätere Änderung auffällt. Wer einen Fachvertrag freigibt, trägt sich oben in „geprüft von“ ein.
