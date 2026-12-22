// Browsertests für die gebaute Kursseite (GitHub Pages): Startseite, Module in Voici,
// Rückweg zur Startseite und JupyterLab.
// Fachvertrag: tests/fachvertraege/kursseite.md
//
// Voraussetzung: Die Seite ist gebaut, aus dem Kursordner mit
//   uv run --group lite --group pruefen python werkzeuge/lite_bauen.py
// Ohne _site/ werden diese Tests übersprungen und nicht als Fehler gezählt.
//
// Achtung: Voici lädt beim ersten Öffnen Python (Pyodide) in den Browser.
// Ein Modul braucht deshalb 10 bis 60 Sekunden, bis alle Schaubilder stehen.

const fs = require("node:fs");
const path = require("node:path");
const { test, expect } = require("@playwright/test");

const KURS = path.resolve(__dirname, "../..");
const SEITE = path.join(KURS, "_site");
const GITHUB = "https://github.com/fdoebbelin/IT-Grundlagen-interaktiv";
const MODULE = fs
  .readdirSync(KURS)
  .filter((datei) => /^\d\d .+\.md$/.test(datei))
  .sort()
  .map((datei) => {
    const text = fs.readFileSync(path.join(KURS, datei), "utf-8");
    return {
      nr: datei.slice(0, 2),
      titel: datei.slice(3, -3),
      schaubilder: (text.match(/^%schaubild /gm) ?? []).length,
    };
  });

test.skip(!fs.existsSync(path.join(SEITE, "index.html")), "Kursseite nicht gebaut: uv run --group lite --group pruefen python werkzeuge/lite_bauen.py");

/** Liest die verlangte Zahl aus „Stell die Zahl z ein.“ */
async function zielZahl(page) {
  await expect(page.locator("#aufgabe")).toHaveText(/^Stell die Zahl \d+ ein\.$/);
  return Number((await page.locator("#aufgabe").textContent()).match(/\d+/)[0]);
}

/** Sammelt JavaScript-Ausnahmen einer Seite. */
function fehlerSammeln(page) {
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e).slice(0, 200)));
  return fehler;
}

test.describe("Startseite", () => {
  test.beforeEach(async ({ page }) => {
    page.fehler = fehlerSammeln(page);
    await page.goto("/seite/index.html");
  });
  test.afterEach(async ({ page }) => expect(page.fehler).toEqual([]));

  test("nennt Kurs, Startknopf und Zahl der fertigen Module", async ({ page }) => {
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: /Mit Modul \d\d starten/ })).toBeVisible();
    await expect(page.locator(".kopf .stand")).toContainText(`${MODULE.length} von`);
  });

  test("die Lernkarte verlinkt jedes fertige Modul mit Vorschaubild", async ({ page }) => {
    for (const modul of MODULE) {
      const karte = page.locator("ul.fertig a").filter({ has: page.locator(".nr", { hasText: modul.nr }) });
      await expect(karte, `Karte für Modul ${modul.nr}`).toHaveCount(1);
      await expect(karte.locator(".name")).toHaveText(modul.titel);
      await expect(karte.locator("img")).toHaveJSProperty("complete", true);
      expect(await karte.locator("img").evaluate((bild) => bild.naturalWidth)).toBeGreaterThan(0);
    }
    await expect(page.locator("ul.fertig a")).toHaveCount(MODULE.length);
  });

  test("das Byte zählt von selbst und hört beim ersten Klick auf", async ({ page }) => {
    const dezimal = page.locator("#dezimal");
    await expect(dezimal).not.toHaveText("0", { timeout: 3_000 });
    await page.getByRole("button", { name: "Bit für 1", exact: true }).click();
    const stand = await dezimal.textContent();
    await page.waitForTimeout(1_000);
    await expect(dezimal).toHaveText(stand);
    const ziel = await zielZahl(page);
    expect(ziel).toBeGreaterThanOrEqual(1);
    expect(ziel).toBeLessThanOrEqual(255);
    expect(ziel, "nie die gerade eingestellte Zahl").not.toBe(Number(stand));
  });

  test("Byte-Aufgaben mit Zufallszahlen lassen sich lösen, die nächste ist eine andere", async ({ page }) => {
    await page.getByRole("button", { name: "Bit für 1", exact: true }).click();
    let vorige = null;
    for (let runde = 0; runde < 3; runde++) {
      const ziel = await zielZahl(page);
      if (vorige !== null) expect(ziel, "neue Aufgabe").not.toBe(vorige);
      // Lampen nach der Binärdarstellung aus der eingebauten Umrechnung schalten
      const bits = ziel.toString(2).padStart(8, "0");
      for (let stelle = 0; stelle < 8; stelle++) {
        const lampe = page.getByRole("button", { name: `Bit für ${2 ** stelle}`, exact: true });
        const soll = bits[7 - stelle] === "1";
        if (((await lampe.getAttribute("aria-pressed")) === "true") !== soll) await lampe.click();
      }
      await expect(page.locator("#dezimal")).toHaveText(String(ziel));
      await expect(page.locator("#binaer")).toHaveText(`${bits.slice(0, 4)} ${bits.slice(4)}₂`);
      const teile = [...bits].map((b, i) => (b === "1" ? 2 ** (7 - i) : 0)).filter(Boolean);
      const zerlegung = teile.length > 1 ? ` = ${teile.join(" + ")}` : "";
      await expect(page.locator("#aufgabe")).toContainText(`Geschafft: ${ziel}${zerlegung}.`);
      await page.getByRole("button", { name: "Nächste Zahl" }).click();
      vorige = ziel;
    }
  });

  test("„Mitmachen“ verlinkt Leitfaden, Fehlermeldung und Vorschlag auf GitHub", async ({ page }) => {
    const mitmachen = page.getByRole("region", { name: "Mitmachen" });
    await expect(mitmachen.getByRole("link", { name: "Rückmeldung geben" })).toHaveAttribute("href", `${GITHUB}/blob/main/MITMACHEN.md`);
    await expect(mitmachen.getByRole("link", { name: "Fehler melden" })).toHaveAttribute("href", `${GITHUB}/issues/new?template=3-fehler.yml`);
    await expect(mitmachen.getByRole("link", { name: "Vorschlag machen" })).toHaveAttribute("href", `${GITHUB}/issues/new?template=4-vorschlag.yml`);
  });
});

