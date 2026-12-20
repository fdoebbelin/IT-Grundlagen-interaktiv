# Übergabe: aktueller Stand und nächste Schritte

Diese Datei hält fest, wo die Arbeit zuletzt stehen geblieben ist. Wer eine neue Sitzung beginnt, liest sie nach [AGENTS.md](AGENTS.md). Wer eine Sitzung beendet, aktualisiert sie: Stand, erledigte Arbeiten (nur die letzte Sitzung), nächste Schritte. Ältere Sitzungen stehen in der Git-Geschichte.

## Stand (20. Dezember 2026)

- Das Gerüst steht (Phase 0 in [PLANUNG.md](PLANUNG.md)): `%schaubild`-Magie, gemeinsame Bausteine, getestete Rechenfunktionen, Prüfskript, CI, Bau der Kursseite.
- Fertig sind Modul 00 (So funktioniert dieser Kurs), 10 (Stellenwertsysteme) und 12 (Binär rechnen) mit zusammen 17 Schaubildern.
- Die Kursseite steht unter https://fdoebbelin.github.io/IT-Grundlagen-interaktiv/: Startseite mit den Modulen, jedes Modul in Voici (läuft beim Öffnen von selbst), dieselben Module zusätzlich in JupyterLab.
- Arbeitsweise mit der Kursleitung: **ein Modul pro Auftrag**.

## Letzte Sitzung (20. Dezember 2026)

- Modul 12 „Binär rechnen“: schriftliche Addition mit wanderndem Übertrag, Zahlenring für 4 Bit (Überlauf), Zweierkomplement am Ring, Subtraktion als Addition, Schieben mit Animation, Gesamtbild „Rechenwerk für 8 Bit“ mit Deutung ohne und mit Vorzeichen, Trainer mit fünf Stufen.
- `rechnen.js` hat neue Funktionen für feste Bitbreite (`begrenze`, `addiere`, `mitVorzeichen`, `invertiere`, `zweierkomplement`, `bereichMitVorzeichen`, `subtrahiere`, `schiebe`). Die Tests vergleichen sie mit `Int8Array`, `Uint8Array` und Bitoperatoren von JavaScript (12 Tests).
- Das Gesamtbild von Modul 12 weicht vom Plan ab („Rechenwerk auf Papier“): Die wandernden Überträge zeigt schon Teil 1. Das Gesamtbild zeigt dafür, dass dasselbe Bitmuster in einer Deutung stimmt und in der anderen überläuft. PLANUNG.md ist angepasst.

- Neue Startseite (`werkzeuge/startseite.html`): dunkler Kopf mit einem Byte, das von selbst zählt und nach dem ersten Klick Aufgaben stellt, Lernkarte aller acht Blöcke aus PLANUNG.md (fertige Module als Karten mit Vorschaubild, geplante gestrichelt), „3 von 42 Modulen fertig“. Die Vorschaubilder fotografiert Chromium beim Bau, der Pages-Workflow installiert ihn dafür.
- Weitere Vorschläge für die Startseite, noch nicht umgesetzt: drei Einstiegsfragen mit Links zu den Modulen, Fortschritt im Browser merken (besuchte Module, Trainer-Ergebnisse).

Gelernt:

- p5.js startet nur beim ersten Laden einer Seite. Für mehrere Schaubilder nacheinander je eine frische Playwright-Seite öffnen, nicht `set_content` wiederverwenden.

- Codeblöcke mit ```` ```text ```` in Lösungen meiden (Jupytext könnte Zellen daraus machen). Schriftliche Rechnungen stehen als `<pre>` im `<details>`-Block und werden in Voici richtig ausgerichtet.
- `python schaubild.py NAME` gibt das Innere des iframes aus, nicht eine Seite mit iframe. Für Vorschaubilder die Datei direkt laden.
- Versionen und Proxy-Einstellungen für Tests: siehe AGENTS.md. In Cloud-Sitzungen `CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome` setzen.

## Nächste Schritte

Nach Priorität:

1. **Pilot fortsetzen** (PLANUNG.md, Phase 1), je ein Modul: 23 Von-Neumann-Architektur, 24 Die CPU bei der Arbeit (Flags für Übertrag und Überlauf aufgreifen, Modul 12 verweist darauf), 26 CPU/GPU/NPU, 43 + 44 IPv4 und Subnetze (Subnetz-Rechnungen gegen Pythons `ipaddress` testen), 51 Compiler und Interpreter.
2. **Kursseite mit Lernenden ausprobieren**: Ladezeit auf Schulrechnern und Handys, Tempo, Textmenge.
3. **Entscheidungen der Kursleitung** (PLANUNG.md, offene Fragen): kaufmännische Themen, Fachrichtung, Name des Mini-Rechners.
4. Optional: die Kursseite in der CI im Browser testen. Bisher prüft die CI nur, dass der Bau gelingt.
