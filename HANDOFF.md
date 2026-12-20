# Übergabe: aktueller Stand und nächste Schritte

Diese Datei hält fest, wo die Arbeit zuletzt stehen geblieben ist. Wer eine neue Sitzung beginnt, liest sie nach [AGENTS.md](AGENTS.md). Wer eine Sitzung beendet, aktualisiert sie: Stand, erledigte Arbeiten (nur die letzte Sitzung), nächste Schritte. Ältere Sitzungen stehen in der Git-Geschichte.

## Stand (20. Dezember 2026)

- Das Gerüst steht (Phase 0 in [PLANUNG.md](PLANUNG.md)): `%schaubild`-Magie, gemeinsame Bausteine, getestete Rechenfunktionen, Prüfskript, CI, Bau der Kursseite.
- Fertig sind Modul 00 (So funktioniert dieser Kurs) und Modul 10 (Stellenwertsysteme) mit zusammen zehn Schaubildern.
- Das Repository ist öffentlich. Die Kursseite steht unter https://fdoebbelin.github.io/IT-Grundlagen-interaktiv/: eine Startseite mit den Modulen, jedes Modul in Voici (läuft beim Öffnen von selbst, ohne Code und Jupyter-Oberfläche), dieselben Module zusätzlich in JupyterLab.

## Letzte Sitzung (20. Dezember 2026)

- Kursseite von JupyterLite auf **Voici** umgestellt, damit die Lernenden nicht mehr „Run All Cells“ wählen müssen. `werkzeuge/lite_bauen.py` baut mit `voici build --apps lab --apps voici`, ergänzt in den Voici-Seiten eine Leiste „← Alle Module“ und schreibt eine eigene Startseite aus der Modultabelle der README.
- Modul 00, Teil 1, README, AGENTS.md und PLANUNG.md beschreiben beide Wege (Kursseite und JupyterLab). Die offene Frage „statische Seite“ ist damit entschieden.
- Im Browser getestet: Modul 00 zeigt 3 von 3, Modul 10 7 von 7 Schaubildern nach etwa 10 s, keine Codezellen sichtbar, Rücklink und JupyterLab funktionieren.

Gelernt:

- Versionen: `voici-core` 0.10 braucht `jupyterlite-core` 0.7. `jupyterlite-pyodide-kernel` 0.7.1 und 0.7.2 brechen unter Voici ab, 0.7.0 läuft. `voici` (ohne `-core`) zieht xeus nach und wird nicht gebraucht.
- JupyterLab liest beim Start den Block `jupyter-config-data` aus der `index.html` darüber. Die eigene Startseite übernimmt ihn deshalb aus der erzeugten.
- In Cloud-Sitzungen passt das vorinstallierte Chromium nicht zur Playwright-Version von `uv`: `CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome` setzen. Für Tests der Kursseite im Browser muss Chromium den Proxy der Umgebung benutzen (`proxy: { server: $HTTPS_PROXY, bypass: "127.0.0.1" }`), sonst startet der Pyodide-Kern nicht.
- Die hochgestellte ⁰ sieht in der Schrift des Testbrowsers wie ein kleines o aus. Auf üblichen Systemschriften ist sie korrekt. Beobachten.

## Nächste Schritte

Nach Priorität:

1. **Kursseite und Modul 10 mit Lernenden ausprobieren**: Ladezeit auf Schulrechnern und Handys, Tempo, Textmenge, Schaubilder.
2. **Pilot fortsetzen** (PLANUNG.md, Phase 1): 12 Binär rechnen, 23 Von-Neumann-Architektur, 24 Die CPU bei der Arbeit, 26 CPU/GPU/NPU, 43 + 44 IPv4 und Subnetze, 51 Compiler und Interpreter. Für 43/44 die Subnetz-Rechnungen in `rechnen.js` gegen Pythons `ipaddress` testen.
3. **Entscheidungen der Kursleitung** (PLANUNG.md, offene Fragen): kaufmännische Themen, Fachrichtung, Name des Mini-Rechners.
4. Optional: die Kursseite in der CI im Browser testen (Voici-Modul lädt alle Schaubilder). Bisher prüft die CI nur, dass der Bau gelingt.
