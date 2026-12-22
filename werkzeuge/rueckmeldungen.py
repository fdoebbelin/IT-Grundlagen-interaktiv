"""Wertet die Rückmeldungen aus GitHub Issues aus.

Aufruf aus dem Kursordner:

    uv run python werkzeuge/rueckmeldungen.py                     # Bericht nach stdout
    uv run python werkzeuge/rueckmeldungen.py --ausgabe auswertung/bericht.md
    uv run python werkzeuge/rueckmeldungen.py --datei issues.json  # ohne Netz

Holt alle Issues (offen und geschlossen) mit ``gh`` und liest die Formulare
aus ``.github/ISSUE_TEMPLATE/``. Daraus entsteht ein Markdown-Bericht:

- Pilot: Übersicht je Modul mit Mittelwerten der Skalen 1–5, dann je Modul
  die Verteilung jeder Auswahlfrage und alle Freitexte mit Issue-Nummer
- Abschlussrückmeldungen: Verteilungen und Freitexte
- Fehler und Vorschläge: offene Issues als Liste

Issues mit dem Label ``invalid`` (Probe-Issues, unbrauchbare Meldungen) zählen
nicht mit. Der Bericht nennt keine Benutzernamen, nur Issue-Nummern. Er gehört nicht ins
Repository (``auswertung/`` steht in ``.gitignore``).

``--datei`` liest eine Liste, wie sie ``gh issue list --json
number,title,body,labels,state,url`` liefert.
"""

import argparse
import json
import re
import subprocess
import sys
from collections import Counter
from datetime import date
from pathlib import Path

import yaml

KURS = Path(__file__).resolve().parent.parent
VORLAGEN = KURS / ".github" / "ISSUE_TEMPLATE"
REPO = "fdoebbelin/IT-Grundlagen-interaktiv"
# Leere Textfelder schreibt GitHub als „_No response_“, leere Auswahllisten als „None“.
KEINE_ANTWORT = {"_No response_", "None"}
NICHT_ZAEHLEN = "invalid"


def vorlage(name):
    """Liest ein Formular: Liste der Felder mit id, Typ, Frage und Optionen."""
    daten = yaml.safe_load((VORLAGEN / name).read_text(encoding="utf-8"))
    felder = []
    for teil in daten["body"]:
        if teil["type"] == "markdown":
            continue
        attr = teil["attributes"]
        optionen = [o["label"] if isinstance(o, dict) else str(o) for o in attr.get("options", [])]
        felder.append({
            "id": teil["id"],
            "typ": teil["type"],
            "frage": attr["label"],
            "optionen": optionen,
            "mehrfach": attr.get("multiple", False),
        })
    return {"labels": daten.get("labels", []), "felder": felder}


def antworten(text, felder):
    """Zerlegt den Text eines Formular-Issues in {id: Antwort}.

    GitHub schreibt jedes Feld als „### Frage“, darunter die Antwort.
    Mehrfachauswahl und Kästchen werden zu Listen.
    """
    abschnitte = {}
    teile = re.split(r"^### (.+?)\s*$", text or "", flags=re.M)
    for frage, wert in zip(teile[1::2], teile[2::2]):
        abschnitte[frage.strip()] = wert.strip()
    ergebnis = {}
    for feld in felder:
        wert = abschnitte.get(feld["frage"], "")
        if wert in KEINE_ANTWORT:
            wert = ""
        if feld["typ"] == "checkboxes":
            wert = re.findall(r"^- \[[xX]\] (.+?)\s*$", wert, flags=re.M)
        elif feld["mehrfach"]:
            wert = [w.strip() for w in wert.split(", ") if w.strip()]
        ergebnis[feld["id"]] = wert
    return ergebnis


