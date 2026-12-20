# Übergabe: aktueller Stand und nächste Schritte

Diese Datei hält fest, wo die Arbeit zuletzt stehen geblieben ist. Wer eine neue Sitzung beginnt, liest sie nach [AGENTS.md](AGENTS.md). Wer eine Sitzung beendet, aktualisiert sie: Stand, erledigte Arbeiten (nur die letzte Sitzung), nächste Schritte. Ältere Sitzungen stehen in der Git-Geschichte.

## Stand (20. Dezember 2026)

- Das Gerüst steht (Phase 0 in [PLANUNG.md](PLANUNG.md)): `%schaubild`-Magie, gemeinsame Bausteine, getestete Rechenfunktionen, Prüfskript, CI, JupyterLite-Bau.
- Fertig sind Modul 00 (So funktioniert dieser Kurs) und Modul 10 (Stellenwertsysteme) mit zusammen zehn Schaubildern.
- Lokal sind alle Prüfungen grün: `node --test werkzeuge/rechnen.test.js` (7 Tests) und `pruefen.py` (2 Module, 10 Schaubilder, 0 Fehler).
- Das Repository ist privat. GitHub Pages ist noch nicht eingeschaltet, der JupyterLite-Workflow baut deshalb nur und veröffentlicht nicht.

## Letzte Sitzung (20. Dezember 2026)

Erster Stand, direkt auf `main` gepusht (das Repository war leer):

- Konzept und Themenplan (42 Module in 8 Blöcken) aus BIBB-Umsetzungshilfe, Rahmenlehrplan und Lehrbuch-Inhaltsverzeichnissen erarbeitet, jetzt in PLANUNG.md.
- Technik aus *p5-Kreativ-Programmieren* übernommen und umgebaut: Schaubilder liegen in `schaubilder/*.js`, die Lektion enthält nur `%schaubild name`.
- `gemeinsam.js`: Farbsprache, Bedienelemente als HTML (tastaturbedienbar), `Bitreihe`, `Ablauf` (Schrittsteuerung mit `vorher`/`fortschritt()`), `Trainer` (Aufgaben, Prüfung, Rechenweg, Stufen).
- `pruefen.py` bedient jedes Schaubild: Klicks, Tasten, jeder Knopf, jede Auswahl, gültige und unsinnige Eingaben. Ein Fehler in einer Zelle hält die übrigen nicht mehr auf.

Gelernt:

- In JupyterLite liest der Pyodide-Kern `schaubild.py` und `schaubilder/` aus dem Inhaltsordner, `%schaubild` läuft ohne Anpassung.
- Vorab ausgeführte Notebooks zeigen in JupyterLite keine Schaubilder (iframes in fremden Ausgaben werden entfernt). „Run All Cells“ bleibt nötig.
- In Cloud-Sitzungen passt das vorinstallierte Chromium nicht zur Playwright-Version von `uv`: `CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome` setzen. Für JupyterLite-Tests im Browser muss Chromium den Proxy der Umgebung benutzen (`proxy: { server: $HTTPS_PROXY, bypass: "127.0.0.1" }`), sonst startet der Pyodide-Kern nicht (er lädt Pakete von pypi.org).
- Die hochgestellte ⁰ sieht in der Schrift des Testbrowsers wie ein kleines o aus. Auf üblichen Systemschriften (Segoe UI, San Francisco) ist sie korrekt. Beobachten.

## Nächste Schritte

Nach Priorität:

1. **CI auf GitHub ansehen.** Der erste Lauf von „Module prüfen“ und „JupyterLite auf GitHub Pages“ (nur Bau) muss grün sein.
2. **Modul 10 mit Lernenden ausprobieren** und Rückmeldungen zu Tempo, Textmenge und Schaubildern einarbeiten, bevor weitere Module entstehen.
3. **Pilot fortsetzen** (PLANUNG.md, Phase 1): 12 Binär rechnen, 23 Von-Neumann-Architektur, 24 Die CPU bei der Arbeit, 26 CPU/GPU/NPU, 43 + 44 IPv4 und Subnetze, 51 Compiler und Interpreter. Für 43/44 die Subnetz-Rechnungen in `rechnen.js` gegen Pythons `ipaddress` testen.
4. **Entscheidungen der Kursleitung** (PLANUNG.md, offene Fragen): GitHub Pages bzw. öffentliches Repository, statische Seite zusätzlich, kaufmännische Themen.
