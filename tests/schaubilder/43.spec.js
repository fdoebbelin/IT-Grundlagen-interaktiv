// Browsertests für die Schaubilder von Modul 43 „IPv4-Adressen“.
// Fachvertrag: tests/fachvertraege/43-ipv4-adressen.md

const { test, expect } = require("@playwright/test");
const { oeffne, zustand, klicke, druecke, stelle, tippe, ohneFehler, trainerLoesung, loeseAufgaben } = require("../hilfen/schaubild.js");

const feld = (page, name) => page.getByRole("textbox", { name, exact: true });
const zahl = (t) => t.split(".").reduce((s, o) => s * 256 + Number(o), 0);

test.afterEach(async ({ page }) => ohneFehler(page));

test.describe("43-adresse: vier Zahlen, 32 Bit", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "43-adresse"));

  test("Anfang, Lampe umschalten, Ränder", async ({ page }) => {
    await expect(zustand(page)).toHaveText("192.168.10.77 = 11000000.10101000.00001010.01001101.");
    await klicke(page, "Oktett 4 Bit 128");
    await expect(zustand(page)).toHaveText("192.168.10.205 = 11000000.10101000.00001010.11001101.");
    await expect(feld(page, "Adresse:")).toHaveValue("192.168.10.205");
    await klicke(page, "Oktett 1 Bit 128");
    await expect(zustand(page)).toContainText("64.168.10.205 = 01000000.");
    await tippe(page, "Adresse:", "255.255.255.255");
    await expect(zustand(page)).toHaveText(`255.255.255.255 = ${Array(4).fill("11111111").join(".")}.`);
    await tippe(page, "Adresse:", "0.0.0.0");
    await expect(zustand(page)).toHaveText(`0.0.0.0 = ${Array(4).fill("00000000").join(".")}.`);
  });

  test("alle 32 Lampen treffen ihr Bit", async ({ page }) => {
    test.slow();
    await tippe(page, "Adresse:", "0.0.0.0");
    for (let o = 1; o <= 4; o++) {
      for (let wert = 128; wert >= 1; wert /= 2) {
        await klicke(page, `Oktett ${o} Bit ${wert}`);
        const soll = [0, 0, 0, 0];
        soll[o - 1] = wert;
        await expect(feld(page, "Adresse:")).toHaveValue(soll.join("."));
        await klicke(page, `Oktett ${o} Bit ${wert}`);
      }
    }
  });

  test("Fehleingaben: Hinweis, letzter gültiger Stand bleibt", async ({ page }) => {
    // fill() statt tippe(): Beim Tippen wäre 1.2.3.4 unterwegs gültig
    for (const text of ["192.168.10.256", "192.168.10", "1.2.3.4.5", "abc", "−1.2.3.4"]) {
      await feld(page, "Adresse:").fill(text);
      await expect(zustand(page)).toHaveText(
        `192.168.10.77 = 11000000.10101000.00001010.01001101. Hinweis: „${text}“ ist keine IPv4-Adresse: Erlaubt sind vier Zahlen von 0 bis 255, z. B. 192.168.10.77.`);
    }
    await feld(page, "Adresse:").fill("192.168.010.077");
    await expect(zustand(page)).toContainText("Hinweis: Bitte ohne führende Nullen schreiben.");
    await feld(page, "Adresse:").fill("");
    await expect(zustand(page)).not.toContainText("Hinweis");
  });

  test("Zufallsadresse: Feld und Muster passen zusammen", async ({ page }) => {
    for (let i = 0; i < 5; i++) {
      await druecke(page, "Zufallsadresse");
      const text = await feld(page, "Adresse:").inputValue();
      const muster = text.split(".").map((o) => Number(o).toString(2).padStart(8, "0")).join(".");
      await expect(zustand(page)).toHaveText(`${text} = ${muster}.`);
    }
  });
});

