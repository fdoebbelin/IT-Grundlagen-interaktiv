// Browsertests für die Schaubilder von Modul 23 „Die Von-Neumann-Architektur“.
// Fachvertrag: tests/fachvertraege/23-von-neumann-architektur.md

const { test, expect } = require("@playwright/test");
const { oeffne, zustand, klicke, druecke, stelle, tippe, ohneFehler, trainerLoesung, loeseAufgaben } = require("../hilfen/schaubild.js");

test.afterEach(async ({ page }) => ohneFehler(page));

test.describe("23-bausteine: Karten den Bausteinen zuordnen", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "23-bausteine"));

  test("beginnt mit der Tastatur, ohne Bewertung", async ({ page }) => {
    await expect(zustand(page)).toHaveText("Karte 1 von 10: Tastatur. Klicke den Baustein an, zu dem sie gehört.");
  });

  test("falsch und richtig zugeordnet", async ({ page }) => {
    await klicke(page, "Speicherwerk");
    await expect(zustand(page)).toContainText("Nicht ganz: „Tastatur“ gehört nicht zum Speicherwerk.");
    await expect(zustand(page)).toContainText("Versuch es noch einmal.");
    await klicke(page, "Ein-/Ausgabewerk");
    await expect(zustand(page)).toContainText("Richtig: „Tastatur“ gehört zum Ein-/Ausgabewerk.");
  });

  test("jede Karte hat ihren Baustein", async ({ page }) => {
    const ziele = [
      ["Tastatur", "Ein-/Ausgabewerk"],
      ["addiert zwei Zahlen", "Rechenwerk"],
      ["Arbeitsspeicher (RAM)", "Speicherwerk"],
      ["holt den nächsten Befehl aus dem Speicher", "Steuerwerk"],
      ["SSD", "Ein-/Ausgabewerk"],
      ["vergleicht, ob eine Zahl größer als 0 ist", "Rechenwerk"],
      ["Leitungen für Adressen, Daten und Steuersignale", "Bussystem"],
      ["Bildschirm", "Ein-/Ausgabewerk"],
      ["entschlüsselt einen Befehl und gibt Steuersignale", "Steuerwerk"],
      ["hält das Programm, das gerade läuft", "Speicherwerk"],
    ];
    for (const [i, [karte, baustein]] of ziele.entries()) {
      await expect(zustand(page)).toContainText(`Karte ${i + 1} von 10: ${karte}.`);
      await klicke(page, baustein);
      await expect(zustand(page)).toContainText(`Richtig: „${karte}“ gehört zum ${baustein}.`);
      await druecke(page, "Nächste Karte");
    }
    await expect(zustand(page)).toContainText("Karte 1 von 10: Tastatur.");
  });

  test("die SSD gehört nicht zum Speicherwerk", async ({ page }) => {
    await druecke(page, "Nächste Karte", 4);
    await klicke(page, "Speicherwerk");
    await expect(zustand(page)).toContainText("Nicht ganz: „SSD“ gehört nicht zum Speicherwerk.");
    await expect(zustand(page)).toContainText("zum Speicherwerk gehört nur der Arbeitsspeicher");
  });

  test("„Von vorn“ springt zu Karte 1", async ({ page }) => {
    await druecke(page, "Nächste Karte", 3);
    await druecke(page, "Von vorn");
    await expect(zustand(page)).toHaveText("Karte 1 von 10: Tastatur. Klicke den Baustein an, zu dem sie gehört.");
  });
});

test.describe("23-busse: Lesen und Schreiben über die drei Busse", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "23-busse"));

  test("Zelle 5 lesen in vier Schritten", async ({ page }) => {
    await expect(zustand(page)).toHaveText("Lesen, Adresse 5, Schritt 0 von 4. Der Prozessor will den Inhalt der Speicherzelle 5 lesen. Drücke ▶.");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Adresse 5 = 101₂ auf den Adressbus. Der Adressbus führt nur vom Prozessor weg.");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Über den Steuerbus meldet der Prozessor „Lesen“.");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Der Speicher legt den Inhalt der Zelle 5, den Wert 42, auf den Datenbus.");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Der Prozessor übernimmt den Wert 42. Fertig.");
  });

  test("Schreiben: Daten fließen zum Speicher", async ({ page }) => {
    await stelle(page, "Vorgang:", "schreiben");
    await expect(zustand(page)).toContainText("Schreiben, Adresse 5, Schritt 0 von 4. Der Prozessor will den Wert 77 in die Speicherzelle 5 schreiben.");
    await druecke(page, "▶", 2);
    await expect(zustand(page)).toContainText("Der Datenbus führt in beide Richtungen.");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Über den Steuerbus meldet der Prozessor „Schreiben“.");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Der Speicher legt den Wert 77 in Zelle 5 ab. Der alte Wert 42 ist überschrieben.");
  });

  test("Klick auf Zelle 3 stellt die Adresse 011 ein und beginnt von vorn", async ({ page }) => {
    await druecke(page, "▶", 2);
    await klicke(page, "Zelle 3");
    await expect(zustand(page)).toContainText("Lesen, Adresse 3, Schritt 0 von 4.");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Adresse 3 = 011₂");
    await druecke(page, "▶", 2);
    await expect(zustand(page)).toContainText("den Wert 99, auf den Datenbus");
  });

  test("der Regler wählt die Adresse, auch die Ränder", async ({ page }) => {
    await stelle(page, "Adresse:", 0);
    await druecke(page, "▶", 3);
    await expect(zustand(page)).toContainText("Adresse 0, Schritt 3 von 4. Der Speicher legt den Inhalt der Zelle 0, den Wert 12");
    await stelle(page, "Adresse:", 7);
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Adresse 7 = 111₂");
  });
});

