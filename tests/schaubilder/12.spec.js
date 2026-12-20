// Browsertests für die Schaubilder von Modul 12 „Binär rechnen“.
// Fachvertrag: tests/fachvertraege/12-binaer-rechnen.md

const { test, expect } = require("@playwright/test");
const { oeffne, zustand, klicke, druecke, stelle, tippe, ohneFehler, trainerLoesung, loeseAufgaben } = require("../hilfen/schaubild.js");

test.afterEach(async ({ page }) => ohneFehler(page));

test.describe("12-addition: schriftlich addieren, Spalte für Spalte", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "12-addition"));

  test("rechnet das Beispiel 91 + 46 in neun Schritten", async ({ page }) => {
    await expect(zustand(page)).toContainText("A = 91, B = 46, Schritt 0 von 9.");
    await druecke(page, "▶");
    await expect(zustand(page)).toHaveText("A = 91, B = 46, Schritt 1 von 9. Spalte 2⁰: 1 + 0 = 1. Schreibe 1, kein Übertrag.");
    await druecke(page, "▶");
    await expect(zustand(page)).toHaveText(
      "A = 91, B = 46, Schritt 2 von 9. Spalte 2¹: 1 + 1 = 2 = 10₂. Schreibe 0, Übertrag 1 in die nächste Spalte.",
    );
    await druecke(page, "▶");
    await expect(zustand(page)).toHaveText(
      "A = 91, B = 46, Schritt 3 von 9. Spalte 2²: 0 + 1 + Übertrag 1 = 2 = 10₂. Schreibe 0, Übertrag 1 in die nächste Spalte.",
    );
    await druecke(page, "▶", 6);
    await expect(zustand(page)).toHaveText(
      "A = 91, B = 46, Schritt 9 von 9. Fertig: 1000 1001₂ = 137. Probe im Zehnersystem: 91 + 46 = 137.",
    );
  });

  test("Probier aus: 0000 1111 + 0000 0001, der Übertrag wandert bis 2⁴", async ({ page }) => {
    // 91 = 0101 1011 → 15 = 0000 1111 und 46 = 0010 1110 → 1 = 0000 0001
    for (const ziel of ["A 64", "A 16", "A 4", "B 32", "B 8", "B 4", "B 2", "B 1"]) await klicke(page, ziel);
    await expect(zustand(page)).toContainText("A = 15, B = 1, Schritt 0 von 9.");
    await druecke(page, "▶", 4);
    await expect(zustand(page)).toContainText("Spalte 2³: 1 + 0 + Übertrag 1 = 2 = 10₂. Schreibe 0, Übertrag 1");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Spalte 2⁴: 0 + 0 + Übertrag 1 = 1. Schreibe 1, kein Übertrag.");
    await druecke(page, "▶", 4);
    await expect(zustand(page)).toContainText("Fertig: 0001 0000₂ = 16.");
  });

  test("eine Summe über 255 braucht eine 9. Stelle", async ({ page }) => {
    await klicke(page, "A 128");
    await expect(zustand(page)).toContainText("A = 219, B = 46, Schritt 0 von 9.");
    await druecke(page, "▶", 9);
    await expect(zustand(page)).toContainText(
      "Der letzte Übertrag braucht eine 9. Stelle: 219 + 46 = 265. Mit 8 Bit bleibt nur 9 übrig.",
    );
  });

  test("„Beispiel 91 + 46“ stellt das Beispiel wieder her", async ({ page }) => {
    await druecke(page, "Zufallszahlen");
    await druecke(page, "Beispiel 91 + 46");
    await expect(zustand(page)).toContainText("A = 91, B = 46, Schritt 0 von 9.");
  });
});

