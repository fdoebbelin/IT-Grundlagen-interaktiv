"""Wählt die Module aus, die nach einer Änderung geprüft werden müssen.

Aufruf aus dem Kursordner:

    python werkzeuge/auswahl.py [REF]

Verglichen wird der aktuelle Stand mit dem gemeinsamen Vorgänger von REF
(``git diff REF...HEAD``). Ausgegeben wird ein Modul pro Zeile, die
Begründung landet auf stderr und, in GitHub Actions, in der Zusammenfassung.

- Zentrale Dateien geändert (``schaubild.py``, gemeinsame Bausteine in
  ``schaubilder/``, Prüfskript, Abhängigkeiten, Workflow) → alle Module.
- Modul geändert oder neu → dieses Modul.
- Schaubild ``schaubilder/NAME.js`` geändert → alle Module mit ``%schaubild NAME``.
- Datei in ``medien/`` geändert → alle Module, die sie laden.
- Sonst (etwa nur README, PLANUNG, AGENTS.md) → keine.

Ohne REF, oder wenn REF unbekannt ist, werden alle Module ausgewählt.
Braucht nur die Standardbibliothek und git.
"""

import os
import re
import subprocess
import sys
from pathlib import Path

KURS = Path(__file__).resolve().parent.parent
MUSTER = "[0-9][0-9] *.md"

# Änderungen an diesen Dateien können jedes Modul betreffen.
ZENTRAL = {
    "schaubild.py",
    "schaubilder/gemeinsam.js",
    "schaubilder/gemeinsam.css",
    "schaubilder/rechnen.js",
    "werkzeuge/pruefen.py",
    "werkzeuge/auswahl.py",
    "pyproject.toml",
    "uv.lock",
    ".github/workflows/pruefen.yml",
}


def alle():
    return sorted(KURS.glob(MUSTER))


def geaenderte_dateien(ref):
    """Geänderte Pfade seit dem gemeinsamen Vorgänger von ref, None bei Fehler."""
    if not ref or set(ref) == {"0"}:
        return None
    ergebnis = subprocess.run(
        ["git", "diff", "--name-only", "--no-renames", f"{ref}...HEAD"],
        cwd=KURS, capture_output=True, text=True,
    )
    if ergebnis.returncode != 0:
        print(ergebnis.stderr.strip(), file=sys.stderr)
        return None
    return [z for z in ergebnis.stdout.splitlines() if z]


def nutzer_von_schaubild(name):
    zeile = re.compile(rf"^%schaubild\s+{re.escape(name)}(\s|$)", re.M)
    return [m for m in alle() if zeile.search(m.read_text(encoding="utf-8"))]


def auswaehlen(ref):
    """Gibt (Module, Begründung) zurück."""
    dateien = geaenderte_dateien(ref)
    if dateien is None:
        return alle(), f"kein Vergleich mit „{ref or '–'}“ möglich, deshalb alle Module"

    zentral = sorted(ZENTRAL.intersection(dateien))
    if zentral:
        return alle(), "zentrale Dateien geändert (" + ", ".join(zentral) + "), deshalb alle Module"

    auswahl = set()
    gruende = []
    for pfad in dateien:
        datei = KURS / pfad
        if "/" not in pfad and datei.match(MUSTER) and datei.exists():
            auswahl.add(datei)
            gruende.append(f"{pfad} geändert")
        elif pfad.startswith("schaubilder/") and pfad.endswith(".js"):
            nutzer = nutzer_von_schaubild(Path(pfad).stem)
            auswahl.update(nutzer)
            if nutzer:
                gruende.append(f"{pfad} geändert, gezeigt in " + ", ".join(m.name for m in nutzer))
        elif pfad.startswith("medien/"):
            nutzer = [m for m in alle() if pfad in m.read_text(encoding="utf-8")]
            auswahl.update(nutzer)
            if nutzer:
                gruende.append(f"{pfad} geändert, geladen von " + ", ".join(m.name for m in nutzer))

    if not auswahl:
        return [], "kein Modul, kein Schaubild, kein Medium und keine zentrale Datei geändert, nichts zu prüfen"
    return sorted(auswahl), "; ".join(gruende)


def main():
    ref = sys.argv[1] if len(sys.argv) > 1 else ""
    module, grund = auswaehlen(ref)
    print(f"Auswahl: {grund}", file=sys.stderr)
    for m in module:
        print(m.name)

    zusammenfassung = os.environ.get("GITHUB_STEP_SUMMARY")
    if zusammenfassung:
        with open(zusammenfassung, "a", encoding="utf-8") as z:
            z.write(f"**Auswahl:** {grund} ({len(module)} Module)\n\n")


if __name__ == "__main__":
    main()
