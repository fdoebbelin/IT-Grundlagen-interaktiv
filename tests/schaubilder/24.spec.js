// Browsertests für die Schaubilder von Modul 24 „Die CPU bei der Arbeit“.
// Fachvertrag: tests/fachvertraege/24-cpu-bei-der-arbeit.md

const { test, expect } = require("@playwright/test");
const { oeffne, zustand, klicke, druecke, stelle, tippe, ohneFehler, trainerLoesung, loeseAufgaben } = require("../hilfen/schaubild.js");

test.afterEach(async ({ page }) => ohneFehler(page));

test.describe("24-register: was in den Registern steht", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "24-register"));

  test("c = a + b, Befehl für Befehl", async ({ page }) => {
    await expect(zustand(page)).toContainText("Programm c = a + b, Befehl 0 von 4. Befehlszähler 0, Befehlsregister leer, Akkumulator 0, Null 0, Übertrag 0.");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Befehl 1 von 4. Befehlszähler 1, Befehlsregister LADE 8, Akkumulator 7,");
    await expect(zustand(page)).toContainText("LADE 8: Der Wert 7 aus Zelle 8 (a) kommt in den Akkumulator.");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Befehlszähler 2, Befehlsregister ADDIERE 9, Akkumulator 12,");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Akkumulator 12, Null 0, Übertrag 0. SPEICHERE 10: Der Akkumulator (12) wird in Zelle 10 (c) geschrieben.");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Befehl 4 von 4. Befehlszähler 4, Befehlsregister HALT,");
  });

  test("ein Klick erklärt das Register, auch nach dem nächsten Befehl", async ({ page }) => {
    await expect(zustand(page)).toContainText("Klicke ein Register an");
    for (const [name, text] of [
      ["Befehlszähler", "Adresse des nächsten Befehls"],
      ["Befehlsregister", "Befehl, der gerade ausgeführt wird"],
      ["Akkumulator", "mit der das Rechenwerk gerade arbeitet"],
      ["Flags", "wie die letzte Rechnung ausging"],
    ]) {
      await klicke(page, name);
      await expect(zustand(page)).toContainText(text);
    }
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("wie die letzte Rechnung ausging");
  });
});

test.describe("24-befehle: ein Byte als Befehl und als Zahl", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "24-befehle"));

  test("beginnt mit LADE 8 = 24", async ({ page }) => {
    await expect(zustand(page)).toHaveText("Muster 0001 1000. Befehlscode 0001: LADE. Adresse 1000: 8. Als Befehl: LADE 8. Als Zahl: 24.");
  });

  test("Auswahl und Regler stellen die Lampen", async ({ page }) => {
    await stelle(page, "Befehl:", "ADDIERE");
    await stelle(page, "Adresse:", 9);
    await expect(zustand(page)).toContainText("Muster 0011 1001.");
    await expect(zustand(page)).toContainText("Als Befehl: ADDIERE 9. Als Zahl: 57.");
    await stelle(page, "Befehl:", "SPRINGE WENN ÜBERTRAG");
    await expect(zustand(page)).toContainText("Muster 0111 1001.");
  });

  test("Lampen stellen Auswahl und Regler", async ({ page }) => {
    await klicke(page, "Bit 32");
    await klicke(page, "Bit 1");
    await expect(zustand(page)).toContainText("Als Befehl: ADDIERE 9. Als Zahl: 57.");
    await expect(page.getByRole("combobox", { name: "Befehl:" })).toHaveValue("ADDIERE");
    await expect(page.getByRole("slider", { name: "Adresse:" })).toHaveValue("9");
  });

  test("lauter Nullen sind HALT, eine 1 ganz links ist kein Befehl", async ({ page }) => {
    await klicke(page, "Bit 16");
    await klicke(page, "Bit 8");
    await expect(zustand(page)).toHaveText("Muster 0000 0000. Befehlscode 0000: HALT. Adresse 0000: 0. Als Befehl: HALT. Als Zahl: 0.");
    await klicke(page, "Bit 128");
    await expect(zustand(page)).toHaveText("Muster 1000 0000. Befehlscode 1000: nicht belegt. Adresse 0000: 0. Als Befehl: keiner. Als Zahl: 128.");
  });
});

