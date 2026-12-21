// Browsertests für die Schaubilder von Modul 44 „Subnetze berechnen“.
// Fachvertrag: tests/fachvertraege/44-subnetze-berechnen.md

const { test, expect } = require("@playwright/test");
const { oeffne, zustand, klicke, druecke, stelle, tippe, ohneFehler, trainerLoesung, loeseAufgaben } = require("../hilfen/schaubild.js");

const feld = (page, name) => page.getByRole("textbox", { name, exact: true });
const klickziele = (page) => page.evaluate(() => Object.keys(KLICKZIELE).sort());
const zahl = (t) => t.split(".").reduce((s, o) => s * 256 + Number(o), 0);
const text = (z) => [2 ** 24, 2 ** 16, 256, 1].map((w) => Math.floor(z / w) % 256).join(".");

test.afterEach(async ({ page }) => ohneFehler(page));

test.describe("44-borgen: aus Hostbits werden Netzbits", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "44-borgen"));

  test("Anfang und Muster 01", async ({ page }) => {
    await expect(zustand(page)).toHaveText("192.168.10.0/24, 2 geborgte Bits: 4 Subnetze /26 mit je 62 Hosts. Gewählt: 1. Subnetz 192.168.10.0/26.");
    await klicke(page, "Oktett 4 Bit 64");
    await expect(zustand(page)).toContainText("Gewählt: 2. Subnetz 192.168.10.64/26.");
  });

  test("Tabelle aus dem Fachvertrag, Regler und Auswahl setzen das Muster zurück", async ({ page }) => {
    for (const [netz, b, bits, ende] of [
      ["192.168.10.0/24", 3, ["Oktett 4 Bit 128", "Oktett 4 Bit 32"], "8 Subnetze /27 mit je 30 Hosts. Gewählt: 6. Subnetz 192.168.10.160/27."],
      ["172.16.0.0/16", 4, ["Oktett 3 Bit 32"], "16 Subnetze /20 mit je 4094 Hosts. Gewählt: 3. Subnetz 172.16.32.0/20."],
      ["10.20.0.0/22", 3, ["Oktett 3 Bit 1", "Oktett 4 Bit 128"], "8 Subnetze /25 mit je 126 Hosts. Gewählt: 4. Subnetz 10.20.1.128/25."],
    ]) {
      await stelle(page, "Ausgangsnetz:", netz);
      await stelle(page, "Geborgte Bits:", b);
      await expect(zustand(page)).toContainText("Gewählt: 1. Subnetz");
      for (const bit of bits) await klicke(page, bit);
      await expect(zustand(page)).toHaveText(`${netz}, ${b} geborgte Bits: ${ende}`);
    }
  });

  test("nur geborgte Bits sind anklickbar, 0 und 6 Bits", async ({ page }) => {
    expect(await klickziele(page)).toEqual(["Oktett 4 Bit 128", "Oktett 4 Bit 64"]);
    // Klick auf das Hostbit rechts daneben ändert nichts
    const p = await page.evaluate(() => KLICKZIELE["Oktett 4 Bit 64"]);
    const box = await page.locator("canvas").boundingBox();
    await page.mouse.click(box.x + p.x + 16, box.y + p.y);
    await expect(zustand(page)).toContainText("Gewählt: 1. Subnetz 192.168.10.0/26.");
    await stelle(page, "Geborgte Bits:", 0);
    await expect(zustand(page)).toHaveText("192.168.10.0/24, 0 geborgte Bits: 1 Subnetze /24 mit je 254 Hosts. Gewählt: 1. Subnetz 192.168.10.0/24.");
    expect(await klickziele(page)).toEqual([]);
    await stelle(page, "Geborgte Bits:", 6);
    await expect(zustand(page)).toContainText("64 Subnetze /30 mit je 2 Hosts.");
  });
});

