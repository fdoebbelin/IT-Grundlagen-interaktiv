// Browsertests für die Schaubilder von Modul 26 „CPU, GPU und NPU“.
// Fachvertrag: tests/fachvertraege/26-cpu-gpu-npu.md

const { test, expect } = require("@playwright/test");
const { oeffne, zustand, druecke, stelle, tippe, ohneFehler, trainerLoesung, loeseAufgaben } = require("../hilfen/schaubild.js");

test.afterEach(async ({ page }) => ohneFehler(page));

test.describe("26-parallel: Kerne und Ketten", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "26-parallel"));

  test("beginnt mit 4 Kernen und braucht 3 Takte", async ({ page }) => {
    await expect(zustand(page)).toHaveText("12 unabhängige Teilaufgaben, 4 Kerne: Takt 0 von 3. 0 von 12 Teilaufgaben fertig.");
    await druecke(page, "▶");
    await expect(zustand(page)).toHaveText("12 unabhängige Teilaufgaben, 4 Kerne: Takt 1 von 3. 4 von 12 Teilaufgaben fertig.");
    await druecke(page, "▶", 2);
    await expect(zustand(page)).toContainText("Takt 3 von 3. 12 von 12 Teilaufgaben fertig.");
  });

  test("Takte je Aufgabe und Kernzahl, jede Änderung beginnt von vorn", async ({ page }) => {
    const faelle = [
      ["unabhaengig", 1, 12], ["unabhaengig", 5, 3], ["unabhaengig", 12, 1], ["unabhaengig", 16, 1],
      ["kette", 1, 12], ["kette", 16, 12],
      ["gemischt", 1, 12], ["gemischt", 4, 6], ["gemischt", 8, 5], ["gemischt", 16, 5],
    ];
    for (const [aufgabe, kerne, takte] of faelle) {
      await druecke(page, "▶");
      await stelle(page, "Aufgabe:", aufgabe);
      await stelle(page, "Kerne:", kerne);
      await expect(zustand(page), `${aufgabe}, ${kerne}`).toContainText(`, ${kerne} ${kerne === 1 ? "Kern" : "Kerne"}: Takt 0 von ${takte}. 0 von 12`);
    }
  });

  test("gemischt: erst die Kette, dann alle Kerne", async ({ page }) => {
    await stelle(page, "Aufgabe:", "gemischt");
    await druecke(page, "▶", 4);
    await expect(zustand(page)).toHaveText("erst 4 Schritte Kette, dann 8 unabhängige, 4 Kerne: Takt 4 von 6. 4 von 12 Teilaufgaben fertig.");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("8 von 12 Teilaufgaben fertig.");
  });
});

test.describe("26-simd: eine Anweisung, viele Pixel", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "26-simd"));

  test("ein Wert je Anweisung", async ({ page }) => {
    await expect(zustand(page)).toHaveText("1 Wert je Anweisung: Anweisung 0 von 8. Pixel: 10, 60, 110, 160, 200, 210, 230, 250.");
    await druecke(page, "▶");
    await expect(zustand(page)).toHaveText("1 Wert je Anweisung: Anweisung 1 von 8. Pixel: 60, 60, 110, 160, 200, 210, 230, 250.");
  });

  test("vier Werte: nach einer Anweisung ist die Hälfte fertig", async ({ page }) => {
    await stelle(page, "Werte je Anweisung:", 4);
    await druecke(page, "▶");
    await expect(zustand(page)).toHaveText("4 Werte je Anweisung: Anweisung 1 von 2. Pixel: 60, 110, 160, 210, 200, 210, 230, 250.");
  });

  test("gleiches Ergebnis bei jeder Breite", async ({ page }) => {
    for (const [breite, anweisungen] of [[1, 8], [2, 4], [4, 2], [8, 1]]) {
      await stelle(page, "Werte je Anweisung:", breite);
      await expect(zustand(page)).toContainText(`Anweisung 0 von ${anweisungen}.`);
      await druecke(page, "▶", anweisungen);
      await expect(zustand(page)).toContainText(`Anweisung ${anweisungen} von ${anweisungen}. Pixel: 60, 110, 160, 210, 250, 255, 255, 255.`);
    }
  });
});

