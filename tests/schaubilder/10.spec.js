// Browsertests für die Schaubilder von Modul 10 „Stellenwertsysteme“.
// Fachvertrag: tests/fachvertraege/10-stellenwertsysteme.md

const { test, expect } = require("@playwright/test");
const { naechstesBild, oeffne, zustand, klicke, druecke, stelle, tippe, ohneFehler, trainerLoesung, loeseAufgaben } = require("../hilfen/schaubild.js");

test.afterEach(async ({ page }) => ohneFehler(page));

test.describe("10-stellenwerttafel: Zehnersystem mit Bündeln", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "10-stellenwerttafel"));

  test("zerlegt die Startzahl 304 in Ziffer mal Stellenwert", async ({ page }) => {
    await expect(zustand(page)).toHaveText("Zahl 304: 0 · 1000 + 3 · 100 + 0 · 10 + 4 · 1 = 304");
    await expect(page.getByRole("textbox", { name: "Zahl (0 bis 9999):" })).toHaveValue("304");
  });

  test("zehn Einer werden zu einem Zehner gebündelt", async ({ page }) => {
    for (let i = 0; i < 6; i++) await klicke(page, "Einer ▲");
    await expect(zustand(page)).toHaveText("Zahl 310: 0 · 1000 + 3 · 100 + 1 · 10 + 0 · 1 = 310");
    await expect(page.getByRole("textbox", { name: "Zahl (0 bis 9999):" })).toHaveValue("310");
  });

  test("ein Zehner abziehen, obwohl die Zehnerstelle 0 ist, entbündelt einen Hunderter", async ({ page }) => {
    await klicke(page, "Zehner ▼");
    await expect(zustand(page)).toHaveText("Zahl 294: 0 · 1000 + 2 · 100 + 9 · 10 + 4 · 1 = 294");
  });

  test("an den Grenzen 0 und 9999 zählt die Tafel nicht weiter", async ({ page }) => {
    await tippe(page, "Zahl (0 bis 9999):", "9999");
    await klicke(page, "Einer ▲");
    await klicke(page, "Tausender ▲");
    await expect(zustand(page)).toHaveText("Zahl 9999: 9 · 1000 + 9 · 100 + 9 · 10 + 9 · 1 = 9999");
    await tippe(page, "Zahl (0 bis 9999):", "0");
    await klicke(page, "Einer ▼");
    await expect(zustand(page)).toHaveText("Zahl 0: 0 · 1000 + 0 · 100 + 0 · 10 + 0 · 1 = 0");
  });

  test("eine getippte Zahl erscheint in der Tafel, Unsinn wird übergangen", async ({ page }) => {
    await tippe(page, "Zahl (0 bis 9999):", "56");
    await expect(zustand(page)).toHaveText("Zahl 56: 0 · 1000 + 0 · 100 + 5 · 10 + 6 · 1 = 56");
    await tippe(page, "Zahl (0 bis 9999):", "abc");
    await expect(zustand(page)).toContainText("= 56");
  });

  test("„Zufallszahl“ trägt die Zahl auch ins Feld ein", async ({ page }) => {
    await druecke(page, "Zufallszahl");
    const zahl = (await zustand(page).textContent()).match(/^Zahl (\d+):/)[1];
    await expect(page.getByRole("textbox", { name: "Zahl (0 bis 9999):" })).toHaveValue(zahl);
  });
});

