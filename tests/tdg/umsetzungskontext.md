# Umsetzungskontext für die Umsetzungssitzung

> Geht nur an die Sitzung, die das Modul baut. Die Tests sieht diese Sitzung nicht.

Du baust Modul NN des Kurses „IT-Grundlagen zum Anfassen“. Grundlage ist der Fachvertrag `tests/fachvertraege/NN-….md`. Zu diesem Modul gibt es Tests, die du nicht kennst und nicht lesen darfst. Sie prüfen das Verhalten aus dem Fachvertrag über die dort festgelegte **Schnittstelle**.

## Was du baust

- `NN Titel.md`: das Modul nach „Aufbau eines Moduls“ in `AGENTS.md`
- `schaubilder/NN-name.js` je Schaubild aus dem Fachvertrag
- neue Rechenfunktionen in `schaubilder/rechnen.js`
- Einträge in `README.md` (Zeile in der Modultabelle und den Satz „Fertig sind bisher die Module …“) und `PLANUNG.md` (Status ✅)
- das Modul als „NN Titel“ in den Auswahllisten der Issue-Vorlagen (`.github/ISSUE_TEMPLATE/`) und in der Reihenfolge der Module in `MITMACHEN.md`

## Was du lesen sollst

- `AGENTS.md`: Aufbau, Schreibstil, Schaubilder schreiben
- `schaubilder/gemeinsam.js`: Bedienelemente, `Bitreihe`, `Ablauf`, `Trainer`, `beschreibe`, `klickziel`
- `schaubilder/rechnen.js`
- ein fertiges Modul als Vorbild, z. B. `12 Binär rechnen.md` mit `schaubilder/12-*.js`

## Die Schnittstelle einhalten

- Beschriftungen von Knöpfen, Reglern, Auswahllisten und Feldern genau wie im Fachvertrag, Zeichen für Zeichen.
- Am Ende von `draw()` jedes Schaubilds: `beschreibe(...)` mit dem Zustandstext aus dem Fachvertrag und `klickziel(...)` für jede anklickbare Stelle. Eine `Bitreihe` meldet ihre Lampen selbst („Bit 1“ … „Bit 128“, mit `name` anders benannt).
- Werte der Auswahllisten wie im Fachvertrag.

## Was du nicht tust

- Nichts in `tests/` lesen oder ändern außer dem Fachvertrag.
- Keine Tests schreiben.
- Am Ende führst du nur `uv run --group pruefen python werkzeuge/pruefen.py "NN Titel.md"` aus und meldest das Ergebnis. Die Tests startet die Kursleitung.