test.describe("26-bild: ab wann lohnt sich die GPU?", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "26-bild"));

  test("mit Datentransport", async ({ page }) => {
    await expect(zustand(page)).toHaveText("16 Pixel, mit Datentransport: CPU 4 Takte, GPU 12 Takte. Schneller: CPU.");
    for (const [n, cpu, gpu, urteil] of [
      [48, 12, 12, "Gleichstand."], [64, 16, 12, "Schneller: GPU."], [128, 32, 12, "Schneller: GPU."],
      [144, 36, 16, "Schneller: GPU."], [1024, 256, 40, "Schneller: GPU."],
    ]) {
      await stelle(page, "Pixel:", n);
      await expect(zustand(page)).toHaveText(`${n} Pixel, mit Datentransport: CPU ${cpu} Takte, GPU ${gpu} Takte. ${urteil}`);
    }
  });

  test("ohne Datentransport", async ({ page }) => {
    await stelle(page, "Datentransport:", "ohne");
    for (const [n, cpu, gpu, urteil] of [[16, 4, 4, "Gleichstand."], [32, 8, 4, "Schneller: GPU."], [1024, 256, 32, "Schneller: GPU."]]) {
      await stelle(page, "Pixel:", n);
      await expect(zustand(page)).toHaveText(`${n} Pixel, ohne Datentransport: CPU ${cpu} Takte, GPU ${gpu} Takte. ${urteil}`);
    }
  });
});

test.describe("26-matrix: Multiplizieren und Addieren", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "26-matrix"));

  test("ein Rechenwerk: acht Schritte", async ({ page }) => {
    await expect(zustand(page)).toHaveText("1 Rechenwerk: Schritt 0 von 8. C = (– –; – –).");
    await druecke(page, "▶");
    await expect(zustand(page)).toHaveText("1 Rechenwerk: Schritt 1 von 8. C11: 0 + 1 · 5 = 5. C = (5 –; – –).");
    await druecke(page, "▶");
    await expect(zustand(page)).toHaveText("1 Rechenwerk: Schritt 2 von 8. C11: 5 + 2 · 7 = 19. C = (19 –; – –).");
    await druecke(page, "▶", 6);
    await expect(zustand(page)).toHaveText("1 Rechenwerk: Schritt 8 von 8. C22: 18 + 4 · 8 = 50. C = (19 22; 43 50).");
  });

  test("vier Rechenwerke: zwei Schritte", async ({ page }) => {
    await stelle(page, "Rechenwerke:", "parallel");
    await druecke(page, "▶");
    await expect(zustand(page)).toHaveText(
      "4 Rechenwerke: Schritt 1 von 2. C11: 0 + 1 · 5 = 5. C12: 0 + 1 · 6 = 6. C21: 0 + 3 · 5 = 15. C22: 0 + 3 · 6 = 18. C = (5 6; 15 18).",
    );
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Schritt 2 von 2.");
    await expect(zustand(page)).toContainText("C = (19 22; 43 50).");
  });
});