test.describe("10-zaehlwerk: Zählwerk mit wählbarer Basis", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "10-zaehlwerk"));

  test("startet im Zehnersystem bei 000000", async ({ page }) => {
    await expect(zustand(page)).toHaveText("Basis 10, Zählerstand 000000, im Zehnersystem 0.");
  });

  test("im Zweiersystem ist 5 = 000101", async ({ page }) => {
    await stelle(page, "Basis:", "2");
    await druecke(page, "+1", 5);
    await expect(zustand(page)).toHaveText("Basis 2, Zählerstand 000101, im Zehnersystem 5.");
  });

  test("im Achtersystem folgt auf 7 die 10", async ({ page }) => {
    await stelle(page, "Basis:", "8");
    await druecke(page, "+1", 8);
    await expect(zustand(page)).toHaveText("Basis 8, Zählerstand 000010, im Zehnersystem 8.");
  });

  test("rückwärts unter 0 zeigt den größten Stand, vorwärts darüber gibt es einen Überlauf", async ({ page }) => {
    await stelle(page, "Basis:", "2");
    await druecke(page, "−1");
    await expect(zustand(page)).toHaveText("Basis 2, Zählerstand 111111, im Zehnersystem 63.");
    await druecke(page, "+1");
    await expect(zustand(page)).toHaveText("Basis 2, Zählerstand 000000, im Zehnersystem 0. Überlauf: Das Zählwerk beginnt wieder bei 0.");
    // Die Meldung verschwindet nach 2,5 Sekunden wieder.
    await expect(zustand(page)).toHaveText("Basis 2, Zählerstand 000000, im Zehnersystem 0.", { timeout: 5_000 });
  });

  test("ein Wechsel der Basis und „auf 0“ setzen den Zähler zurück", async ({ page }) => {
    await druecke(page, "+1", 3);
    await stelle(page, "Basis:", "5");
    await expect(zustand(page)).toHaveText("Basis 5, Zählerstand 000000, im Zehnersystem 0.");
    await druecke(page, "+1", 7);
    await expect(zustand(page)).toHaveText("Basis 5, Zählerstand 000012, im Zehnersystem 7.");
    await druecke(page, "auf 0");
    await expect(zustand(page)).toHaveText("Basis 5, Zählerstand 000000, im Zehnersystem 0.");
  });

  test("„zählen“ zählt von selbst, „anhalten“ hält an", async ({ page }) => {
    await stelle(page, "Tempo", 5);
    await druecke(page, "▶▶ zählen");
    await expect(zustand(page)).not.toHaveText(/im Zehnersystem [0-4]\./, { timeout: 3_000 });
    await druecke(page, "⏸ anhalten");
    await naechstesBild(page); // draw() beschreibt den letzten Schritt erst im nächsten Bild
    const stand = await zustand(page).textContent();
    await page.waitForTimeout(500);
    await expect(zustand(page)).toHaveText(stand);
  });
});

test.describe("10-bitlampen: acht Bit mit Stellenwerten", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "10-bitlampen"));

  test("startet mit 45 = 0010 1101", async ({ page }) => {
    await expect(zustand(page)).toHaveText("Bitmuster 0010 1101 = 45");
  });

  test("ein Klick auf das Bit 128 addiert 128", async ({ page }) => {
    await klicke(page, "Bit 128");
    await expect(zustand(page)).toHaveText("Bitmuster 1010 1101 = 173");
    await klicke(page, "Bit 1");
    await expect(zustand(page)).toHaveText("Bitmuster 1010 1100 = 172");
  });

  test("+1 und −1 zählen, über 255 hinaus geht es bei 0 weiter", async ({ page }) => {
    await druecke(page, "+1");
    await expect(zustand(page)).toHaveText("Bitmuster 0010 1110 = 46");
    await druecke(page, "Alle an");
    await expect(zustand(page)).toHaveText("Bitmuster 1111 1111 = 255");
    await druecke(page, "+1");
    await expect(zustand(page)).toHaveText("Bitmuster 0000 0000 = 0");
    await druecke(page, "−1");
    await expect(zustand(page)).toHaveText("Bitmuster 1111 1111 = 255");
    await druecke(page, "Alle aus");
    await expect(zustand(page)).toHaveText("Bitmuster 0000 0000 = 0");
  });
});