test.describe("44-bedarf: Subnetze und Hosts", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "44-bedarf"));

  test("Anfang und Tabelle aus dem Fachvertrag", async ({ page }) => {
    await expect(zustand(page)).toHaveText("192.168.10.0/24: 5 Subnetze brauchen 3 Bits, 25 Hosts brauchen 5 Bits, vorhanden 8. Passt: /27.");
    for (const [netz, s, h, b, hb, da, urteil] of [
      ["192.168.10.0/24", 5, 31, 3, 6, 8, "Passt nicht: 1 Bits fehlen."],
      ["192.168.10.0/24", 3, 20, 2, 5, 8, "Passt: /26 bis /27."],
      ["192.168.10.0/24", 4, 62, 2, 6, 8, "Passt: /26."],
      ["192.168.10.0/24", 4, 63, 2, 7, 8, "Passt nicht: 1 Bits fehlen."],
      ["172.16.0.0/16", 200, 200, 8, 8, 16, "Passt: /24."],
    ]) {
      await stelle(page, "Ausgangsnetz:", netz);
      await feld(page, "Subnetze:").fill(String(s));
      await feld(page, "Hosts je Subnetz:").fill(String(h));
      await expect(zustand(page)).toHaveText(`${netz}: ${s} Subnetze brauchen ${b} Bits, ${h} Hosts brauchen ${hb} Bits, vorhanden ${da}. ${urteil}`);
    }
  });

  test("Ränder und Fehleingaben", async ({ page }) => {
    await feld(page, "Subnetze:").fill("65.536");
    await feld(page, "Hosts je Subnetz:").fill("65534");
    await expect(zustand(page)).toContainText("65.536 Subnetze brauchen 16 Bits, 65.534 Hosts brauchen 16 Bits, vorhanden 8. Passt nicht: 24 Bits fehlen.");
    for (const t of ["abc", "0", "-3", "2,5", "65537"]) {
      await feld(page, "Subnetze:").fill(t);
      await expect(zustand(page)).toContainText("65.536 Subnetze brauchen 16 Bits");
      await expect(zustand(page)).toContainText("Hinweis: Subnetze: Bitte eine ganze Zahl von 1 bis 65.536 eingeben.");
    }
    await feld(page, "Subnetze:").fill("");
    await expect(zustand(page)).not.toContainText("Hinweis");
    await feld(page, "Hosts je Subnetz:").fill("65535");
    await expect(zustand(page)).toContainText("von 1 bis 65.534 eingeben.");
  });
});

test("44-schrittweite: Tabelle aus dem Fachvertrag und Fehleingabe", async ({ page }) => {
  await oeffne(page, "44-schrittweite");
  for (const [a, n, i, maske, s, okt, von, bis, netz] of [
    ["192.168.10.77", 26, 4, 192, 64, 77, 64, 127, "192.168.10.64"],
    ["192.168.10.77", 28, 4, 240, 16, 77, 64, 79, "192.168.10.64"],
    ["172.16.45.200", 20, 3, 240, 16, 45, 32, 47, "172.16.32.0"],
    ["192.168.10.77", 24, 3, 255, 1, 10, 10, 10, "192.168.10.0"],
    ["10.77.3.4", 10, 2, 192, 64, 77, 64, 127, "10.64.0.0"],
  ]) {
    await feld(page, "Adresse:").fill(a);
    await stelle(page, "Präfixlänge:", n);
    await expect(zustand(page)).toHaveText(`${a}/${n}: Oktett ${i}, Schrittweite 256 − ${maske} = ${s}. ${okt} liegt in ${von} bis ${bis}. Netz ${netz}.`);
  }
  await feld(page, "Adresse:").fill("abc");
  await expect(zustand(page)).toContainText("Netz 10.64.0.0. Hinweis: „abc“ ist keine IPv4-Adresse");
});