def issues_holen(datei):
    if datei:
        return json.loads(Path(datei).read_text(encoding="utf-8"))
    befehl = [
        "gh", "issue", "list", "-R", REPO, "--state", "all", "--limit", "1000",
        "--json", "number,title,body,labels,state,url",
    ]
    try:
        ausgabe = subprocess.run(befehl, capture_output=True, text=True, check=True).stdout
    except FileNotFoundError:
        sys.exit("gh nicht gefunden. GitHub CLI installieren oder --datei angeben.")
    except subprocess.CalledProcessError as fehler:
        sys.exit(f"gh ist gescheitert: {fehler.stderr.strip()}")
    return json.loads(ausgabe)


def hat_labels(issue, labels):
    vorhanden = {l["name"] for l in issue.get("labels", [])}
    return all(l in vorhanden for l in labels)


def skalenwert(antwort):
    """„4 – meist verständlich“ → 4, sonst None."""
    treffer = re.match(r"^([1-5]) – ", antwort or "")
    return int(treffer.group(1)) if treffer else None


def ist_skala(feld):
    return feld["typ"] == "dropdown" and sum(skalenwert(o) is not None for o in feld["optionen"]) == 5


def mittel(werte):
    werte = [w for w in werte if w is not None]
    if not werte:
        return "–"
    return f"{sum(werte) / len(werte):.1f}".replace(".", ",")


def anzahl(n, einzahl, mehrzahl):
    return f"{n} {einzahl if n == 1 else mehrzahl}"


def einzeilig(text):
    return " ".join(text.split())


def verteilung(feld, eintraege):
    """Zeile „Frage: Option (n) · …“ in der Reihenfolge des Formulars."""
    zaehler = Counter()
    for e in eintraege:
        wert = e["antworten"][feld["id"]]
        for w in wert if isinstance(wert, list) else [wert]:
            if w:
                zaehler[w] += 1
    if not zaehler:
        return None
    reihenfolge = [o for o in feld["optionen"] if zaehler[o]] + sorted(set(zaehler) - set(feld["optionen"]))
    teile = " · ".join(f"{o} ({zaehler[o]})" for o in reihenfolge)
    zusatz = f", Ø {mittel([skalenwert(e['antworten'][feld['id']]) for e in eintraege])}" if ist_skala(feld) else ""
    return f"- **{feld['frage']}**{zusatz}: {teile}"


def freitexte(feld, eintraege):
    zeilen = [f"  - #{e['nr']}: {einzeilig(e['antworten'][feld['id']])}" for e in eintraege if e["antworten"][feld["id"]]]
    if not zeilen:
        return []
    return [f"- **{feld['frage']}**", *zeilen]


def abschnitt_felder(form, eintraege, auslassen=()):
    zeilen = []
    for feld in form["felder"]:
        if feld["id"] in auslassen:
            continue
        if feld["typ"] in ("dropdown", "checkboxes"):
            zeile = verteilung(feld, eintraege)
            if zeile:
                zeilen.append(zeile)
        else:
            zeilen += freitexte(feld, eintraege)
    return zeilen