test("43-maske: Präfixlänge und Maske", async ({ page }) => {
  await oeffne(page, "43-maske");
  await expect(zustand(page)).toHaveText("192.168.10.77/24: Maske 255.255.255.0 = 11111111.11111111.11111111.00000000. 24 Netzbits, 8 Hostbits.");
  for (const [n, maske] of [[8, "255.0.0.0"], [20, "255.255.240.0"], [26, "255.255.255.192"], [30, "255.255.255.252"]]) {
    await stelle(page, "Präfixlänge:", n);
    await expect(zustand(page)).toContainText(`192.168.10.77/${n}: Maske ${maske} = `);
    await expect(zustand(page)).toContainText(`${n} Netzbits, ${32 - n} Hostbits.`);
  }
});

test.describe("43-und: Bit für Bit", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "43-und"));

  test("77 UND 192 von links nach rechts", async ({ page }) => {
    await expect(zustand(page)).toHaveText("77 UND 192: Schritt 0 von 8. Ergebnis ––––––––.");
    await druecke(page, "▶", 2);
    await expect(zustand(page)).toHaveText("77 UND 192: Schritt 2 von 8. Ergebnis 01––––––.");
    await druecke(page, "▶", 6);
    await expect(zustand(page)).toHaveText("77 UND 192: Schritt 8 von 8. Ergebnis 01000000. 77 UND 192 = 64.");
  });

  test("jede Änderung beginnt von vorn, 45 UND 240 = 32", async ({ page }) => {
    await druecke(page, "▶", 3);
    for (const wert of [64, 32]) await klicke(page, `Bit ${wert}`); // 77 − 64 + 32 = 45
    await expect(zustand(page)).toContainText("45 UND 192: Schritt 0 von 8.");
    for (const [m, r] of [[240, 32], [255, 45], [0, 0]]) {
      await stelle(page, "Maskenoktett:", m);
      await expect(zustand(page)).toContainText(`45 UND ${m}: Schritt 0 von 8.`);
      await druecke(page, "▶", 8);
      await expect(zustand(page)).toContainText(`45 UND ${m} = ${r}.`);
    }
  });
});

const BEREICHE = [
  ["192.168.10.77", 24, "192.168.10.0", "192.168.10.1", "192.168.10.254", "192.168.10.255", "254"],
  ["192.168.10.77", 26, "192.168.10.64", "192.168.10.65", "192.168.10.126", "192.168.10.127", "62"],
  ["192.168.10.77", 30, "192.168.10.76", "192.168.10.77", "192.168.10.78", "192.168.10.79", "2"],
  ["172.16.45.200", 20, "172.16.32.0", "172.16.32.1", "172.16.47.254", "172.16.47.255", "4094"],
  ["10.0.0.1", 8, "10.0.0.0", "10.0.0.1", "10.255.255.254", "10.255.255.255", "16.777.214"],
];
const netzText = ([a, n, netz, von, bis, bc, hosts]) => `${a}/${n}: Netz ${netz}, Hosts ${von} bis ${bis}, Broadcast ${bc}, ${hosts} Hosts.`;

test.describe("43-bereich: vom Anfang bis zum Ende", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "43-bereich"));

  test("Tabelle aus dem Fachvertrag", async ({ page }) => {
    await expect(zustand(page)).toHaveText(netzText(BEREICHE[0]));
    for (const fall of BEREICHE) {
      await tippe(page, "Adresse:", fall[0]);
      await stelle(page, "Präfixlänge:", fall[1]);
      await expect(zustand(page)).toHaveText(netzText(fall));
    }
  });

  test("Netz- und Broadcastadresse werden erkannt, .0 und .255 allein reichen nicht", async ({ page }) => {
    await tippe(page, "Adresse:", "192.168.10.0");
    await expect(zustand(page)).toContainText("192.168.10.0 ist die Netzadresse.");
    await tippe(page, "Adresse:", "192.168.10.255");
    await expect(zustand(page)).toContainText("192.168.10.255 ist die Broadcastadresse.");
    await stelle(page, "Präfixlänge:", 20);
    for (const a of ["172.16.40.0", "172.16.40.255"]) {
      await tippe(page, "Adresse:", a);
      await expect(zustand(page)).toContainText(`${a}/20: Netz 172.16.32.0`);
      await expect(zustand(page)).not.toContainText("ist die");
    }
  });
});