test.describe("26-wettrennen: Gesamtbild", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "26-wettrennen"));

  test("Bild mit 1024 Pixeln: Anfang, erster Schritt, Ziel", async ({ page }) => {
    await expect(zustand(page)).toHaveText("Bild schwarz-weiß, 1024 Teilaufgaben: Takt 0 von 256. Fertig: CPU 0, GPU 0, NPU nicht geeignet.");
    await druecke(page, "▶");
    await expect(zustand(page)).toHaveText("Bild schwarz-weiß, 1024 Teilaufgaben: Takt 26 von 256. Fertig: CPU 104, GPU 512, NPU nicht geeignet.");
    await druecke(page, "ans Ende");
    await expect(zustand(page)).toHaveText(
      "Bild schwarz-weiß, 1024 Teilaufgaben: Takt 256 von 256. Fertig: CPU 1024, GPU 1024, NPU nicht geeignet. " +
      "Zeit: CPU 256, GPU 40 Takte. Energie: CPU 2048, GPU 1280 Einheiten. Am schnellsten: GPU. Am sparsamsten: GPU.",
    );
  });

  test("KI-Schicht: GPU am schnellsten, NPU am sparsamsten", async ({ page }) => {
    await stelle(page, "Aufgabe:", "ki");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Takt 26 von 256. Fertig: CPU 104, GPU 512, NPU 416.");
    await druecke(page, "ans Ende");
    await expect(zustand(page)).toContainText(
      "Zeit: CPU 256, GPU 40, NPU 64 Takte. Energie: CPU 2048, GPU 1280, NPU 128 Einheiten. Am schnellsten: GPU. Am sparsamsten: NPU.",
    );
  });

  test("Kette: die CPU gewinnt, große Zahlen mit Tausenderpunkt", async ({ page }) => {
    await stelle(page, "Aufgabe:", "kette");
    await stelle(page, "Teilaufgaben:", 64);
    await druecke(page, "▶");
    await expect(zustand(page)).toHaveText("Kette, 64 Teilaufgaben: Takt 27 von 264. Fertig: CPU 27, GPU 4, NPU nicht geeignet.");
    await stelle(page, "Teilaufgaben:", 1024);
    await druecke(page, "ans Ende");
    await expect(zustand(page)).toContainText("Zeit: CPU 1024, GPU 4104 Takte. Energie: CPU 8192, GPU 131.328 Einheiten. Am schnellsten: CPU. Am sparsamsten: CPU.");
  });

  test("Gleichstand nennt alle Sieger, Fortschritt nimmt nie ab", async ({ page }) => {
    await stelle(page, "Teilaufgaben:", 256);
    await druecke(page, "ans Ende");
    await expect(zustand(page)).toContainText("Am sparsamsten: CPU und GPU.");
    await stelle(page, "Aufgabe:", "ki");
    let vorher = [0, 0, 0];
    for (let s = 1; s <= 10; s++) {
      await druecke(page, "▶");
      const m = (await zustand(page).textContent()).match(/Fertig: CPU (\d+), GPU (\d+), NPU (\d+)/).slice(1).map(Number);
      m.forEach((f, i) => expect(f).toBeGreaterThanOrEqual(vorher[i]));
      vorher = m;
    }
    expect(vorher).toEqual([256, 256, 256]);
    await expect(zustand(page)).toContainText("Am schnellsten: GPU und NPU.");
  });
});

test.describe("26-trainer", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "26-trainer"));

  for (const stufe of ["takte", "simd", "matrix", "watt", "mix"]) {
    test(`Stufe ${stufe}: gezeigte Lösungen werden als richtig erkannt`, async ({ page }) => {
      await loeseAufgaben(page, stufe, 10);
    });
  }

  test("Lösungen stimmen mit einer unabhängigen Rechnung überein", async ({ page }) => {
    const referenz = {
      takte: ([n, k, t]) => { let r = 0; for (let rest = n; rest > 0; rest -= k) r += t; return r; },
      simd: ([register, n, wert]) => { let r = 0; for (let bits = n * wert; bits > 0; bits -= register) r++; return r; },
      matrix: ([z, m, , s]) => { let r = 0; for (let i = 0; i < z * s; i++) r += m; return r; },
      watt: ([tops, w]) => tops / w,
    };
    for (const [stufe, rechne] of Object.entries(referenz)) {
      await stelle(page, "Stufe:", stufe);
      for (let i = 0; i < 6; i++) {
        await druecke(page, "Neue Aufgabe");
        const zahlen = (await page.locator(".frage code").allTextContents()).map(Number);
        const loesung = await trainerLoesung(page);
        expect(loesung, `${stufe} ${zahlen}`).toBe(String(rechne(zahlen)).replace(".", ","));
        if (await page.locator(".rechenweg").textContent().then((t) => t.includes("Rest"))) {
          await expect(page.locator(".rechenweg")).toContainText("aufgerundet");
        }
      }
    }
  });

  test("Schreibweisen: Komma, Punkt und Einheit bei „pro Watt“", async ({ page }) => {
    await stelle(page, "Stufe:", "watt");
    const loesung = await trainerLoesung(page);
    const mitStelle = loesung.includes(",") ? loesung : `${loesung},0`;
    for (const eingabe of [mitStelle, mitStelle.replace(",", "."), `${loesung} TOPS/W`]) {
      await tippe(page, "Deine Antwort:", eingabe);
      await druecke(page, "Prüfen");
      await expect(page.locator(".rueckmeldung"), eingabe).toHaveText("Richtig!");
    }
    await tippe(page, "Deine Antwort:", "abc");
    await druecke(page, "Prüfen");
    await expect(page.locator(".rueckmeldung")).not.toHaveText("Richtig!");
  });
});
