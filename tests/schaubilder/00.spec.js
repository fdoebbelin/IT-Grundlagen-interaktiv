// Browsertests für die Schaubilder von Modul 00 „So funktioniert dieser Kurs“.
// Fachvertrag: tests/fachvertraege/00-so-funktioniert-dieser-kurs.md
//
// Jeder Test öffnet ein Schaubild als eigene Seite, bedient es wie eine Person
// (klicken, Regler ziehen, tippen) und prüft dann den beschriebenen Zustand.

const { test, expect } = require("@playwright/test");
const { oeffne, zustand, klicke, druecke, stelle, tippe, ohneFehler, trainerLoesung } = require("../hilfen/schaubild.js");

test.afterEach(async ({ page }) => ohneFehler(page));

test.describe("00-lampen: Lampen, Regler und Knöpfe", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "00-lampen"));

  test("startet mit fünf dunklen Lampen", async ({ page }) => {
    await expect(zustand(page)).toHaveText("Es leuchten 0 von 5 Lampen.");
  });

  test("ein Klick schaltet eine Lampe an, ein zweiter wieder aus", async ({ page }) => {
    await klicke(page, "Lampe 2");
    await expect(zustand(page)).toHaveText("Es leuchten 1 von 5 Lampen.");
    await klicke(page, "Lampe 2");
    await expect(zustand(page)).toHaveText("Es leuchten 0 von 5 Lampen.");
  });

  test("„Alle an“ und „Alle aus“ schalten alle Lampen", async ({ page }) => {
    await druecke(page, "Alle an");
    await expect(zustand(page)).toHaveText("Es leuchten 5 von 5 Lampen.");
    await druecke(page, "Alle aus");
    await expect(zustand(page)).toHaveText("Es leuchten 0 von 5 Lampen.");
  });

  test("der Regler stellt 1 bis 8 Lampen ein", async ({ page }) => {
    await stelle(page, "Anzahl Lampen:", 8);
    await expect(zustand(page)).toHaveText("Es leuchten 0 von 8 Lampen.");
    await expect(page.getByText("8", { exact: true })).toBeVisible(); // Anzeige neben dem Regler
    await klicke(page, "Lampe 8");
    await expect(zustand(page)).toHaveText("Es leuchten 1 von 8 Lampen.");
    await stelle(page, "Anzahl Lampen:", 1);
    await expect(zustand(page)).toHaveText("Es leuchten 0 von 1 Lampen.");
  });

  test("Übung 1: Bei sechs Lampen leuchtet nach drei Klicks die Hälfte", async ({ page }) => {
    await stelle(page, "Anzahl Lampen:", 6);
    for (const lampe of ["Lampe 1", "Lampe 3", "Lampe 6"]) await klicke(page, lampe);
    await expect(zustand(page)).toHaveText("Es leuchten 3 von 6 Lampen.");
  });
});

test.describe("00-eva: Eingabe, Verarbeitung, Ausgabe als Ablauf", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "00-eva"));

  test("▶ führt durch die drei Schritte", async ({ page }) => {
    await expect(zustand(page)).toContainText("Schritt 0 von 3. Alles ruht.");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Schritt 1 von 3. Eingabe:");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Schritt 2 von 3. Verarbeitung:");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Schritt 3 von 3. Ausgabe: Die Lampe leuchtet.");
    await expect(page.getByText("Schritt 3 von 3", { exact: true })).toBeVisible(); // Anzeige in der Leiste
  });

  test("nach dem letzten Schritt geht es nicht weiter, ◀ und ⏮ gehen zurück", async ({ page }) => {
    await druecke(page, "▶", 5);
    await expect(zustand(page)).toContainText("Schritt 3 von 3.");
    await druecke(page, "◀");
    await expect(zustand(page)).toContainText("Schritt 2 von 3.");
    await druecke(page, "⏮");
    await expect(zustand(page)).toContainText("Schritt 0 von 3.");
  });

  test("„abspielen“ läuft von selbst bis zum Ende", async ({ page }) => {
    await stelle(page, "Tempo", 5);
    await druecke(page, "▶▶ abspielen");
    await expect(page.getByRole("button", { name: "⏸ anhalten" })).toBeVisible();
    await expect(zustand(page)).toContainText("Schritt 3 von 3.", { timeout: 5_000 });
    await expect(page.getByRole("button", { name: "▶▶ abspielen" })).toBeVisible();
  });
});

test.describe("00-trainer: Probe-Trainer", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "00-trainer"));

  test("stellt eine Frage nach Wochen und Tagen", async ({ page }) => {
    await expect(page.locator(".frage")).toContainText(/Wie viele Tage haben \d+ Wochen\?/);
  });

  test("eine falsche Antwort wird erkannt", async ({ page }) => {
    await tippe(page, "Deine Antwort:", "abc");
    await druecke(page, "Prüfen");
    await expect(page.locator(".rueckmeldung")).toContainText("Noch nicht.");
    await expect(page.locator(".stand")).toHaveText("0 von 1 Aufgaben richtig");
  });

  test("ohne Eingabe bittet er um eine Antwort und zählt nichts", async ({ page }) => {
    await druecke(page, "Prüfen");
    await expect(page.locator(".rueckmeldung")).toHaveText("Gib zuerst eine Antwort ein.");
    await expect(page.locator(".stand")).toHaveText("");
  });

  test("die gezeigte Lösung stimmt mit der Rechnung in der Frage überein", async ({ page }) => {
    const wochen = Number((await page.locator(".frage strong").textContent()).trim());
    expect(await trainerLoesung(page)).toBe(String(wochen * 7));
    await expect(page.locator(".rechenweg")).toContainText(`${wochen} · 7 = ${wochen * 7}`);
  });

  for (const stufe of ["leicht", "schwer"]) {
    test(`Stufe „${stufe}“: die Lösung wird als richtig erkannt (10 Aufgaben)`, async ({ page }) => {
      await stelle(page, "Stufe:", stufe);
      for (let i = 0; i < 10; i++) {
        await druecke(page, "Neue Aufgabe");
        await tippe(page, "Deine Antwort:", await trainerLoesung(page));
        await druecke(page, "Prüfen");
        await expect(page.locator(".rueckmeldung")).toHaveText("Richtig!");
      }
      // Wer den Rechenweg ansieht, bekommt die Aufgabe nicht als richtig gezählt.
      await expect(page.locator(".stand")).toHaveText("0 von 10 Aufgaben richtig");
    });
  }

  test("richtig ohne Rechenweg zählt als richtig, auch mit Leerzeichen", async ({ page }) => {
    const wochen = Number((await page.locator(".frage strong").textContent()).trim());
    await tippe(page, "Deine Antwort:", ` ${wochen * 7} `);
    await page.getByRole("textbox", { name: "Deine Antwort:" }).press("Enter");
    await expect(page.locator(".rueckmeldung")).toHaveText("Richtig!");
    await expect(page.locator(".stand")).toHaveText("1 von 1 Aufgaben richtig");
  });
});