test.describe("44-tabelle: Zeile für Zeile", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "44-tabelle"));

  test("Zeilen aus dem Fachvertrag, jede Änderung beginnt von vorn", async ({ page }) => {
    await expect(zustand(page)).toHaveText("192.168.10.0/24 in 4 Subnetze /26: Schritt 0 von 4.");
    await druecke(page, "▶", 2);
    await expect(zustand(page)).toHaveText("192.168.10.0/24 in 4 Subnetze /26: Schritt 2 von 4. Subnetz 2: Netz 192.168.10.64, Hosts 192.168.10.65 bis 192.168.10.126, Broadcast 192.168.10.127.");
    await stelle(page, "Geborgte Bits:", 3);
    await expect(zustand(page)).toHaveText("192.168.10.0/24 in 8 Subnetze /27: Schritt 0 von 8.");
    await druecke(page, "▶");
    await stelle(page, "Ausgangsnetz:", "172.16.0.0/16");
    await expect(zustand(page)).toHaveText("172.16.0.0/16 in 8 Subnetze /19: Schritt 0 von 8.");
    await druecke(page, "▶", 3);
    await expect(zustand(page)).toContainText("Subnetz 3: Netz 172.16.64.0, Hosts 172.16.64.1 bis 172.16.95.254, Broadcast 172.16.95.255.");
    await stelle(page, "Ausgangsnetz:", "10.20.0.0/22");
    await druecke(page, "▶", 3);
    await expect(zustand(page)).toContainText("Subnetz 3: Netz 10.20.1.0, Hosts 10.20.1.1 bis 10.20.1.126, Broadcast 10.20.1.127.");
  });

  test("jede Netzadresse folgt auf die vorige Broadcastadresse, das Ende stimmt", async ({ page }) => {
    for (const [basis, b, ende] of [["192.168.10.0/24", 4, "192.168.10.255"], ["10.20.0.0/22", 4, "10.20.3.255"], ["172.16.0.0/16", 1, "172.16.255.255"]]) {
      await stelle(page, "Ausgangsnetz:", basis);
      await stelle(page, "Geborgte Bits:", b);
      let vorher = zahl(basis.split("/")[0]) - 1;
      for (let k = 1; k <= 2 ** b; k++) {
        await druecke(page, "▶");
        const [, netz, bc] = (await zustand(page).textContent()).match(/Netz ([\d.]+), .*Broadcast ([\d.]+)\./);
        expect(zahl(netz)).toBe(vorher + 1);
        vorher = zahl(bc);
      }
      expect(text(vorher)).toBe(ende);
    }
  });
});

test.describe("44-vlsm: größtes zuerst", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "44-vlsm"));

  test("beide Reihenfolgen", async ({ page }) => {
    await expect(zustand(page)).toHaveText("Schritt 0 von 4.");
    await druecke(page, "▶", 4);
    await expect(zustand(page)).toHaveText("Schritt 4 von 4. Büro: 192.168.10.0/25. Werkstatt: 192.168.10.128/26. Verwaltung: 192.168.10.192/27. Routerverbindung: 192.168.10.224/30.");
    await stelle(page, "Reihenfolge:", "liste");
    await expect(zustand(page)).toHaveText("Schritt 0 von 4.");
    await druecke(page, "▶", 4);
    await expect(zustand(page)).toHaveText("Schritt 4 von 4. Verwaltung: 192.168.10.0/27. Büro: 192.168.10.128/25. Routerverbindung: kein Platz. Werkstatt: kein Platz.");
  });

  test("Grenzfälle beim Bedarf", async ({ page }) => {
    for (const [hosts, m] of [[30, 27], [31, 26], [62, 26], [63, 25]]) {
      await stelle(page, "Werkstatt:", hosts);
      await expect(zustand(page)).toHaveText("Schritt 0 von 4.");
      await druecke(page, "▶", 4);
      await expect(zustand(page)).toHaveText(new RegExp(`Werkstatt: [\\d.]+/${m}\\.`));
    }
    for (const name of ["Verwaltung:", "Büro:", "Routerverbindung:", "Werkstatt:"]) await stelle(page, name, 126);
    await druecke(page, "▶", 4);
    await expect(zustand(page)).toHaveText("Schritt 4 von 4. Verwaltung: 192.168.10.0/25. Büro: 192.168.10.128/25. Routerverbindung: kein Platz. Werkstatt: kein Platz.");
  });
});