test.describe("23-busbreite: Adressraum und Bytes je Zugriff", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "23-busbreite"));

  test("Anfang: 4 Bit Adressbus, 8 Bit Datenbus", async ({ page }) => {
    await expect(zustand(page)).toHaveText(
      "Adressbus 4 Bit: 16 Adressen, Speicher bis 16 Byte. Datenbus 8 Bit: 1 Byte je Zugriff, eine 64-Bit-Zahl braucht 8 Zugriffe.",
    );
  });

  for (const [bits, adressen, groesse] of [
    [1, "2", "2 Byte"],
    [10, "1024", "1 KiB"],
    [16, "65.536", "64 KiB"],
    [17, "131.072", "128 KiB"],
    [20, "1.048.576", "1 MiB"],
    [32, "4.294.967.296", "4 GiB"],
  ]) {
    test(`Adressbus ${bits} Bit: ${adressen} Adressen, ${groesse}`, async ({ page }) => {
      await stelle(page, "Adressbus:", bits);
      await expect(zustand(page)).toContainText(`Adressbus ${bits} Bit: ${adressen} Adressen, Speicher bis ${groesse}.`);
    });
  }

  for (const [bits, bytes, zugriffe] of [["16", 2, "4 Zugriffe"], ["32", 4, "2 Zugriffe"], ["64", 8, "1 Zugriff"]]) {
    test(`Datenbus ${bits} Bit: ${bytes} Byte je Zugriff`, async ({ page }) => {
      await stelle(page, "Datenbus:", bits);
      await expect(zustand(page)).toContainText(`Datenbus ${bits} Bit: ${bytes} Byte je Zugriff, eine 64-Bit-Zahl braucht ${zugriffe}.`);
    });
  }
});

test.describe("23-programm: Befehle und Daten im selben Speicher", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "23-programm"));

  test("c = a + b in sieben Zugriffen", async ({ page }) => {
    await expect(zustand(page)).toContainText("Programm c = a + b, Schritt 0 von 7.");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Zugriff 1: Das Steuerwerk holt den Befehl aus Zelle 0: LADE 8. Lade a aus Zelle 8 ins Rechenwerk.");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Zugriff 2: Das Rechenwerk liest Daten aus Zelle 8: a = 7. Im Rechenwerk steht jetzt 7.");
    await druecke(page, "▶", 2);
    await expect(zustand(page)).toContainText("Zugriff 4: Das Rechenwerk liest Daten aus Zelle 9: b = 5. Im Rechenwerk steht jetzt 12.");
    await druecke(page, "▶", 2);
    await expect(zustand(page)).toContainText("Zugriff 6: Das Ergebnis 12 kommt über den Bus in Zelle 10 (c).");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText(
      "Zugriff 7: Das Steuerwerk holt den Befehl aus Zelle 3: HALT. Das Programm ist zu Ende. Fertig: 7 Buszugriffe, 4 davon für Befehle.",
    );
  });

  test("c = a − b: nur ein anderer Befehl im Speicher", async ({ page }) => {
    await stelle(page, "Programm:", "subtrahieren");
    await expect(zustand(page)).toContainText("Programm c = a − b, Schritt 0 von 7.");
    await druecke(page, "▶", 3);
    await expect(zustand(page)).toContainText("Zugriff 3: Das Steuerwerk holt den Befehl aus Zelle 1: SUBTRAHIERE 9.");
    await druecke(page, "▶", 3);
    await expect(zustand(page)).toContainText("Das Ergebnis 2 kommt über den Bus in Zelle 10 (c).");
  });
});