test.describe("43-nachbarn: direkt oder über das Gateway", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "43-nachbarn"));

  test("dieselben Adressen, drei Masken", async ({ page }) => {
    for (const [n, a, b, urteil] of [
      [24, "192.168.10.0", "192.168.10.0", "Gleiches Netz: direkt."],
      [25, "192.168.10.0", "192.168.10.128", "Verschiedene Netze: über das Standardgateway."],
      [26, "192.168.10.64", "192.168.10.128", "Verschiedene Netze: über das Standardgateway."],
    ]) {
      if (n !== 24) await stelle(page, "Präfixlänge:", n);
      await expect(zustand(page)).toHaveText(`A 192.168.10.77/${n} in Netz ${a}, B 192.168.10.130/${n} in Netz ${b}. ${urteil}`);
    }
  });

  test("Konflikt, Netzadresse, Broadcastadresse, Fehleingabe", async ({ page }) => {
    await tippe(page, "PC B:", "192.168.10.77");
    await expect(zustand(page)).toContainText(". Adresskonflikt.");
    await tippe(page, "PC B:", "192.168.10.255");
    await expect(zustand(page)).toContainText(". B hat die Broadcastadresse.");
    await tippe(page, "PC A:", "192.168.10.0");
    await expect(zustand(page)).toContainText(". A hat die Netzadresse. B hat die Broadcastadresse.");
    await feld(page, "PC A:").fill("abc");
    await expect(zustand(page)).toContainText("Hinweis:");
    await expect(zustand(page)).toContainText("„abc“ ist keine IPv4-Adresse");
  });
});

test.describe("43-adressarten", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "43-adressarten"));

  test("Beispiele der Reihe nach und wieder von vorn", async ({ page }) => {
    await expect(zustand(page)).toHaveText("192.168.10.77: privat. Bereich 192.168.0.0/16.");
    for (const text of [
      "10.1.2.3: privat. Bereich 10.0.0.0/8.", "172.16.0.1: privat. Bereich 172.16.0.0/12.", "172.32.0.1: öffentlich.",
      "192.168.0.1: privat. Bereich 192.168.0.0/16.", "127.0.0.1: Loopback. Bereich 127.0.0.0/8.",
      "169.254.7.9: Link-Local (APIPA). Bereich 169.254.0.0/16.", "8.8.8.8: öffentlich.", "10.1.2.3: privat. Bereich 10.0.0.0/8.",
    ]) {
      await druecke(page, "nächstes Beispiel");
      await expect(zustand(page)).toHaveText(text);
    }
  });

  test("Ränder der privaten Bereiche, Multicast, reserviert", async ({ page }) => {
    for (const [a, art] of [["172.15.255.255", "öffentlich"], ["172.31.255.255", "privat"], ["172.32.0.0", "öffentlich"], ["192.169.0.1", "öffentlich"], ["224.0.0.1", "Multicast"], ["255.255.255.255", "reserviert"]]) {
      await tippe(page, "Adresse:", a);
      await expect(zustand(page)).toContainText(`${a}: ${art}.`);
    }
  });
});

test.describe("43-gesamtbild", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "43-gesamtbild"));

  test("Anfang und Tabelle", async ({ page }) => {
    await expect(zustand(page)).toHaveText(`${netzText(BEREICHE[3])} Maske 255.255.240.0. Art: privat.`);
    for (const fall of BEREICHE) {
      await tippe(page, "Adresse:", fall[0]);
      await stelle(page, "Präfixlänge:", fall[1]);
      await expect(zustand(page)).toContainText(netzText(fall));
    }
  });

  test("Hostbit lässt das Netz gleich, Netzbit ändert es, nie negativ", async ({ page }) => {
    const netz = async () => (await zustand(page).textContent()).match(/Netz ([\d.]+),/)[1];
    for (let o = 1; o <= 4; o++) {
      for (const wert of [128, 16, 8, 1]) {
        const vorher = await netz();
        await klicke(page, `Oktett ${o} Bit ${wert}`);
        const netzbit = (o - 1) * 8 + (7 - Math.log2(wert)) < 20;
        expect((await netz()) !== vorher, `Oktett ${o} Bit ${wert}`).toBe(netzbit);
        expect(await zustand(page).textContent()).not.toMatch(/[-−]\d/);
      }
    }
  });
});

