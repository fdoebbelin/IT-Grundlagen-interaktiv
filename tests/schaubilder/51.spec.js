// Browsertests für die Schaubilder von Modul 51 „Compiler und Interpreter“.
// Fachvertrag: tests/fachvertraege/51-compiler-und-interpreter.md

const { test, expect } = require("@playwright/test");
const { oeffne, zustand, klicke, druecke, stelle, tippe, ohneFehler, trainerLoesung, loeseAufgaben } = require("../hilfen/schaubild.js");

test.afterEach(async ({ page }) => ohneFehler(page));

test.describe("51-ebenen: Quelltext, Assemblersprache, Maschinencode", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "51-ebenen"));

  test("beginnt mit c = a + b, nichts markiert", async ({ page }) => {
    await expect(zustand(page)).toHaveText(
      "Quelltext c = a + b: 4 Befehle. LADE 8 = 0001 1000; ADDIERE 9 = 0011 1001; SPEICHERE 10 = 0010 1010; HALT = 0000 0000. Nichts markiert.",
    );
  });

  test("ein Klick markiert den Befehl und seine Herkunft, ein zweiter hebt es auf", async ({ page }) => {
    await klicke(page, "Befehl 2");
    await expect(zustand(page)).toContainText("Markiert: Befehl 2, ADDIERE 9 = 0011 1001, stammt aus „+ b“.");
    await klicke(page, "Befehl 4");
    await expect(zustand(page)).toContainText("Markiert: Befehl 4, HALT = 0000 0000, stammt aus „Programmende“.");
    await klicke(page, "Befehl 4");
    await expect(zustand(page)).toContainText("Nichts markiert.");
  });

  test("d = a + b + c: fünf Befehle, SPEICHERE 11 stammt aus „d =“", async ({ page }) => {
    await stelle(page, "Quelltext:", "dreisumme");
    await expect(zustand(page)).toContainText("Quelltext d = a + b + c: 5 Befehle.");
    await klicke(page, "Befehl 4");
    await expect(zustand(page)).toContainText("Markiert: Befehl 4, SPEICHERE 11 = 0010 1011, stammt aus „d =“.");
  });

  test("ein neuer Quelltext hebt die Markierung auf", async ({ page }) => {
    await klicke(page, "Befehl 1");
    await stelle(page, "Quelltext:", "subtrahieren");
    await expect(zustand(page)).toHaveText(
      "Quelltext c = a − b: 4 Befehle. LADE 8 = 0001 1000; SUBTRAHIERE 9 = 0100 1001; SPEICHERE 10 = 0010 1010; HALT = 0000 0000. Nichts markiert.",
    );
  });
});

test.describe("51-compiler: erst übersetzen, dann ausführen", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "51-compiler"));

  test("erster Start: sieben Schritte", async ({ page }) => {
    await expect(zustand(page)).toContainText("Compiler, erster Start: Schritt 0 von 7. Übersetzte Zeilen: 0. Ausgeführte Zeilen: 0. Maschinenprogramm: 0 Befehle. c = –, d = –, e = –.");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Maschinenprogramm: 3 Befehle. c = –");
    await expect(zustand(page)).toContainText("Der Compiler übersetzt Zeile 1: c = a + b wird zu LADE 10, ADDIERE 11, SPEICHERE 12.");
    await druecke(page, "▶", 3);
    await expect(zustand(page)).toContainText("Schritt 4 von 7. Übersetzte Zeilen: 3. Ausgeführte Zeilen: 0. Maschinenprogramm: 10 Befehle, gespeichert. c = –, d = –, e = –.");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Ausgeführte Zeilen: 1. Maschinenprogramm: 10 Befehle, gespeichert. c = 12, d = –, e = –.");
    await druecke(page, "▶", 2);
    await expect(zustand(page)).toContainText("Schritt 7 von 7. Übersetzte Zeilen: 3. Ausgeführte Zeilen: 3. Maschinenprogramm: 10 Befehle, gespeichert. c = 12, d = 24, e = 17.");
  });

  test("zweiter Start: nur ausführen", async ({ page }) => {
    await stelle(page, "Start:", "zweiter");
    await expect(zustand(page)).toContainText("Compiler, zweiter Start: Schritt 0 von 3. Übersetzte Zeilen: 0. Ausgeführte Zeilen: 0. Maschinenprogramm: 10 Befehle, gespeichert.");
    await druecke(page, "▶", 3);
    await expect(zustand(page)).toContainText("Schritt 3 von 3. Übersetzte Zeilen: 0. Ausgeführte Zeilen: 3. Maschinenprogramm: 10 Befehle, gespeichert. c = 12, d = 24, e = 17.");
  });
});