test.describe("23-rechner: Gesamtbild, Von Neumann und Harvard", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "23-rechner"));

  test("Von Neumann: c = a + b braucht 7 Takte, Datenzugriffe lassen den Befehl warten", async ({ page }) => {
    await expect(zustand(page)).toHaveText("Von Neumann, c = a + b: Takt 0 von 7. Ein Speicher und ein Bus für Befehle und Daten. Drücke ▶.");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText("Takt 1: Befehl aus Zelle 0 holen (LADE 8).");
    await druecke(page, "▶");
    await expect(zustand(page)).toContainText(
      "Takt 2: Daten aus Zelle 8 lesen (a = 7). Der Bus ist belegt, der nächste Befehl muss warten.",
    );
    await druecke(page, "▶", 5);
    await expect(zustand(page)).toContainText("Takt 7 von 7.");
    await expect(zustand(page)).toContainText("Fertig nach 7 Takten: c = 12.");
  });

  test("Harvard: Befehl und Daten im selben Takt, 4 Takte", async ({ page }) => {
    await stelle(page, "Architektur:", "harvard");
    await expect(zustand(page)).toHaveText("Harvard, c = a + b: Takt 0 von 4. Getrennte Speicher und Busse für Befehle und Daten. Drücke ▶.");
    await druecke(page, "▶", 2);
    await expect(zustand(page)).toContainText(
      "Takt 2: Daten aus Zelle 8 lesen (a = 7). Gleichzeitig: Befehl aus Zelle 1 holen (ADDIERE 9).",
    );
    await druecke(page, "▶", 2);
    await expect(zustand(page)).toContainText(
      "Takt 4: Ergebnis 12 in Zelle 10 schreiben (c). Gleichzeitig: Befehl aus Zelle 3 holen (HALT). Fertig nach 4 Takten: c = 12.",
    );
  });

  test("d = a + b + c: 9 gegen 5 Takte", async ({ page }) => {
    await stelle(page, "Programm:", "dreisumme");
    await expect(zustand(page)).toContainText("Von Neumann, d = a + b + c: Takt 0 von 9.");
    await druecke(page, "▶", 9);
    await expect(zustand(page)).toContainText("Fertig nach 9 Takten: d = 16.");
    await stelle(page, "Architektur:", "harvard");
    await expect(zustand(page)).toContainText("Harvard, d = a + b + c: Takt 0 von 5.");
    await druecke(page, "▶", 5);
    await expect(zustand(page)).toContainText("Fertig nach 5 Takten: d = 16.");
  });
});

test.describe("23-trainer: Busse und Speicher", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "23-trainer"));

  for (const stufe of ["adressen", "speicher", "leitungen", "zugriffe", "mix"]) {
    test(`Stufe ${stufe}: gezeigte Lösungen werden als richtig erkannt`, async ({ page }) => {
      await loeseAufgaben(page, stufe, 10);
    });
  }

  /** Unabhängige Referenz: Größenangabe in Byte. */
  const EINHEIT = { Byte: 1n, KiB: 1n << 10n, MiB: 1n << 20n, GiB: 1n << 30n };
  const bytesVon = (text) => {
    const [zahl, einheit] = text.split(" ");
    return BigInt(zahl.replace(/\./g, "")) * EINHEIT[einheit];
  };

  test("Speichergröße: Lösung ist 2ⁿ Byte", async ({ page }) => {
    await stelle(page, "Stufe:", "speicher");
    for (let i = 0; i < 6; i++) {
      await druecke(page, "Neue Aufgabe");
      const bits = BigInt(await page.locator(".frage code").textContent());
      expect(bytesVon(await trainerLoesung(page))).toBe(1n << bits);
    }
  });

  test("Adressleitungen: Lösung ist der Zweierlogarithmus der Größe", async ({ page }) => {
    await stelle(page, "Stufe:", "leitungen");
    for (let i = 0; i < 6; i++) {
      await druecke(page, "Neue Aufgabe");
      const bytes = bytesVon(await page.locator(".frage code").textContent());
      expect(BigInt(await trainerLoesung(page))).toBe(BigInt(bytes.toString(2).length - 1));
    }
  });

  test("Größen gelten in jeder passenden Schreibweise, KB nicht", async ({ page }) => {
    await stelle(page, "Stufe:", "speicher");
    for (let i = 0; i < 20; i++) {
      await druecke(page, "Neue Aufgabe");
      if ((await page.locator(".frage code").textContent()) === "16") break;
    }
    const bits = Number(await page.locator(".frage code").textContent());
    const bytes = 2 ** bits;
    for (const eingabe of [`${bytes} Byte`, `${bytes}B`, `${bytes / 1024} kib`]) {
      await tippe(page, "Deine Antwort:", eingabe);
      await druecke(page, "Prüfen");
      await expect(page.locator(".rueckmeldung"), eingabe).toHaveText("Richtig!");
    }
    await tippe(page, "Deine Antwort:", `${bytes / 1024} KB`);
    await druecke(page, "Prüfen");
    await expect(page.locator(".rueckmeldung")).not.toHaveText("Richtig!");
  });
});
