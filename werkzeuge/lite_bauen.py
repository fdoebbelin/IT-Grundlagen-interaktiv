"""Baut den Kurs als JupyterLite-Seite, die komplett im Browser läuft.

Aufruf aus dem Kursordner:

    uv run --group lite python werkzeuge/lite_bauen.py

Die Markdown-Module werden mit Jupytext in .ipynb-Notebooks umgewandelt. Die
Codezellen (``%load_ext schaubild`` und ``%schaubild …``) werden dabei
eingeklappt, die Lernenden sehen nur Text und Schaubilder. Die Notebooks
kommen zusammen mit ``schaubild.py`` und dem Ordner ``schaubilder/`` in einen
Inhaltsordner, aus dem ``jupyter lite build`` eine statische Seite in
``_site/`` baut. Als Kernel dient Pyodide (Python im Browser), der
``%schaubild`` genauso ausführt wie der normale Python-Kernel.
"""

import shutil
import subprocess
import sys
from pathlib import Path

import jupytext

KURS = Path(__file__).resolve().parent.parent
INHALT = KURS / "_lite_inhalt"
ZIEL = KURS / "_site"

# Name des Pyodide-Kernels in JupyterLite. Damit öffnet sich jedes Modul
# ohne Rückfrage nach dem Kernel.
KERNEL = {"name": "python", "display_name": "Python (Pyodide)", "language": "python"}


def module():
    return sorted(KURS.glob("[0-9][0-9] *.md"))


def einklappen(notebook):
    """Klappt alle Codezellen ein: Die Lernenden sehen nur deren Ausgabe."""
    for zelle in notebook.cells:
        if zelle.cell_type == "code":
            zelle.metadata.setdefault("jupyter", {})["source_hidden"] = True
            zelle.metadata["tags"] = sorted(set(zelle.metadata.get("tags", [])) | {"hide-input"})


def inhalt_vorbereiten():
    shutil.rmtree(INHALT, ignore_errors=True)
    INHALT.mkdir()
    for pfad in module():
        notebook = jupytext.read(pfad)
        notebook.metadata.pop("jupytext", None)
        notebook.metadata["kernelspec"] = KERNEL
        einklappen(notebook)
        jupytext.write(notebook, INHALT / f"{pfad.stem}.ipynb")
        print("umgewandelt:", pfad.name)
    shutil.copy(KURS / "schaubild.py", INHALT / "schaubild.py")
    shutil.copytree(KURS / "schaubilder", INHALT / "schaubilder")


def bauen():
    shutil.rmtree(ZIEL, ignore_errors=True)
    subprocess.run(
        [
            sys.executable, "-m", "jupyter", "lite", "build",
            "--contents", str(INHALT),
            "--output-dir", str(ZIEL),
            "--lite-dir", str(KURS / "lite"),
        ],
        cwd=KURS,
        check=True,
    )
    # GitHub Pages soll Ordner mit Unterstrich nicht ausfiltern.
    (ZIEL / ".nojekyll").touch()


if __name__ == "__main__":
    inhalt_vorbereiten()
    bauen()
    print("fertig:", ZIEL)