test.describe("43-trainer", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "43-trainer"));

  const codes = async (page) => page.locator(".frage code").allTextContents();
  const antworte = async (page, text) => {
    await tippe(page, "Deine Antwort:", text);
    await druecke(page, "Prüfen");
    return page.locator(".rueckmeldung");
  };

  for (const stufe of ["maske", "netz", "broadcast", "hosts", "nachbar", "mix"]) {
    test(`Stufe ${stufe}: gezeigte Lösungen werden als richtig erkannt`, async ({ page }) => {
      await loeseAufgaben(page, stufe, 10);
    });
  }

  test("Lösungen stimmen mit einer Rechnung ohne Bitoperatoren überein", async ({ page }) => {
    test.slow();
    const groesse = (n) => 2 ** (32 - n);
    const text = (z) => [2 ** 24, 2 ** 16, 256, 1].map((w) => Math.floor(z / w) % 256).join(".");
    const start = (code) => { const [a, n] = code.split("/"); return zahl(a) - (zahl(a) % groesse(n)); };
    const referenz = {
      maske: ([c]) => (c.startsWith("/") ? text(2 ** 32 - groesse(c.slice(1))) : `/${32 - Math.log2(2 ** 32 - zahl(c))}`),
      netz: ([c]) => text(start(c)),
      broadcast: ([c]) => text(start(c) + groesse(c.split("/")[1]) - 1),
      hosts: ([c]) => String(groesse(c.slice(1)) - 2),
      nachbar: ([a, b]) => (start(a) === start(b) ? "ja" : "nein"),
    };
    const urteile = new Set();
    for (const [stufe, rechne] of Object.entries(referenz)) {
      await stelle(page, "Stufe:", stufe);
      for (let i = 0; i < 15; i++) {
        await druecke(page, "Neue Aufgabe");
        const c = await codes(page);
        let loesung = await trainerLoesung(page);
        if (stufe === "hosts") loesung = loesung.replace(/\./g, "");
        expect(loesung, `${stufe} ${c}`).toBe(rechne(c));
        if (stufe === "nachbar") { urteile.add(loesung); expect(c[0]).not.toBe(c[1]); }
        if (["netz", "broadcast", "nachbar"].includes(stufe)) for (const a of c) expect(a).toMatch(/^(10\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.)/);
      }
    }
    expect([...urteile].sort()).toEqual(["ja", "nein"]);
  });

  test("Schreibweisen: Präfix hinter der Adresse, führende Nullen", async ({ page }) => {
    await stelle(page, "Stufe:", "netz");
    const n = (await codes(page))[0].split("/")[1];
    const loesung = await trainerLoesung(page);
    await expect(await antworte(page, `${loesung}/${n}`)).toHaveText("Richtig!");
    await expect(await antworte(page, `${loesung}/${Number(n) - 1}`)).toContainText("Noch nicht.");
    await expect(await antworte(page, `0${loesung}`)).toHaveText("Bitte ohne führende Nullen schreiben.");
    await expect(await antworte(page, "abc")).toContainText("Noch nicht.");
  });

  test("führende Nullen zählen nicht als Versuch", async ({ page }) => {
    await stelle(page, "Stufe:", "netz");
    await antworte(page, "010.0.0.0");
    await expect(page.locator(".stand")).toHaveText("");
  });

  test("Schreibweisen: Präfixlänge ohne Schrägstrich, Hosts, ja und nein", async ({ page }) => {
    await stelle(page, "Stufe:", "maske");
    while (!(await codes(page))[0].startsWith("255")) await druecke(page, "Neue Aufgabe");
    await expect(await antworte(page, (await trainerLoesung(page)).slice(1))).toHaveText("Richtig!");
    await stelle(page, "Stufe:", "hosts");
    while (Number((await codes(page))[0].slice(1)) > 18) await druecke(page, "Neue Aufgabe");
    const hosts = await trainerLoesung(page);
    for (const t of [hosts, hosts.replace(".", "")]) await expect(await antworte(page, t)).toHaveText("Richtig!");
    await stelle(page, "Stufe:", "nachbar");
    const ja = await trainerLoesung(page);
    for (const t of [ja.toUpperCase(), ja[0]]) await expect(await antworte(page, t)).toHaveText("Richtig!");
  });
});