test.describe("24-zyklus: Holen, Dekodieren, Ausführen", () => {
  test("die ersten beiden Befehle und das Ende", async ({ page }) => {
    await oeffne(page, "24-zyklus");
    await expect(zustand(page)).toContainText("Programm c = a + b, Schritt 0 von 12.");
    for (const text of [
      "Holen: Der Befehlszähler steht auf 0. Das Muster 0001 1000 aus Zelle 0 kommt ins Befehlsregister. Der Befehlszähler rückt auf 1 vor.",
      "Dekodieren: 0001 heißt LADE, 1000 ist Adresse 8. Also: LADE 8.",
      "Ausführen: Der Wert 7 aus Zelle 8 (a) kommt in den Akkumulator.",
      "Holen: Der Befehlszähler steht auf 1. Das Muster 0011 1001 aus Zelle 1",
      "Dekodieren: 0011 heißt ADDIERE, 1001 ist Adresse 9.",
      "Ausführen: 7 + 5 = 12. Null: 0, Übertrag: 0.",
    ]) {
      await druecke(page, "▶");
      await expect(zustand(page)).toContainText(text);
    }
    await druecke(page, "▶", 5);
    await expect(zustand(page)).toContainText("Dekodieren: 0000 heißt HALT. Der Adressteil zählt hier nicht.");
    await druecke(page, "▶");
    await expect(zustand(page)).toHaveText("Programm c = a + b, Schritt 12 von 12. Ausführen: Das Programm ist zu Ende.");
  });
});

test.describe("24-spruenge: eine Schleife mit dem Null-Flag", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "24-spruenge"));

  test("erste Runde ab 3: kein Sprung hinaus, dann zurück", async ({ page }) => {
    await expect(zustand(page)).toContainText("Herunterzählen ab 3, Befehl 0 von 10, Runden 0.");
    await druecke(page, "▶", 2);
    await expect(zustand(page)).toContainText("Runden 1. SUBTRAHIERE 9: 3 − 1 = 2. Null: 0, Übertrag: 1.");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("SPRINGE WENN NULL 4: Null ist 0, also kein Sprung: Weiter mit Zelle 3.");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("SPRINGE 1: Der Befehlszähler wird auf 1 gesetzt.");
    await druecke(page, "▶", 5);
    await expect(zustand(page)).toContainText("Null ist 1, also Sprung: Der Befehlszähler wird auf 4 gesetzt.");
  });

  for (const [n, befehle, runden] of [[3, 10, 3], [1, 4, 1], [6, 19, 6], [0, 769, 256]]) {
    test(`ab ${n}: ${runden} Runden, ${befehle} Befehle`, async ({ page }) => {
      await stelle(page, "Start n:", n);
      await druecke(page, "ans Ende");
      await expect(zustand(page)).toHaveText(`Herunterzählen ab ${n}, Befehl ${befehle} von ${befehle}, Runden ${runden}. HALT: Das Programm ist zu Ende.`);
    });
  }

  test("ab 0: aus 0 − 1 wird 255", async ({ page }) => {
    await stelle(page, "Start n:", 0);
    await druecke(page, "▶", 2);
    await expect(zustand(page)).toContainText("0 − 1 = −1, in 8 Bit wird daraus 255. Null: 0, Übertrag: 0.");
  });
});

test.describe("24-klaus: fünf Programme mit eigenen Zahlen", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "24-klaus"));

  test("beginnt mit 7 + 5, Phase für Phase", async ({ page }) => {
    await expect(zustand(page)).toContainText("c = a + b, a = 7, b = 5: Schritt 0 von 12.");
    await druecke(page, "ans Ende");
    await expect(zustand(page)).toHaveText("c = a + b, a = 7, b = 5: Schritt 12 von 12. Ausführen: Das Programm ist zu Ende. Ergebnis: c = 12.");
  });

  for (const [programm, a, b, ergebnis] of [
    ["addieren", 200, 100, "c = 44"],
    ["subtrahieren", 5, 7, "c = 254"],
    ["groesser", 5, 7, "c = 7"],
    ["groesser", 9, 0, "c = 9"],
    ["groesser", 7, 7, "c = 7"],
    ["deckel", 200, 100, "c = 255"],
    ["deckel", 7, 5, "c = 12"],
    ["malnehmen", 7, 5, "p = 35"],
    ["malnehmen", 20, 13, "p = 4"],
    ["malnehmen", 9, 0, "p = 0"],
    ["malnehmen", 1, 255, "p = 255"],
  ]) {
    test(`${programm} mit ${a} und ${b}: ${ergebnis}`, async ({ page }) => {
      await stelle(page, "Programm:", programm);
      await stelle(page, "a:", a);
      await stelle(page, "b:", b);
      await druecke(page, "ans Ende");
      await expect(zustand(page)).toContainText(`a = ${a}, b = ${b}:`);
      await expect(zustand(page)).toContainText(`Ergebnis: ${ergebnis}.`);
    });
  }

  test("Befehl für Befehl: der Übertrag löst den Sprung aus", async ({ page }) => {
    await stelle(page, "Programm:", "deckel");
    await stelle(page, "a:", 200);
    await stelle(page, "b:", 100);
    await stelle(page, "Schritte:", "befehle");
    await expect(zustand(page)).toContainText("Befehl 0 von 7.");
    await druecke(page, "▶", 2);
    await expect(zustand(page)).toContainText("ADDIERE 9: 200 + 100 = 300, in 8 Bit bleiben 44. Null: 0, Übertrag: 1.");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Übertrag ist 1, also Sprung: Der Befehlszähler wird auf 5 gesetzt.");
  });

  test("die Darstellung des Speichers ändert den Schritt nicht", async ({ page }) => {
    await druecke(page, "▶", 3);
    const vorher = await zustand(page).textContent();
    await stelle(page, "Speicher:", "bits");
    await expect(zustand(page)).toHaveText(vorher);
  });
});