test.describe("Module in Voici", () => {
  for (const modul of MODULE) {
    test(`Modul ${modul.nr}: alle ${modul.schaubilder} Schaubilder erscheinen, kein Code ist zu sehen`, async ({ page }) => {
      const fehler = fehlerSammeln(page);
      await page.goto("/seite/index.html");
      await page.locator("ul.fertig a").filter({ has: page.locator(".nr", { hasText: modul.nr }) }).click();
      await expect(page.locator("h1").first()).toContainText(`${modul.nr} ${modul.titel}`, { timeout: 60_000 });
      // Jedes Schaubild ist ein eigenes iframe. Python muss erst laden, daher viel Geduld.
      await expect(page.locator("iframe.schaubild")).toHaveCount(modul.schaubilder, { timeout: 90_000 });
      // Im Schaubild selbst: Leinwand oder Trainer, keine rote Fehlerzeile
      for (const rahmen of await page.locator("iframe.schaubild").all()) {
        const innen = rahmen.contentFrame();
        await expect(innen.locator("canvas, .trainer").first()).toBeAttached({ timeout: 30_000 });
        await expect(innen.locator("#fehler .fehler")).toHaveCount(0);
      }
      await expect(page.locator(".jp-InputArea-editor:visible")).toHaveCount(0);
      await expect(page.locator('[data-mime-type*="error"], [data-mime-type*="stderr"]')).toHaveCount(0);
      expect(fehler).toEqual([]);
    });
  }

  test("„← Alle Module“ führt zurück zur Startseite", async ({ page }) => {
    await page.goto("/seite/index.html");
    await page.locator("ul.fertig a").first().click();
    await page.getByRole("link", { name: "← Alle Module" }).click();
    await expect(page).toHaveURL(/\/seite\/index\.html$/);
    await expect(page.locator("ul.fertig").first()).toBeVisible();
  });

  test("„Fehler melden“ öffnet die Vorlage mit der Modulnummer im Titel", async ({ page }) => {
    const modul = MODULE.at(-1);
    await page.goto("/seite/index.html");
    await page.locator("ul.fertig a").filter({ has: page.locator(".nr", { hasText: modul.nr }) }).click();
    const ziel = new URL(await page.getByRole("link", { name: "Fehler melden" }).getAttribute("href"));
    expect(`${ziel.origin}${ziel.pathname}`).toBe(`${GITHUB}/issues/new`);
    expect(ziel.searchParams.get("template")).toBe("3-fehler.yml");
    expect(ziel.searchParams.get("title")).toBe(`[Fehler] Modul ${modul.nr}: `);
    await expect(page.getByRole("link", { name: "Rückmeldung geben" })).toHaveAttribute("href", `${GITHUB}/blob/main/MITMACHEN.md`);
  });

  test("Lösungen sind eingeklappt und lassen sich aufklappen", async ({ page }) => {
    const modul = MODULE.find((m) => m.nr !== "00") ?? MODULE[0];
    await page.goto("/seite/index.html");
    await page.locator("ul.fertig a").filter({ has: page.locator(".nr", { hasText: modul.nr }) }).click();
    const loesung = page.locator("details").first();
    await expect(loesung).toBeAttached({ timeout: 60_000 });
    await expect(loesung).not.toHaveAttribute("open");
    await loesung.locator("summary").click();
    await expect(loesung).toHaveAttribute("open");
  });
});