test.describe("51-interpreter: Zeile für Zeile", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "51-interpreter"));

  test("übersetzen und ausführen im Wechsel", async ({ page }) => {
    await expect(zustand(page)).toContainText("Interpreter, erster Start: Schritt 0 von 6. Übersetzte Zeilen: 0. Ausgeführte Zeilen: 0. c = –, d = –, e = –.");
    for (const [uebersetzt, ausgefuehrt, werte] of [
      [1, 0, "c = –, d = –, e = –"],
      [1, 1, "c = 12, d = –, e = –"],
      [2, 1, "c = 12, d = –, e = –"],
      [2, 2, "c = 12, d = 24, e = –"],
      [3, 2, "c = 12, d = 24, e = –"],
      [3, 3, "c = 12, d = 24, e = 17"],
    ]) {
      await druecke(page, "▶");
      await expect(zustand(page)).toContainText(`Übersetzte Zeilen: ${uebersetzt}. Ausgeführte Zeilen: ${ausgefuehrt}. ${werte}.`);
    }
  });

  test("zweiter Start: wieder alles übersetzen", async ({ page }) => {
    await stelle(page, "Start:", "zweiter");
    await expect(zustand(page)).toContainText("Interpreter, zweiter Start: Schritt 0 von 6.");
    await druecke(page, "▶", 6);
    await expect(zustand(page)).toContainText("Schritt 6 von 6. Übersetzte Zeilen: 3. Ausgeführte Zeilen: 3. c = 12, d = 24, e = 17.");
  });
});

test.describe("51-fehler: formal und inhaltlich", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "51-fehler"));

  test("ohne Fehler laufen beide", async ({ page }) => {
    await expect(zustand(page)).toHaveText(
      "Fehler keiner, Zeile 3: e = d − a. Compiler: Übersetzt, das Programm läuft. c = 12, d = 24, e = 17. Interpreter: Das Programm läuft. c = 12, d = 24, e = 17.",
    );
  });

  test("formaler Fehler: Compiler führt nichts aus, Interpreter zwei Zeilen", async ({ page }) => {
    await stelle(page, "Fehler:", "formal");
    await expect(zustand(page)).toHaveText(
      "Fehler formal, Zeile 3: e = d −. " +
        "Compiler: Fehler beim Übersetzen in Zeile 3: Nach „−“ fehlt ein Wert. Nichts wurde ausgeführt. c = –, d = –, e = –. " +
        "Interpreter: Zeilen 1 und 2 laufen, Abbruch in Zeile 3: Nach „−“ fehlt ein Wert. c = 12, d = 24, e = –.",
    );
  });

  test("inhaltlicher Fehler: beide liefern still 31", async ({ page }) => {
    await stelle(page, "Fehler:", "inhaltlich");
    await expect(zustand(page)).toContainText("Fehler inhaltlich, Zeile 3: e = d + a.");
    await expect(zustand(page)).toContainText("Compiler: Übersetzt, das Programm läuft ohne Meldung. c = 12, d = 24, e = 31.");
    await expect(zustand(page)).toContainText("Interpreter: Das Programm läuft ohne Meldung. c = 12, d = 24, e = 31.");
    await expect(zustand(page)).toContainText("Erwartet war e = 17. Kein Übersetzer meldet das");
  });
});

test.describe("51-linker: statisch und dynamisch binden", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "51-linker"));

  test("statisch: 16 KiB, läuft auch ohne Bibliothek", async ({ page }) => {
    await expect(zustand(page)).toContainText("Binden statisch, Bibliothek vorhanden: Schritt 0 von 4.");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Objektdatei (4 KiB)");
    await expect(zustand(page)).not.toContainText("Ausführbare Datei:");
    await druecke(page, "▶", 2);
    await expect(zustand(page)).toContainText("kopiert den Code von zeige (12 KiB)");
    await expect(zustand(page)).toContainText("Ausführbare Datei: 16 KiB.");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Ausführbare Datei: 16 KiB. Programm läuft.");
    await stelle(page, "Bibliothek auf dem Zielrechner:", "fehlt");
    await expect(zustand(page)).toContainText("Binden statisch, Bibliothek fehlt: Schritt 0 von 4.");
    await druecke(page, "▶", 4);
    await expect(zustand(page)).toContainText("Programm läuft.");
  });

  test("dynamisch: 4 KiB, ohne Bibliothek startet es nicht", async ({ page }) => {
    await stelle(page, "Binden:", "dynamisch");
    await druecke(page, "▶", 4);
    await expect(zustand(page)).toContainText("Bibliothek anzeige (60 KiB) wird beim Start dazugeladen. Ausführbare Datei: 4 KiB. Programm läuft.");
    await stelle(page, "Bibliothek auf dem Zielrechner:", "fehlt");
    await druecke(page, "▶", 4);
    await expect(zustand(page)).toContainText("Programm startet nicht: Bibliothek anzeige nicht gefunden.");
    await expect(zustand(page)).toContainText("Ausführbare Datei: 4 KiB. Programm startet nicht.");
  });
});