test.describe("24-trainer: Befehle und Register", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "24-trainer"));

  for (const stufe of ["muster", "akku", "zaehler", "schleife", "mix"]) {
    test(`Stufe ${stufe}: gezeigte Lösungen werden als richtig erkannt`, async ({ page }) => {
      await loeseAufgaben(page, stufe, 10);
    });
  }

  /** Aufgabe holen und die Texte in den code-Feldern der Frage lesen. */
  async function aufgabe(page) {
    await druecke(page, "Neue Aufgabe");
    return page.locator(".frage code").allTextContents();
  }

  test("Muster: Code und vierstellige Adresse, Schreibweise frei", async ({ page }) => {
    await stelle(page, "Stufe:", "muster");
    const CODES = { LADE: 1, SPEICHERE: 2, ADDIERE: 3, SUBTRAHIERE: 4, SPRINGE: 5, "SPRINGE WENN NULL": 6, "SPRINGE WENN ÜBERTRAG": 7 };
    for (let i = 0; i < 6; i++) {
      const befehl = (await aufgabe(page))[1];
      const [, op, adresse] = befehl.match(/^(.+) (\d+)$/);
      const muster = ((CODES[op] << 4) | Number(adresse)).toString(2);
      for (const eingabe of [muster, muster.padStart(8, "0"), muster.padStart(8, "0").replace(/(....)/, "$1 ")]) {
        await tippe(page, "Deine Antwort:", eingabe);
        await druecke(page, "Prüfen");
        await expect(page.locator(".rueckmeldung"), `${befehl}: ${eingabe}`).toHaveText("Richtig!");
      }
    }
  });

  test("Akkumulator: Lösung aus der Frage nachgerechnet", async ({ page }) => {
    await stelle(page, "Stufe:", "akku");
    for (let i = 0; i < 10; i++) {
      const texte = await aufgabe(page);
      const zellen = Object.fromEntries(texte.slice(0, 3).map((t) => t.split(": ").map(Number)));
      let stand = 0;
      for (const zeile of texte.slice(3)) {
        const [, op, zelle] = zeile.split(" ");
        if (op === "LADE") stand = zellen[zelle];
        if (op === "ADDIERE") stand += zellen[zelle];
        if (op === "SUBTRAHIERE") stand -= zellen[zelle];
        expect(stand).toBeGreaterThanOrEqual(0);
        expect(stand).toBeLessThanOrEqual(255);
      }
      expect(await trainerLoesung(page)).toBe(String(stand));
    }
  });

  test("Befehlszähler: Sprungziel oder nächste Zelle", async ({ page }) => {
    await stelle(page, "Stufe:", "zaehler");
    for (let i = 0; i < 12; i++) {
      const [von, befehl, nul, ueb] = await aufgabe(page);
      const ziel = befehl.split(" ").pop();
      const springt = befehl.includes("NULL") ? nul.endsWith("1") : befehl.includes("ÜBERTRAG") ? ueb.endsWith("1") : true;
      expect(await trainerLoesung(page), befehl).toBe(springt ? ziel : String(Number(von) + 1));
    }
  });

  test("Schleife: so oft, bis 0 erreicht ist", async ({ page }) => {
    await stelle(page, "Stufe:", "schleife");
    for (let i = 0; i < 8; i++) {
      const texte = await aufgabe(page);
      let rest = Number(texte[0].split(": ")[1]), n = 0;
      while (rest > 0) { rest -= Number(texte[1].split(": ")[1]); n++; }
      expect(rest).toBe(0);
      expect(await trainerLoesung(page)).toBe(String(n));
    }
  });
});