test.describe("10-umwandeln: dezimal nach binär, Schritt für Schritt", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "10-umwandeln"));

  test("Restwertmethode für 45: sechs Divisionen, dann ablesen", async ({ page }) => {
    await expect(zustand(page)).toHaveText(
      "Restwertmethode für 45, Schritt 0 von 7. Teile 45 immer wieder durch 2 und schreibe den Rest auf. Drücke ▶.",
    );
    await druecke(page, "▶");
    await expect(zustand(page)).toHaveText("Restwertmethode für 45, Schritt 1 von 7. Der Rest 1 ist das Bit für 2⁰.");
    await druecke(page, "▶", 5);
    await expect(zustand(page)).toHaveText("Restwertmethode für 45, Schritt 6 von 7. Der Rest 1 ist das Bit für 2⁵. Der Quotient ist 0, fertig.");
    await druecke(page, "▶");
    await expect(zustand(page)).toHaveText(
      "Restwertmethode für 45, Schritt 7 von 7. Reste von unten nach oben gelesen: 101101₂. Mit 8 Bit: 0010 1101₂",
    );
  });

  test("Subtraktionsmethode für 45: acht Stellenwerte prüfen, dann ablesen", async ({ page }) => {
    await stelle(page, "Methode:", "sub");
    await expect(zustand(page)).toContainText("Subtraktionsmethode für 45, Schritt 0 von 9. Prüfe von 128 abwärts");
    await druecke(page, "▶");
    await expect(zustand(page)).toHaveText("Subtraktionsmethode für 45, Schritt 1 von 9. 128 ist größer als 45: Bit für 128 ist 0.");
    await druecke(page, "▶", 2);
    await expect(zustand(page)).toHaveText("Subtraktionsmethode für 45, Schritt 3 von 9. 32 passt: Bit für 32 ist 1, weiter mit dem Rest 13.");
    await druecke(page, "▶", 6);
    await expect(zustand(page)).toHaveText("Subtraktionsmethode für 45, Schritt 9 von 9. Bits von oben nach unten gelesen: 0010 1101₂");
  });

  test("eine neue Zahl beginnt den Ablauf von vorn", async ({ page }) => {
    await druecke(page, "▶", 3);
    await stelle(page, "Zahl:", 200);
    // 200 : 2 bis zum Quotienten 0 sind acht Divisionen, dazu ein Schritt zum Ablesen
    await expect(zustand(page)).toContainText("Restwertmethode für 200, Schritt 0 von 9.");
    await druecke(page, "▶", 9);
    await expect(zustand(page)).toContainText("Reste von unten nach oben gelesen: 11001000₂. Mit 8 Bit: 1100 1000₂");
  });

  test("auch 0 und 255 lassen sich umwandeln", async ({ page }) => {
    for (const [zahl, muster] of [[0, "0000 0000"], [255, "1111 1111"]]) {
      for (const methode of ["rest", "sub"]) {
        await stelle(page, "Zahl:", zahl);
        await stelle(page, "Methode:", methode);
        await druecke(page, "▶", 10);
        await expect(zustand(page)).toContainText(`${muster}₂`);
      }
    }
  });
});

test.describe("10-bitbreite: Wie viel passt in n Bit?", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "10-bitbreite"));

  test("3 Bit ergeben 8 Muster", async ({ page }) => {
    await expect(zustand(page)).toHaveText("3 Bit: 8 Bitmuster, Zahlen 0 bis 7.");
  });

  test("jedes weitere Bit verdoppelt die Anzahl", async ({ page }) => {
    await druecke(page, "+");
    await expect(zustand(page)).toHaveText("4 Bit: 16 Bitmuster, Zahlen 0 bis 15.");
    await druecke(page, "+");
    await expect(zustand(page)).toHaveText("5 Bit: 32 Bitmuster, Zahlen 0 bis 31.");
  });

  test("Byte, 16 Bit und 32 Bit", async ({ page }) => {
    await stelle(page, "Anzahl Bit n:", 8);
    await expect(zustand(page)).toHaveText("8 Bit: 256 Bitmuster, Zahlen 0 bis 255.");
    await stelle(page, "Anzahl Bit n:", 16);
    await expect(zustand(page)).toHaveText("16 Bit: 65.536 Bitmuster, Zahlen 0 bis 65.535.");
    await stelle(page, "Anzahl Bit n:", 32);
    await expect(zustand(page)).toHaveText("32 Bit: 4.294.967.296 Bitmuster, Zahlen 0 bis 4.294.967.295.");
  });

  test("der Bereich bleibt zwischen 1 und 32 Bit", async ({ page }) => {
    await stelle(page, "Anzahl Bit n:", 32);
    await druecke(page, "+");
    await expect(zustand(page)).toHaveText(/^32 Bit:/);
    await stelle(page, "Anzahl Bit n:", 1);
    await druecke(page, "−");
    await expect(zustand(page)).toHaveText("1 Bit: 2 Bitmuster, Zahlen 0 bis 1.");
  });
});