test.describe("44-gesamtbild: der Subnetz-Planer", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "44-gesamtbild"));
  const GANZ = "1 Subnetze: 192.168.10.0/24. Gewählt: 192.168.10.0/24, Hosts 192.168.10.1 bis 192.168.10.254, Broadcast 192.168.10.255, 254 Hosts.";

  test("der Plan aus 44-vlsm in sechs Teilungen", async ({ page }) => {
    await expect(zustand(page)).toHaveText(GANZ);
    await druecke(page, "Teilen");
    await expect(zustand(page)).toHaveText("2 Subnetze: 192.168.10.0/25, 192.168.10.128/25. Gewählt: 192.168.10.0/25, Hosts 192.168.10.1 bis 192.168.10.126, Broadcast 192.168.10.127, 126 Hosts.");
    for (const ziel of ["128/25", "192/26", "224/27"]) {
      await klicke(page, `Subnetz 192.168.10.${ziel}`);
      await druecke(page, "Teilen");
    }
    await druecke(page, "Teilen", 2);
    await expect(zustand(page)).toContainText("7 Subnetze: " + ["0/25", "128/26", "192/27", "224/30", "228/30", "232/29", "240/28"].map((x) => `192.168.10.${x}`).join(", ") + ". Gewählt: 192.168.10.224/30,");
    expect(await klickziele(page)).toHaveLength(7);
    await druecke(page, "Teilen");
    await expect(zustand(page)).toContainText("7 Subnetze:");
    await expect(zustand(page)).toContainText("Hinweis: Kleiner geht es hier nicht.");
  });

  test("Zusammenfassen: von beiden Hälften aus, sonst mit Hinweis", async ({ page }) => {
    await druecke(page, "Zusammenfassen");
    await expect(zustand(page)).toHaveText(`${GANZ} Hinweis: Das ist schon das ganze Netz.`);
    await druecke(page, "Teilen");
    await klicke(page, "Subnetz 192.168.10.128/25");
    await druecke(page, "Zusammenfassen");
    await expect(zustand(page)).toHaveText(GANZ);
    await druecke(page, "Teilen", 2);
    await klicke(page, "Subnetz 192.168.10.128/25");
    await druecke(page, "Zusammenfassen");
    await expect(zustand(page)).toContainText("3 Subnetze:");
    await expect(zustand(page)).toContainText("Hinweis: Fasse zuerst die andere Hälfte zusammen.");
    // .64/26 und .128/25 sind Nachbarn, aber keine Hälften: .64 gehört zu .0
    await klicke(page, "Subnetz 192.168.10.64/26");
    await druecke(page, "Zusammenfassen");
    await expect(zustand(page)).toContainText("2 Subnetze: 192.168.10.0/25, 192.168.10.128/25. Gewählt: 192.168.10.0/25,");
  });

  test("höchstens 16 Subnetze, nächstes Subnetz läuft im Kreis, Von vorn, andere Netze", async ({ page }) => {
    for (const n of [24, 25, 26, 27]) {
      for (let i = 0; i < 2 ** (n - 24); i++) {
        await klicke(page, `Subnetz 192.168.10.${i * 2 ** (32 - n)}/${n}`);
        await druecke(page, "Teilen");
      }
    }
    await expect(zustand(page)).toContainText("16 Subnetze:");
    await druecke(page, "Teilen");
    await expect(zustand(page)).toContainText("16 Subnetze:");
    await expect(zustand(page)).toContainText("Hinweis: Mehr als 16 Subnetze zeigt der Planer nicht.");
    await expect(zustand(page)).toContainText("Gewählt: 192.168.10.224/28");
    await druecke(page, "nächstes Subnetz");
    await expect(zustand(page)).toContainText("Gewählt: 192.168.10.240/28");
    await druecke(page, "nächstes Subnetz");
    await expect(zustand(page)).toContainText("Gewählt: 192.168.10.0/28");
    await druecke(page, "Von vorn");
    await expect(zustand(page)).toHaveText(GANZ);
    await stelle(page, "Ausgangsnetz:", "172.16.0.0/16");
    await expect(zustand(page)).toContainText("1 Subnetze: 172.16.0.0/16.");
    await expect(zustand(page)).toContainText("65.534 Hosts.");
    await druecke(page, "Teilen", 7);
    await expect(zustand(page)).toContainText("Gewählt: 172.16.0.0/22,");
    await expect(zustand(page)).toContainText("Hinweis: Kleiner geht es hier nicht.");
  });
});