test.describe("12-zahlenring: feste Bitbreite und Überlauf", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "12-zahlenring"));

  test("startet bei 13 = 1101", async ({ page }) => {
    await expect(zustand(page)).toHaveText(
      "Speicher 1101 = 13. Der Zeiger steht auf 13 = 1101₂. Addiere mit „+ Summand“ oder klicke eine Stelle im Ring an.",
    );
  });

  test("13 + 5 läuft über die Nahtstelle: Überlauf, übrig bleibt 2", async ({ page }) => {
    await druecke(page, "+ Summand");
    await expect(zustand(page)).toHaveText("Speicher 0010 = 2. Zählt weiter …");
    await expect(zustand(page)).toContainText("13 + 5 = 18 = 1 0010₂");
    await expect(zustand(page)).toContainText("18 braucht 5 Bit, der Speicher hat nur 4. Das 5. Bit geht verloren. Übrig bleibt 0010₂ = 2.");
    await expect(zustand(page)).toContainText("Überlauf: Der Zeiger ist über die Nahtstelle gelaufen.");
  });

  test("3 + 1 passt in 4 Bit", async ({ page }) => {
    await klicke(page, "Muster 0011");
    await druecke(page, "+1");
    await expect(zustand(page)).toHaveText("Speicher 0100 = 4. 3 + 1 = 4 = 0100₂ Das Ergebnis passt in 4 Bit.");
  });

  test("0 − 1 landet rückwärts bei 1111 = 15", async ({ page }) => {
    await druecke(page, "auf 0");
    await expect(zustand(page)).toContainText("Speicher 0000 = 0. Der Zeiger steht auf 0 = 0000₂.");
    await druecke(page, "−1");
    await expect(zustand(page)).toHaveText(
      "Speicher 1111 = 15. 0 − 1 = −1. Negative Zahlen gibt es hier nicht. " +
        "Rückwärts über die Nahtstelle landet der Zeiger bei 1111₂ = 15. Merk dir das Muster 1111. In Teil 3 steht es für −1.",
    );
  });

  test("der Regler bestimmt den Summanden", async ({ page }) => {
    await klicke(page, "Muster 0001");
    await stelle(page, "Summand:", 15);
    await druecke(page, "+ Summand");
    await expect(zustand(page)).toContainText("1 + 15 = 16 = 1 0000₂", { timeout: 5_000 });
    await expect(zustand(page)).toContainText("Übrig bleibt 0000₂ = 0.");
  });
});

test.describe("12-zweierkomplement: −x bilden mit 4 Bit", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "12-zweierkomplement"));

  test("aus 5 wird −5: umdrehen, 1 addieren, Probe", async ({ page }) => {
    await expect(zustand(page)).toContainText("x = 5, Schritt 0 von 2. x = 5 = 0101₂. Gesucht ist das Bitmuster für −x.");
    await druecke(page, "▶");
    await expect(zustand(page)).toHaveText(
      "x = 5, Schritt 1 von 2. Alle Bits umdrehen: 0101 → 1010. Das ist −6, im Ring genau eine Stelle vor dem Ziel.",
    );
    await druecke(page, "▶");
    await expect(zustand(page)).toHaveText(
      "x = 5, Schritt 2 von 2. 1 addieren: 1010 + 1 = 1011 = −5. Probe: 0101 + 1011 = 1 0000. Das 5. Bit fällt weg, übrig bleibt 0.",
    );
  });

  test("es geht auch rückwärts: aus −3 wird 3", async ({ page }) => {
    await klicke(page, "Muster 1101");
    await expect(zustand(page)).toContainText("x = −3, Schritt 0 von 2.");
    await druecke(page, "▶", 2);
    await expect(zustand(page)).toContainText("1 addieren: 0010 + 1 = 0011 = 3.");
  });

  test("−8 hat kein Gegenstück", async ({ page }) => {
    await klicke(page, "Muster 1000");
    await druecke(page, "▶", 2);
    await expect(zustand(page)).toHaveText(
      "x = −8, Schritt 2 von 2. 1 addieren: 0111 + 1 = 1000, wieder −8. Die Zahl 8 passt nicht in 4 Bit (höchstens 7). Die kleinste Zahl hat kein Gegenstück.",
    );
  });

  test("es gibt nur eine Null", async ({ page }) => {
    await klicke(page, "Muster 0000");
    await druecke(page, "▶", 2);
    await expect(zustand(page)).toContainText("1 addieren: 1111 + 1 = 0000 = 0. Es gibt also nur eine Null.");
  });

  test("„x: +1“ und „x: −1“ wandern um den Ring, von 7 nach −8", async ({ page }) => {
    await druecke(page, "x: −1");
    await expect(zustand(page)).toContainText("x = 4, Schritt 0 von 2.");
    await druecke(page, "x: +1", 4);
    await expect(zustand(page)).toContainText("x = −8, Schritt 0 von 2.");
  });
});

