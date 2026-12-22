// Aufbautests: Hält jedes Modul die Regeln aus AGENTS.md („Aufbau eines Moduls“) ein?
// Kein Browser nötig. Aufruf: npm run test:aufbau
//
// Die Tests lesen die Markdown-Dateien im Kursordner. Für jedes Modul entsteht
// eine eigene Gruppe von Tests. Ein neues Modul wird also automatisch mitgeprüft,
// sobald seine Datei im Kursordner liegt.
//
// Modul 00 ist die Einführung in den Kurs. Es hat Teile, Übungen und Weiterlesen,
// aber kein Gesamtbild und keine AP1-Übungen. Für 00 gelten deshalb nur die Grundregeln.

const fs = require("node:fs");
const path = require("node:path");
const { test, expect } = require("@playwright/test");

const KURS = path.resolve(__dirname, "../..");
const MODULE = fs
  .readdirSync(KURS)
  .filter((datei) => /^\d\d .+\.md$/.test(datei))
  .sort();
const SCHAUBILDER = fs
  .readdirSync(path.join(KURS, "schaubilder"))
  .filter((datei) => /^\d\d-.+\.js$/.test(datei))
  .map((datei) => datei.replace(/\.js$/, ""));

const KOPF = `---
jupyter:
  jupytext:
    text_representation:
      extension: .md
      format_name: markdown
  kernelspec:
    display_name: Python 3
    language: python
    name: python3
---
`;