test.describe("44-trainer", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "44-trainer"));

  const codes = async (page) => page.locator(".frage code").allTextContents();
  const antworte = async (page, eingabe) => {
    await tippe(page, "Deine Antwort:", eingabe);
    await druecke(page, "Prüfen");
    return page.locator(".rueckmeldung");
  };

  for (const stufe of ["anzahl", "praefix", "hosts", "schritt", "subnetz", "vlsm", "mix"]) {
    test(`Stufe ${stufe}: gezeigte Lösungen werden als richtig erkannt`, async ({ page }) => {
      await loeseAufgaben(page, stufe, 10);
    });
  }

  // Referenz ohne rechnen.js: durchzählen statt Formeln
  const groesse = (n) => 2 ** (32 - n);
  const teile = (c) => { const [a, n] = c.split("/"); return [zahl(a), Number(n)]; };
  const kleinstes = (hosts) => { let m = 30; while (groesse(m) - 2 < hosts) m--; return m; };
  const referenz = {
    anzahl: ([netz, m]) => String(groesse(teile(netz)[1]) / groesse(m.slice(1))),
    praefix: ([netz, k]) => { const n = teile(netz)[1]; let m = n; while (groesse(n) / groesse(m) < Number(k)) m++; return `/${m}`; },
    hosts: ([x]) => `/${kleinstes(Number(x.replace(/\./g, "")))}`,
    schritt: ([m]) => { let g = groesse(m.slice(1)); while (g >= 256) g /= 256; return String(g); },
    subnetz: ([netz, m, k]) => text(teile(netz)[0] + (parseInt(k, 10) - 1) * groesse(m.slice(1))),
    vlsm: ([netz, a, b, c, gesucht], frage) => {
      const bereiche = [a, b, c].map((h) => ({ name: frage.split(` ${h} Hosts`)[0].split(/[,:] /).pop(), g: groesse(kleinstes(Number(h))) }));
      let ab = teile(netz)[0];
      for (const e of bereiche.sort((x, y) => y.g - x.g)) {
        if (e.name === gesucht) return text(ab);
        ab += e.g;
      }
    },
  };

  for (const [stufe, rechne] of Object.entries(referenz)) {
    test(`Stufe ${stufe}: Lösungen stimmen mit der Referenz überein`, async ({ page }) => {
      await stelle(page, "Stufe:", stufe);
      for (let i = 0; i < 20; i++) {
        await druecke(page, "Neue Aufgabe");
        const c = await codes(page), frage = await page.locator(".frage").textContent();
        expect(await trainerLoesung(page), frage).toBe(rechne(c, frage));
        if (c[0].includes(".") && c[0].includes("/")) {
          const [a, n] = teile(c[0]);
          expect(c[0]).toMatch(/^(10\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.)/);
          expect(a % groesse(n), "Ausgangsnetz ist eine Netzadresse").toBe(0);
          expect(n).toBeGreaterThanOrEqual(16);
          expect(n).toBeLessThanOrEqual(24);
        }
      }
    });
  }

  test("Schreibweisen", async ({ page }) => {
    await stelle(page, "Stufe:", "subnetz");
    const m = (await codes(page))[1].slice(1);
    await expect(await antworte(page, "010.0.0.0")).toHaveText("Bitte ohne führende Nullen schreiben.");
    await expect(page.locator(".stand")).toHaveText("");
    const netz = await trainerLoesung(page);
    await expect(await antworte(page, `${netz}/${m}`)).toHaveText("Richtig!");
    await expect(await antworte(page, `${netz}/${m - 1}`)).toContainText("Noch nicht.");
    await expect(await antworte(page, "abc")).toContainText("Noch nicht.");
    await stelle(page, "Stufe:", "praefix");
    const praefix = await trainerLoesung(page);
    await expect(await antworte(page, praefix.slice(1))).toHaveText("Richtig!");
    await expect(await antworte(page, praefix)).toHaveText("Richtig!");
  });
});