test.describe("51-plattform: wo läuft was?", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "51-plattform"));

  test("Maschinencode läuft nur auf seiner Plattform", async ({ page }) => {
    await expect(zustand(page)).toHaveText(
      "Weg nativ: ausgeliefert wird Maschinencode für Windows · x86-64. Windows · x86-64: läuft. " +
        "macOS · ARM: läuft nicht: Maschinencode für Windows · x86-64, neu übersetzen. " +
        "Linux · ARM: läuft nicht: Maschinencode für Windows · x86-64, neu übersetzen.",
    );
    await stelle(page, "Übersetzt für:", "macos-arm");
    await expect(zustand(page)).toContainText("macOS · ARM: läuft. Linux · ARM: läuft nicht: Maschinencode für macOS · ARM, neu übersetzen.");
    await klicke(page, "macOS · ARM");
    await expect(zustand(page)).toContainText("macOS · ARM: läuft.");
  });

  test("Bytecode braucht die virtuelle Maschine", async ({ page }) => {
    await stelle(page, "Weg:", "bytecode");
    await expect(zustand(page)).toHaveText("Weg bytecode: ausgeliefert wird eine Bytecode-Datei. Windows · x86-64: läuft. macOS · ARM: läuft. Linux · ARM: läuft.");
    await klicke(page, "Linux · ARM");
    await expect(zustand(page)).toContainText("Linux · ARM: läuft nicht: virtuelle Maschine fehlt.");
    await klicke(page, "Linux · ARM");
    await expect(zustand(page)).toContainText("Linux · ARM: läuft.");
  });

  test("Interpreter: Quelltext ist lesbar, ohne Interpreter läuft nichts", async ({ page }) => {
    await stelle(page, "Weg:", "interpreter");
    await klicke(page, "Windows · x86-64");
    await expect(zustand(page)).toHaveText(
      "Weg interpreter: ausgeliefert wird der Quelltext. Windows · x86-64: läuft nicht: Interpreter fehlt. macOS · ARM: läuft. Linux · ARM: läuft. Der Quelltext ist beim Kunden lesbar.",
    );
  });
});

test.describe("51-vergleich: das Wettrennen", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "51-vergleich"));

  test("beginnt mit n = 10 und einem Start", async ({ page }) => {
    await expect(zustand(page)).toHaveText(
      "10 Wiederholungen, 1 Start: Takt 0 von 110. Compiler: 0 von 4 Zeilen übersetzt, 0 Zeilen ausgeführt. Interpreter: 0 Zeilen ausgeführt.",
    );
    await druecke(page, "▶");
    // Takt ⌈110 : 10⌉ = 11: Compiler hat 2 Zeilen übersetzt, Interpreter 2 Zeilen ausgeführt
    await expect(zustand(page)).toHaveText(
      "10 Wiederholungen, 1 Start: Takt 11 von 110. Compiler: 2 von 4 Zeilen übersetzt, 0 Zeilen ausgeführt. Interpreter: 2 Zeilen ausgeführt.",
    );
  });

  for (const [n, s, c, i, schneller] of [
    [0, 1, 18, 10, "Interpreter"],
    [1, 1, 20, 20, "Gleichstand"],
    [10, 1, 38, 110, "Compiler"],
    [0, 5, 26, 50, "Compiler"],
    [20, 5, 226, "1050", "Compiler"],
  ]) {
    test(`n = ${n}, ${s} Starts: ${schneller}`, async ({ page }) => {
      await stelle(page, "Wiederholungen n:", n);
      await stelle(page, "Starts:", s);
      await druecke(page, "ans Ende");
      await expect(zustand(page)).toContainText(`Zeit: Compiler ${c}, Interpreter ${i} Takte. Schneller: ${schneller}.`);
    });
  }

  test("Einzahl bei 1 Wiederholung und 1 Zeile", async ({ page }) => {
    await stelle(page, "Wiederholungen n:", 1);
    await druecke(page, "▶", 3);
    // Takt ⌈3 · 20 : 10⌉ = 6: Interpreter hat 1 Zeile ausgeführt
    await expect(zustand(page)).toContainText("1 Wiederholung, 1 Start: Takt 6 von 20.");
    await expect(zustand(page)).toContainText("Interpreter: 1 Zeile ausgeführt.");
  });

  test("Fortschritt nimmt nie ab, am Ende sind beide fertig", async ({ page }) => {
    await stelle(page, "Starts:", 2);
    let vorher = [-1, -1];
    for (let s = 1; s <= 10; s++) {
      await druecke(page, "▶");
      const text = await zustand(page).textContent();
      const jetzt = [...text.matchAll(/(\d+) Zeilen? ausgeführt/g)].map((m) => Number(m[1]));
      expect(jetzt[0]).toBeGreaterThanOrEqual(vorher[0]);
      expect(jetzt[1]).toBeGreaterThanOrEqual(vorher[1]);
      vorher = jetzt;
    }
    expect(vorher).toEqual([44, 44]);
  });
});