/** Zerlegt ein Modul in Abschnitte (## …) und Codezellen. */
function lies(datei) {
  const text = fs.readFileSync(path.join(KURS, datei), "utf-8");
  const abschnitte = [];
  for (const block of text.split(/^(?=## )/m).slice(1)) {
    const [kopfzeile, ...rest] = block.split("\n");
    abschnitte.push({ titel: kopfzeile.slice(3).trim(), text: rest.join("\n") });
  }
  const zellen = [...text.matchAll(/^```(\w*)\n([\s\S]*?)^```/gm)].map((m) => ({ sprache: m[1], quelle: m[2].trim() }));
  const schaubilder = [...text.matchAll(/^%schaubild (\S+)(?: (\d+))?(?: (\d+))?/gm)].map((m) => ({
    name: m[1],
    breite: Number(m[2] ?? 640),
  }));
  return { text, abschnitte, zellen, schaubilder };
}

function abschnitt(modul, titel) {
  return modul.abschnitte.find((a) => a.titel === titel);
}

const teile = (modul) => modul.abschnitte.filter((a) => /^Teil \d+: /.test(a.titel));

/** Listenpunkte am Zeilenanfang, etwa „- …“ oder „1. …“ */
const punkte = (text, muster = /^- /) => text.split("\n").filter((zeile) => muster.test(zeile));

test("im Kursordner liegen Module", () => {
  expect(MODULE.length).toBeGreaterThan(0);
});

for (const datei of MODULE) {
  const nummer = datei.slice(0, 2);
  const titel = datei.slice(3, -3);
  const einfuehrung = nummer === "00";

  test.describe(`Modul ${datei}`, () => {
    const modul = lies(datei);

    test("beginnt mit dem Jupytext-Kopf und der Überschrift „# NN Titel“", () => {
      expect(modul.text.startsWith(KOPF)).toBe(true);
      expect(modul.text.slice(KOPF.length).trimStart().split("\n")[0]).toBe(`# ${nummer} ${titel}`);
    });

    test("nennt Lernfeld und AP1-Bezug", () => {
      const zeile = modul.text.match(/^\*\*(.+) · AP1 (●{1,3})\*\*$/m);
      expect(zeile, "Zeile wie **Lernfeld 5 · AP1 ●●●** fehlt").not.toBeNull();
      if (!einfuehrung) expect(zeile[1]).toMatch(/^Lernfelde?r?/);
    });

    test("hat Lernziele als „Du …“-Sätze", () => {
      const lernziele = abschnitt(modul, "Lernziele");
      expect(lernziele, "## Lernziele fehlt").toBeTruthy();
      const saetze = punkte(lernziele.text);
      expect(saetze.length).toBeGreaterThanOrEqual(3);
      for (const satz of saetze) expect(satz).toMatch(/^- Du /);
    });

    test("lädt die Schaubilder genau einmal, direkt nach den Lernzielen", () => {
      const laden = modul.zellen.filter((z) => z.quelle === "%load_ext schaubild");
      expect(laden).toHaveLength(1);
      expect(abschnitt(modul, "Lernziele").text).toContain("```python\n%load_ext schaubild\n```");
    });

    test("enthält nur erlaubte Codezellen", () => {
      for (const zelle of modul.zellen) {
        expect(zelle.sprache, `Zelle ${zelle.quelle.slice(0, 40)}`).toBe("python");
        expect(zelle.quelle).toMatch(/^(%load_ext schaubild|%schaubild \S+( \d+){0,2})$/);
      }
    });

    test("zählt im Überblick genau die Teile auf", () => {
      const ueberblick = abschnitt(modul, "Lernziele").text.split("```").pop();
      const liste = punkte(ueberblick, /^\d+\. /).map((z) => z.replace(/^\d+\. /, ""));
      expect(liste).toEqual(teile(modul).map((t) => t.titel.replace(/^Teil \d+: /, "")));
    });

    test("nummeriert die Teile fortlaufend", () => {
      const nummern = teile(modul).map((t) => Number(t.titel.match(/^Teil (\d+)/)[1]));
      expect(nummern.length).toBeGreaterThanOrEqual(3);
      expect(nummern).toEqual(nummern.map((_, i) => i + 1));
    });

    test("verwendet nur eigene, vorhandene Schaubilder in der Breite 640", () => {
      expect(modul.schaubilder.length).toBeGreaterThan(0);
      for (const bild of modul.schaubilder) {
        expect(bild.name.startsWith(`${nummer}-`), `${bild.name} gehört nicht zu Modul ${nummer}`).toBe(true);
        expect(SCHAUBILDER, `schaubilder/${bild.name}.js fehlt`).toContain(bild.name);
        expect(bild.breite).toBe(640);
      }
    });

    test("hat vier Übungen, die vierte als Bonus, mit Lösungen zum Aufklappen", () => {
      const uebungen = abschnitt(modul, "Übungen");
      expect(uebungen, "## Übungen fehlt").toBeTruthy();
      const aufgaben = punkte(uebungen.text, /^\d+\. /);
      expect(aufgaben).toHaveLength(4);
      expect(aufgaben[3]).toMatch(/^4\. \*\*Bonus:\*\* /);
      const loesungen = uebungen.text.match(/<details>\s*<summary>Lösung anzeigen<\/summary>/g) ?? [];
      // In der Einführung ist Übung 1 ein Handgriff am Schaubild, ohne Lösung.
      expect(loesungen).toHaveLength(einfuehrung ? 3 : 4);
      expect(modul.text.match(/<details>/g).length).toBe(modul.text.match(/<\/details>/g).length);
    });

    test("endet mit Weiterlesen", () => {
      expect(modul.abschnitte.at(-1).titel).toBe("Weiterlesen");
    });

    test("steht in README und PLANUNG als fertig", () => {
      const readme = fs.readFileSync(path.join(KURS, "README.md"), "utf-8");
      const planung = fs.readFileSync(path.join(KURS, "PLANUNG.md"), "utf-8");
      expect(readme).toMatch(new RegExp(`^\\| ${nummer} \\| ${titel} \\|`, "m"));
      const zeile = planung.split("\n").find((z) => z.startsWith(`| ${nummer} `));
      expect(zeile, `Zeile für ${nummer} in PLANUNG.md`).toBeTruthy();
      expect(zeile.trimEnd()).toMatch(/✅ \|$/);
    });

    if (einfuehrung) return;

    // Ab hier nur Fachmodule
    test("jeder Teil hat ein Schaubild, „Probier aus“ und einen Merke-Kasten", () => {
      const alle = teile(modul);
      for (const teil of alle) {
        const letzter = teil === alle.at(-1);
        const bilder = teil.text.match(/^%schaubild /gm) ?? [];
        expect(bilder, `${teil.titel}: Schaubild`).toHaveLength(1);
        const probier = teil.text.split("**Probier aus:**")[1];
        expect(probier, `${teil.titel}: „Probier aus“ fehlt`).toBeTruthy();
        // Aufträge stehen nach dem Schaubild
        expect(teil.text.indexOf("%schaubild")).toBeLessThan(teil.text.indexOf("**Probier aus:**"));
        const auftraege = punkte(probier.split(/\n(?=> |Drei Dinge)/)[0]);
        expect(auftraege.length, `${teil.titel}: zwei bis vier Aufträge`).toBeGreaterThanOrEqual(2);
        expect(auftraege.length, `${teil.titel}: zwei bis vier Aufträge`).toBeLessThanOrEqual(4);
        if (!letzter) expect(teil.text, `${teil.titel}: Merke-Kasten`).toMatch(/^> \*\*Merke:\*\* /m);
      }
    });

    test("der letzte Teil ist das Gesamtbild mit drei genaueren Blicken", () => {
      const letzter = teile(modul).at(-1);
      expect(letzter.titel).toMatch(/^Teil \d+: Gesamtbild: /);
      const blicke = letzter.text.split("Drei Dinge lohnen einen genaueren Blick:")[1];
      expect(blicke, "„Drei Dinge lohnen einen genaueren Blick:“ fehlt").toBeTruthy();
      expect(punkte(blicke)).toHaveLength(3);
    });

    test("fasst unter „Auf einen Blick“ zusammen", () => {
      expect(abschnitt(modul, "Auf einen Blick")?.text.trim().length).toBeGreaterThan(100);
    });

    test("ein Trainer steht, wenn vorhanden, im Abschnitt „Trainer“", () => {
      const trainer = modul.schaubilder.filter((b) => b.name.endsWith("-trainer"));
      if (trainer.length === 0) return;
      expect(abschnitt(modul, "Trainer")?.text).toContain(`%schaubild ${nummer}-trainer`);
    });

    test("nennt unter Weiterlesen nächste Module, Lehrbuch und Lernfeld", () => {
      const weiter = abschnitt(modul, "Weiterlesen").text;
      expect(weiter).toContain("**Nächste Module:**");
      expect(weiter).toContain("**Lehrbuch:**");
      expect(weiter).toMatch(/\*\*Lernfelde?r?:\*\*/);
    });
  });
}

test("jedes Schaubild im Ordner schaubilder/ wird in einem Modul verwendet", () => {
  const verwendet = new Set(MODULE.flatMap((datei) => lies(datei).schaubilder.map((b) => b.name)));
  expect(SCHAUBILDER.filter((name) => !verwendet.has(name))).toEqual([]);
});

test("README nennt die fertigen Module", () => {
  const readme = fs.readFileSync(path.join(KURS, "README.md"), "utf-8");
  const nummern = MODULE.map((d) => d.slice(0, 2));
  const erwartet = nummern.length === 1 ? nummern[0] : `${nummern.slice(0, -1).join(", ")} und ${nummern.at(-1)}`;
  expect(readme).toContain(`Fertig sind bisher die Module ${erwartet}.`);
});

test("Issue-Vorlagen und MITMACHEN.md nennen jedes fertige Modul", () => {
  const ordner = path.join(KURS, ".github", "ISSUE_TEMPLATE");
  const vorlagen = ["1-pilot-modul.yml", "2-pilot-abschluss.yml", "3-fehler.yml"];
  const mitmachen = fs.readFileSync(path.join(KURS, "MITMACHEN.md"), "utf-8");
  const nummern = MODULE.map((d) => d.slice(0, 2)).join(", ");
  expect(mitmachen, "Reihenfolge in MITMACHEN.md").toContain(`**${nummern}**`);
  for (const datei of vorlagen) {
    const inhalt = fs.readFileSync(path.join(ordner, datei), "utf-8");
    const fehlend = MODULE.map((d) => d.replace(/\.md$/, "")).filter(
      (name) => !new RegExp(`^\\s+- (label: )?${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "m").test(inhalt),
    );
    expect(fehlend, datei).toEqual([]);
  }
});