test.describe("10-umrechner: Gesamtbild dezimal ↔ binär mit 16 Bit", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "10-umrechner"));
  const dezimal = (page) => page.getByRole("textbox", { name: "Dezimal:" });
  const binaer = (page) => page.getByRole("textbox", { name: "Binär:" });

  test("startet mit 2026", async ({ page }) => {
    await expect(zustand(page)).toHaveText("Bitmuster 0000 0111 1110 1010 = 2026.");
    await expect(dezimal(page)).toHaveValue("2026");
    await expect(binaer(page)).toHaveValue("111 1110 1010");
  });

  test("eine Dezimalzahl eintippen füllt das Binärfeld", async ({ page }) => {
    await tippe(page, "Dezimal:", "255");
    await expect(zustand(page)).toHaveText("Bitmuster 0000 0000 1111 1111 = 255.");
    await expect(binaer(page)).toHaveValue("1111 1111");
  });

  test("Tausenderpunkte sind erlaubt", async ({ page }) => {
    await tippe(page, "Dezimal:", "65.535");
    await expect(zustand(page)).toHaveText("Bitmuster 1111 1111 1111 1111 = 65535.");
  });

  test("ein Bitmuster eintippen füllt das Dezimalfeld", async ({ page }) => {
    await tippe(page, "Binär:", "1000 0000 0000 0000");
    await expect(zustand(page)).toHaveText("Bitmuster 1000 0000 0000 0000 = 32768.");
    await expect(dezimal(page)).toHaveValue("32768");
  });

  test("zu große Zahlen und falsche Ziffern ergeben einen Hinweis", async ({ page }) => {
    await tippe(page, "Dezimal:", "70000");
    // Beim Tippen war 7000 noch gültig, erst die letzte 0 ist zu viel.
    await expect(zustand(page)).toHaveText(
      "Bitmuster 0001 1011 0101 1000 = 7000. Hinweis: Bitte eine ganze Zahl von 0 bis 65.535 eingeben.",
    );
    await tippe(page, "Binär:", "102");
    await expect(zustand(page)).toContainText("Hinweis: Ein Bitmuster besteht nur aus 0 und 1.");
    await tippe(page, "Binär:", "1".repeat(17));
    await expect(zustand(page)).toContainText("Hinweis: Höchstens 16 Bit.");
  });

  test("ein Klick auf eine Lampe ändert beide Felder und löscht den Hinweis", async ({ page }) => {
    await tippe(page, "Dezimal:", "abc");
    await expect(zustand(page)).toContainText("Hinweis:");
    await klicke(page, "Bit 32768");
    await expect(zustand(page)).toHaveText("Bitmuster 1000 0111 1110 1010 = 34794.");
    await expect(dezimal(page)).toHaveValue("34794");
    await expect(binaer(page)).toHaveValue("1000 0111 1110 1010");
  });

  test("„Alle aus“ und „Zufallszahl“", async ({ page }) => {
    await druecke(page, "Alle aus");
    await expect(zustand(page)).toHaveText("Bitmuster 0000 0000 0000 0000 = 0.");
    await expect(dezimal(page)).toHaveValue("0");
    await druecke(page, "Zufallszahl");
    const zahl = (await zustand(page).textContent()).match(/= (\d+)\.$/)[1];
    await expect(dezimal(page)).toHaveValue(zahl);
  });
});

test.describe("10-trainer: Zehner- und Zweiersystem", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "10-trainer"));

  for (const stufe of ["b4", "b8", "d", "n", "mix"]) {
    test(`Stufe ${stufe}: gezeigte Lösungen werden als richtig erkannt`, async ({ page }) => {
      await loeseAufgaben(page, stufe, 10);
    });
  }

  test("dezimal → binär nimmt das Muster mit und ohne führende Nullen", async ({ page }) => {
    await stelle(page, "Stufe:", "d");
    const zahl = Number(await page.locator(".frage code").textContent());
    for (const eingabe of [zahl.toString(2), zahl.toString(2).padStart(8, "0")]) {
      await tippe(page, "Deine Antwort:", eingabe);
      await druecke(page, "Prüfen");
      await expect(page.locator(".rueckmeldung")).toHaveText("Richtig!");
    }
  });

  test("der Rechenweg für binär → dezimal addiert die Stellenwerte der Einsen", async ({ page }) => {
    await stelle(page, "Stufe:", "b8");
    const muster = (await page.locator(".frage code").textContent()).replace(/[\s₂]/g, "");
    const loesung = await trainerLoesung(page);
    expect(loesung).toBe(String(parseInt(muster, 2)));
    await expect(page.locator(".rechenweg")).toContainText(`= ${loesung}`);
  });
});
