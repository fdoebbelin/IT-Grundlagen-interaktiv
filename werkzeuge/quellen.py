"""Zeigt, welche Dokumente aus QUELLEN.md auf diesem Rechner bereitliegen.

Aufruf aus dem Kursordner:

    python3 werkzeuge/quellen.py

Gesucht wird in ``~/Nextcloud/IT-Grundlagen-Quellen`` oder in dem Ordner, den die
Umgebungsvariable ``KURS_QUELLEN`` nennt. Fehlende Dokumente sind kein Fehler:
Das Skript meldet sie und endet mit 0. Nur eine unlesbare Tabelle ergibt 1.
Braucht nur die Standardbibliothek. Dateinamen werden nicht ausgegeben, weil
sie eine persönliche Kennung enthalten können.
"""

import os
import re
import sys
from pathlib import Path

KURS = Path(__file__).resolve().parent.parent
STANDARD = "~/Nextcloud/IT-Grundlagen-Quellen"
SPALTEN = ["Kürzel", "Dokument", "Ausgabe", "Datei", "Wofür"]


def lies_tabelle(text):
    """Zeilen der Quellentabelle als Liste von Wörterbüchern."""
    zeilen = [[z.strip() for z in zeile.strip().strip("|").split("|")]
              for zeile in text.splitlines() if zeile.startswith("|")]
    if len(zeilen) < 3 or zeilen[0] != SPALTEN or any(len(z) != len(SPALTEN) for z in zeilen):
        raise ValueError(f"Tabelle mit den Spalten {', '.join(SPALTEN)} erwartet")
    quellen = [dict(zip(SPALTEN, z)) for z in zeilen[2:]]
    for q in quellen:
        muster = re.fullmatch(r"`([^`/]+)`", q["Datei"])
        if not muster:
            raise ValueError(f"{q['Kürzel']}: Datei muss ein Suchmuster in `…` sein")
        q["Datei"] = muster.group(1)
        q["Dokument"] = q["Dokument"].replace("\\*", "*")
    return quellen


def main():
    try:
        quellen = lies_tabelle((KURS / "QUELLEN.md").read_text(encoding="utf-8"))
    except (OSError, ValueError) as fehler:
        print(f"QUELLEN.md: {fehler}", file=sys.stderr)
        return 1
    ordner = Path(os.environ.get("KURS_QUELLEN") or STANDARD).expanduser()
    print(f"Ordner: {ordner}" + ("" if ordner.is_dir() else " (nicht vorhanden)"))
    fehlend = 0
    for q in quellen:
        da = ordner.is_dir() and any(p.is_file() and p.stat().st_size > 0 for p in ordner.glob(q["Datei"]))
        fehlend += not da
        print(f"  {'vorhanden' if da else 'FEHLT    '}  {q['Kürzel']}: {q['Dokument']}, {q['Ausgabe']}")
        if not da:
            print(f"             erwartet als {q['Datei']}, gebraucht für: {q['Wofür']}")
    print(f"{len(quellen) - fehlend} von {len(quellen)} Dokumenten vorhanden."
          + (" Einrichten: siehe QUELLEN.md." if fehlend else ""))
    return 0


if __name__ == "__main__":
    sys.exit(main())