def bericht(issues):
    issues = [i for i in issues if not hat_labels(i, [NICHT_ZAEHLEN])]
    pilot = vorlage("1-pilot-modul.yml")
    abschluss = vorlage("2-pilot-abschluss.yml")
    fehler = vorlage("3-fehler.yml")
    vorschlag = vorlage("4-vorschlag.yml")

    def sammle(form, labels=None):
        return [
            {"nr": i["number"], "titel": i["title"], "status": i["state"], "antworten": antworten(i["body"], form["felder"])}
            for i in sorted(issues, key=lambda i: i["number"])
            if hat_labels(i, labels or form["labels"])
        ]

    modul_rm = sammle(pilot)
    abschluss_rm = sammle(abschluss)
    fehler_rm = sammle(fehler)
    vorschlag_rm = sammle(vorschlag)

    zeilen = [
        f"# Auswertung der Rückmeldungen ({date.today():%d.%m.%Y})",
        "",
        f"{anzahl(len(modul_rm), 'Rückmeldung', 'Rückmeldungen')} zu Modulen, "
        f"{anzahl(len(abschluss_rm), 'Abschlussrückmeldung', 'Abschlussrückmeldungen')}, "
        f"{anzahl(len(fehler_rm), 'Fehlermeldung', 'Fehlermeldungen')} ({sum(e['status'] == 'OPEN' for e in fehler_rm)} offen), "
        f"{anzahl(len(vorschlag_rm), 'Vorschlag', 'Vorschläge')} ({sum(e['status'] == 'OPEN' for e in vorschlag_rm)} offen).",
        "",
    ]

    # Pilot: Übersicht
    module = [o for o in next(f for f in pilot["felder"] if f["id"] == "modul")["optionen"]]
    skalen = [f for f in pilot["felder"] if ist_skala(f)]
    je_modul = {m: [e for e in modul_rm if e["antworten"]["modul"] == m] for m in module}
    zeilen += ["## Pilot: Übersicht je Modul", ""]
    zeilen.append("Mittelwerte der Skalen von 1 (schlecht) bis 5 (gut). Die Fragen stehen unter der Tabelle.")
    zeilen.append("")
    kopf = ["Modul", "n"] + [f"S{i + 1}" for i in range(len(skalen))]
    zeilen += ["| " + " | ".join(kopf) + " |", "|" + "---|" * len(kopf)]
    for m in module:
        werte = [mittel([skalenwert(e["antworten"][f["id"]]) for e in je_modul[m]]) for f in skalen]
        zeilen.append("| " + " | ".join([m, str(len(je_modul[m]))] + werte) + " |")
    zeilen.append("")
    zeilen += [f"- S{i + 1}: {f['frage']}" for i, f in enumerate(skalen)]
    zeilen.append("")

    # Pilot: je Modul
    for m in module:
        if not je_modul[m]:
            continue
        nummern = ", ".join(f"#{e['nr']}" for e in je_modul[m])
        zeilen += [f"## Modul {m}", "", f"{anzahl(len(je_modul[m]), 'Rückmeldung', 'Rückmeldungen')}: {nummern}", ""]
        zeilen += abschnitt_felder(pilot, je_modul[m], auslassen=("modul",))
        zeilen.append("")

    # Abschluss
    if abschluss_rm:
        zeilen += ["## Abschlussrückmeldungen", "", ", ".join(f"#{e['nr']}" for e in abschluss_rm), ""]
        zeilen += abschnitt_felder(abschluss, abschluss_rm)
        zeilen.append("")

    # Fehler und Vorschläge
    for titel, liste, ort in (("Offene Fehlermeldungen", fehler_rm, "modul"), ("Offene Vorschläge", vorschlag_rm, "ort")):
        offen = [e for e in liste if e["status"] == "OPEN"]
        if not offen:
            continue
        zeilen += [f"## {titel}", "", "| Nr. | Modul oder Bereich | Titel |", "|---|---|---|"]
        for e in offen:
            bereich = einzeilig(e["antworten"].get(ort) or e["antworten"].get("bereich") or "–")
            zeilen.append(f"| #{e['nr']} | {bereich.replace('|', '/')} | {einzeilig(e['titel']).replace('|', '/')} |")
        zeilen.append("")

    return "\n".join(zeilen)


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--datei", help="Issues aus einer JSON-Datei statt von GitHub lesen")
    parser.add_argument("--ausgabe", help="Bericht in diese Datei schreiben statt nach stdout")
    args = parser.parse_args()
    text = bericht(issues_holen(args.datei))
    if args.ausgabe:
        ziel = Path(args.ausgabe)
        ziel.parent.mkdir(parents=True, exist_ok=True)
        ziel.write_text(text + "\n", encoding="utf-8")
        print("geschrieben:", ziel)
    else:
        print(text)


if __name__ == "__main__":
    main()