test.describe("12-subtraktion: A − B = A + (−B)", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "12-subtraktion"));

  test("45 − 23 in vier Schritten, das 9. Bit fällt weg", async ({ page }) => {
    await expect(zustand(page)).toHaveText(
      "A = 45, B = 23, Schritt 0 von 4. Gesucht: 45 − 23. Das Rechenwerk subtrahiert nicht, es bildet −23 und addiert. Drücke ▶.",
    );
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Schritt 1: Alle Bits von B umdrehen: 0001 0111 → 1110 1000.");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Schritt 2: 1 addieren. 1110 1001 ist das Bitmuster für −23.");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Ganz links entsteht ein Übertrag in eine 9. Stelle.");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText(
      "Schritt 4: Das 9. Bit fällt weg, es passt nicht in 8 Bit. Ergebnis: 0001 0110₂ = 22. Probe: 45 − 23 = 22.",
    );
  });

  test("23 − 45 ergibt eine negative Zahl ohne 9. Stelle", async ({ page }) => {
    await stelle(page, "A:", 23);
    await stelle(page, "B:", 45);
    await expect(zustand(page)).toContainText("A = 23, B = 45, Schritt 0 von 4.");
    await druecke(page, "▶", 3);
    await expect(zustand(page)).toContainText("Diesmal entsteht keine 9. Stelle.");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText(
      "Schritt 4: Ergebnis: 1110 1010₂ = −22. Die führende 1 zeigt: Die Zahl ist negativ. Probe: 23 − 45 = −22.",
    );
  });

  test("ein neuer Wert beginnt von vorn", async ({ page }) => {
    await druecke(page, "▶", 3);
    await stelle(page, "B:", 0);
    await expect(zustand(page)).toContainText("A = 45, B = 0, Schritt 0 von 4.");
    await druecke(page, "▶", 4);
    await expect(zustand(page)).toContainText("Ergebnis: 0010 1101₂ = 45. Probe: 45 − 0 = 45.");
  });
});

test.describe("12-schieben: mal 2 und durch 2", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "12-schieben"));

  test("startet mit 13 = 0000 1101", async ({ page }) => {
    await expect(zustand(page)).toContainText("Speicher 0000 1101 = 13. Verlauf: 13. 0000 1101₂ = 13.");
  });

  test("links schieben verdoppelt", async ({ page }) => {
    await druecke(page, "« links schieben (· 2)");
    await expect(zustand(page)).toHaveText(
      "Speicher 0001 1010 = 26. Verlauf: 13, 26. 13 · 2 = 26. Jedes Bit ist eine Stelle nach links gerückt und doppelt so viel wert.",
    );
  });

  test("rechts schieben halbiert, das hinausgefallene Bit ist der Rest", async ({ page }) => {
    await druecke(page, "rechts schieben » (: 2)");
    await expect(zustand(page)).toHaveText(
      "Speicher 0000 0110 = 6. Verlauf: 13, 6. 13 : 2 = 6 Rest 1. Die hinausgefallene 1 ist der Rest.",
    );
    await druecke(page, "rechts schieben » (: 2)");
    await expect(zustand(page)).toContainText("Verlauf: 13, 6, 3. 6 : 2 = 3, ohne Rest. Hinausgefallen ist eine 0.");
  });

  test("fällt links eine 1 hinaus, ist das ein Überlauf", async ({ page }) => {
    await klicke(page, "Bit 128");
    await expect(zustand(page)).toContainText("Speicher 1000 1101 = 141. Verlauf: 141.");
    await druecke(page, "« links schieben (· 2)");
    await expect(zustand(page)).toContainText("141 · 2 = 282, das passt nicht in 8 Bit. Hinausgefallen ist eine 1, übrig bleibt 26: ein Überlauf.");
  });

  test("von 1 aus siebenmal links ergibt 128, der Verlauf zeigt die letzten sieben Werte", async ({ page }) => {
    await druecke(page, "auf 1");
    await druecke(page, "« links schieben (· 2)", 7);
    await expect(zustand(page)).toContainText("Speicher 1000 0000 = 128. Verlauf: 2, 4, 8, 16, 32, 64, 128.");
  });
});