test.describe("51-trainer: Compiler und Interpreter", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "51-trainer"));

  for (const stufe of ["befehle", "takte", "fehler", "begriffe", "mix"]) {
    test(`Stufe ${stufe}: gezeigte Lösungen werden als richtig erkannt`, async ({ page }) => {
      await loeseAufgaben(page, stufe, 10);
    });
  }

  /** Aufgabe holen und die Texte in den code-Feldern der Frage lesen. */
  async function aufgabe(page) {
    await druecke(page, "Neue Aufgabe");
    return page.locator(".frage code").allTextContents();
  }

  test("Befehle zählen: je Zeile Rechenzeichen + 2, dazu HALT", async ({ page }) => {
    await stelle(page, "Stufe:", "befehle");
    for (let i = 0; i < 10; i++) {
      const zeilen = await aufgabe(page);
      const soll = zeilen.reduce((summe, z) => summe + z.match(/[+−]/g).length + 2, 1);
      expect(await trainerLoesung(page), zeilen.join(" | ")).toBe(String(soll));
    }
  });

  test("Takte: aus der Frage nachgerechnet", async ({ page }) => {
    await stelle(page, "Stufe:", "takte");
    for (let i = 0; i < 10; i++) {
      const [z, a, s, wer] = await aufgabe(page);
      const [zz, aa, ss] = [z, a, s].map(Number);
      let takte = 0;
      if (wer === "Compiler") takte = zz * 4 + ss * aa;
      else for (let k = 0; k < ss * aa; k++) takte += 5;
      expect((await trainerLoesung(page)).replace(/\./g, ""), `${wer} ${z} ${a} ${s}`).toBe(String(takte));
    }
  });

  test("Fehler: Compiler 0, Interpreter Zeile − 1", async ({ page }) => {
    await stelle(page, "Stufe:", "fehler");
    for (let i = 0; i < 10; i++) {
      const [, k, wer] = await aufgabe(page);
      expect(await trainerLoesung(page)).toBe(wer === "Compiler" ? "0" : String(Number(k) - 1));
    }
  });

  test("Begriffe: Artikel, Großschreibung, VM und Binder werden angenommen", async ({ page }) => {
    await stelle(page, "Stufe:", "begriffe");
    const varianten = {
      Compiler: ["compiler", "der Compiler"],
      Interpreter: ["INTERPRETER", "ein Interpreter"],
      Linker: ["Binder", "der linker"],
      "virtuelle Maschine": ["VM", "die virtuelle Maschine"],
    };
    const gesehen = new Set();
    for (let i = 0; i < 40 && gesehen.size < 4; i++) {
      await aufgabe(page);
      const loesung = await trainerLoesung(page);
      gesehen.add(loesung);
      for (const eingabe of varianten[loesung]) {
        await tippe(page, "Deine Antwort:", eingabe);
        await druecke(page, "Prüfen");
        await expect(page.locator(".rueckmeldung"), `${loesung}: ${eingabe}`).toHaveText("Richtig!");
      }
      const falsch = Object.keys(varianten).find((b) => b !== loesung);
      await tippe(page, "Deine Antwort:", falsch);
      await druecke(page, "Prüfen");
      await expect(page.locator(".rueckmeldung")).not.toHaveText("Richtig!");
    }
    expect(gesehen.size).toBe(4);
  });
});