/** Farbe [r, g, b] eines Bildpunkts, wie er auf dem Bildschirm erscheint. */
async function bildpunkt(page, x, y) {
  const bild = (await page.screenshot({ clip: { x, y, width: 1, height: 1 } })).toString("base64");
  return page.evaluate(async (daten) => {
    const img = new Image();
    img.src = `data:image/png;base64,${daten}`;
    await img.decode();
    const c = document.createElement("canvas").getContext("2d");
    c.drawImage(img, 0, 0);
    return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3);
  }, bild);
}

test.describe("Warme Farben", () => {
  const schalter = (page) => page.getByRole("button", { name: "Warme Farben" });

  test("der Umschalter färbt die Startseite, die Wahl bleibt und lässt sich zurücknehmen", async ({ page }) => {
    await page.goto("/seite/index.html");
    await expect(schalter(page)).toHaveAttribute("aria-pressed", "false");
    const hell = await bildpunkt(page, 5, 700);
    expect(hell[0] - hell[2], "ohne Wahl neutral").toBeLessThan(10);
    await schalter(page).click();
    await expect(schalter(page)).toHaveAttribute("aria-pressed", "true");
    const warm = await bildpunkt(page, 5, 700);
    expect(warm[0] - warm[2], "warm: deutlich weniger Blau").toBeGreaterThan(25);
    await page.reload();
    await expect(schalter(page)).toHaveAttribute("aria-pressed", "true");
    await schalter(page).click();
    await page.reload();
    await expect(schalter(page)).toHaveAttribute("aria-pressed", "false");
    expect(await bildpunkt(page, 5, 700)).toEqual(hell);
  });

  test("die Wahl gilt auf der Modulseite, auch für die Schaubilder", async ({ page }) => {
    await page.goto("/seite/index.html");
    await schalter(page).click();
    await page.locator("ul.fertig a").first().click();
    await expect(schalter(page)).toHaveAttribute("aria-pressed", "true");
    const rahmen = page.locator("iframe.schaubild").first();
    await expect(rahmen.contentFrame().locator("canvas")).toBeVisible({ timeout: 90_000 });
    await rahmen.scrollIntoViewIfNeeded();
    const leinwand = await rahmen.contentFrame().locator("canvas").boundingBox();
    // Der Filter darf Klicks nicht abfangen und färbt die Ecke der Leinwand.
    const punkt = [Math.round(leinwand.x + 12), Math.round(leinwand.y + 12)];
    const warm = await bildpunkt(page, ...punkt);
    expect(warm[0] - warm[2]).toBeGreaterThan(25);
    await schalter(page).click();
    const hell = await bildpunkt(page, ...punkt);
    expect(hell[0] - hell[2]).toBeLessThan(10);
  });

  test("die Kopfleiste passt mit dem Umschalter auf ein schmales Handy", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto("/seite/index.html");
    await page.locator("ul.fertig a").first().click();
    const box = await schalter(page).boundingBox();
    expect(box.x + box.width).toBeLessThanOrEqual(360);
    const leiste = page.locator(".kursnavi");
    expect(await leiste.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
  });
});

test("JupyterLab öffnet ein Modul mit Code", async ({ page }) => {
  const fehler = fehlerSammeln(page);
  await page.goto("/seite/index.html");
  await page.getByRole("link", { name: "in JupyterLab mit Code" }).click();
  await expect(page.locator(".jp-Notebook")).toBeVisible({ timeout: 90_000 });
  await expect(page.locator(".jp-Cell").first()).toBeVisible();
  expect(fehler).toEqual([]);
});