test.describe("12-rechenwerk: Gesamtbild, ein Rechenwerk für 8 Bit", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "12-rechenwerk"));

  test("200 + 100 stimmt nur mit Vorzeichen", async ({ page }) => {
    await expect(zustand(page)).toHaveText(
      "A + B: Ergebnis 0010 1100. Ohne Vorzeichen: 200 + 100 = 300, Überlauf. Mit Vorzeichen: −56 + 100 = 44, stimmt.",
    );
  });

  test("100 + 100 stimmt nur ohne Vorzeichen", async ({ page }) => {
    await tippe(page, "A:", "100");
    await tippe(page, "B:", "100");
    await expect(zustand(page)).toHaveText(
      "A + B: Ergebnis 1100 1000. Ohne Vorzeichen: 100 + 100 = 200, stimmt. Mit Vorzeichen: 100 + 100 = 200, Überlauf.",
    );
  });

  test("−5 − 7 erzeugt ein 9. Bit und stimmt trotzdem", async ({ page }) => {
    await stelle(page, "Rechnung:", "minus");
    await tippe(page, "A:", "-5");
    await tippe(page, "B:", "7");
    await expect(zustand(page)).toHaveText(
      "A − B: Ergebnis 1111 0100. Ohne Vorzeichen: 251 − 7 = 244, stimmt. Mit Vorzeichen: −5 − 7 = −12, stimmt.",
    );
  });

  test("auch das echte Minuszeichen − wird verstanden", async ({ page }) => {
    await tippe(page, "A:", "−5");
    await expect(zustand(page)).toContainText("Mit Vorzeichen: −5 + 100 = 95, stimmt.");
  });

  test("−6 : 2 geht beim Rechtsschieben schief", async ({ page }) => {
    await stelle(page, "Rechnung:", "durch2");
    await tippe(page, "A:", "-6");
    await expect(zustand(page)).toHaveText(
      "A : 2 (rechts schieben): Ergebnis 0111 1101. Ohne Vorzeichen: 250 : 2 = 125 Rest 0, stimmt. Mit Vorzeichen: Aus −6 wird 125, falsch.",
    );
  });

  test("200 · 2 läuft ohne Vorzeichen über", async ({ page }) => {
    await stelle(page, "Rechnung:", "mal2");
    await expect(zustand(page)).toHaveText(
      "A · 2 (links schieben): Ergebnis 1001 0000. Ohne Vorzeichen: 200 · 2 = 400, Überlauf. Mit Vorzeichen: −56 · 2 = −112, stimmt.",
    );
  });

  test("Zahlen außerhalb von −128 bis 255 ergeben einen Hinweis, ein Klick löscht ihn", async ({ page }) => {
    await tippe(page, "A:", "300");
    // 30 war beim Tippen noch gültig.
    await expect(zustand(page)).toHaveText(
      "A + B: Ergebnis 1000 0010. Ohne Vorzeichen: 30 + 100 = 130, stimmt. Mit Vorzeichen: 30 + 100 = 130, Überlauf. " +
        "Hinweis: „300“ geht nicht: Erlaubt sind ganze Zahlen von −128 bis 255.",
    );
    await klicke(page, "A 1");
    await expect(zustand(page)).not.toContainText("Hinweis");
    await expect(zustand(page)).toContainText("Ohne Vorzeichen: 31 + 100 = 131");
    await expect(page.getByRole("textbox", { name: "A:" })).toHaveValue("");
  });

  test("Unsinn im Feld ergibt einen Hinweis, aber keinen Fehler", async ({ page }) => {
    await tippe(page, "B:", "abc");
    await expect(zustand(page)).toContainText("Hinweis: „abc“ geht nicht");
  });
});

test.describe("12-trainer: binär rechnen", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "12-trainer"));

  for (const stufe of ["add", "neg", "lesen", "sub", "ueber", "mix"]) {
    test(`Stufe ${stufe}: gezeigte Lösungen werden als richtig erkannt`, async ({ page }) => {
      await loeseAufgaben(page, stufe, 10);
    });
  }

  test("−x im Zweierkomplement: Lösung passt zu Uint8Array", async ({ page }) => {
    await stelle(page, "Stufe:", "neg");
    for (let i = 0; i < 5; i++) {
      await druecke(page, "Neue Aufgabe");
      const x = Number((await page.locator(".frage code").textContent()).replace("−", ""));
      const erwartet = new Uint8Array([-x])[0].toString(2).padStart(8, "0");
      expect((await trainerLoesung(page)).replace(" ", "")).toBe(erwartet);
    }
  });

  test("Zweierkomplement lesen nimmt - und − als Minuszeichen", async ({ page }) => {
    await stelle(page, "Stufe:", "lesen");
    const loesung = await trainerLoesung(page);
    await druecke(page, "Neue Aufgabe");
    const muster = (await page.locator(".frage code").textContent()).replace(/[\s₂]/g, "");
    const wert = new Int8Array([parseInt(muster, 2)])[0];
    for (const eingabe of [String(wert), String(wert).replace("-", "−")]) {
      await tippe(page, "Deine Antwort:", eingabe);
      await druecke(page, "Prüfen");
      await expect(page.locator(".rueckmeldung")).toHaveText("Richtig!");
    }
    expect(loesung).toMatch(/^−\d+$/);
  });
});
