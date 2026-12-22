// Browsertests für die Schaubilder von Modul 11 „Hexadezimal und Oktal“.
// Fachvertrag: tests/fachvertraege/11-hexadezimal-und-oktal.md
//
// Referenz ist überall die eingebaute Umrechnung von JavaScript (toString, parseInt).

const { test, expect } = require("@playwright/test");
const { naechstesBild, oeffne, zustand, klicke, druecke, stelle, tippe, ohneFehler, trainerLoesung, loeseAufgaben } = require("../hilfen/schaubild.js");

const feld = (page, name) => page.getByRole("textbox", { name, exact: true });
/** Füllt ein Feld in einem Zug. Beim Tippen wären Zwischenstände wie „1F“ von „1FF“ gültig. */
async function fuelle(page, name, text) {
  await feld(page, name).fill(text);
  await naechstesBild(page);
}
const hex = (z, stellen = 1) => z.toString(16).toUpperCase().padStart(stellen, "0");
const bin = (z, stellen) => z.toString(2).padStart(stellen, "0");
/** Zahl im Zehnersystem: Tausenderpunkt ab fünf Stellen, bis 65.535 höchstens einer. */
const de = (z) => (z >= 10_000 ? String(z).replace(/(\d{3})$/, ".$1") : String(z));

test.afterEach(async ({ page }) => ohneFehler(page));

test.describe("11-hexziffer: vier Bit, eine Ziffer", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "11-hexziffer"));
  const text = (z) => `Bitmuster ${bin(z, 4)} = ${z} = Hexziffer ${hex(z)}.`;

  test("startet mit 1011 = 11 = B", async ({ page }) => {
    await expect(zustand(page)).toHaveText("Bitmuster 1011 = 11 = Hexziffer B.");
  });

  test("jede Lampe schaltet genau ihr Bit um", async ({ page }) => {
    await klicke(page, "Bit 2"); // 1011 → 1001
    await expect(zustand(page)).toHaveText("Bitmuster 1001 = 9 = Hexziffer 9.");
    await klicke(page, "Bit 8"); // 1001 → 0001
    await expect(zustand(page)).toHaveText("Bitmuster 0001 = 1 = Hexziffer 1.");
    await klicke(page, "Bit 4"); // 0001 → 0101
    await expect(zustand(page)).toHaveText("Bitmuster 0101 = 5 = Hexziffer 5.");
    await klicke(page, "Bit 1"); // 0101 → 0100
    await expect(zustand(page)).toHaveText("Bitmuster 0100 = 4 = Hexziffer 4.");
  });

  test("nach 9 kommt A: der Schritt zur ersten Buchstabenziffer", async ({ page }) => {
    await klicke(page, "Zeile 9");
    await druecke(page, "+1");
    await expect(zustand(page)).toHaveText("Bitmuster 1010 = 10 = Hexziffer A.");
    await druecke(page, "−1");
    await expect(zustand(page)).toHaveText("Bitmuster 1001 = 9 = Hexziffer 9.");
  });

  test("F + 1 ergibt 0, 0 − 1 ergibt F", async ({ page }) => {
    await klicke(page, "Zeile F");
    await druecke(page, "+1");
    await expect(zustand(page)).toHaveText("Bitmuster 0000 = 0 = Hexziffer 0.");
    await druecke(page, "−1");
    await expect(zustand(page)).toHaveText("Bitmuster 1111 = 15 = Hexziffer F.");
  });

  test("ein Klick auf eine Tabellenzeile stellt ihre Ziffer ein, für alle 16", async ({ page }) => {
    for (let z = 0; z < 16; z++) {
      await klicke(page, `Zeile ${hex(z)}`);
      await expect(zustand(page)).toHaveText(text(z));
    }
  });

  test("„Zufallsziffer“ wählt immer eine andere Ziffer, alle Anzeigen passen zusammen", async ({ page }) => {
    let vorher = 11;
    // Dürfte sich die Ziffer wiederholen, fiele das bei 100 Versuchen nur in 1 von 600 Läufen nicht auf.
    for (let i = 0; i < 100; i++) {
      await druecke(page, "Zufallsziffer");
      const z = Number((await zustand(page).textContent()).match(/ = (\d+) = /)[1]);
      expect(z).not.toBe(vorher);
      await expect(zustand(page)).toHaveText(text(z));
      vorher = z;
    }
  });
});

test.describe("11-byte: ein Byte, zwei Hexziffern", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "11-byte"));
  const FELD = "Hexadezimal:";
  const text = (z) => `Bitmuster ${bin(z, 8).replace(/^(.{4})/, "$1 ")} = ${hex(z, 2)} hexadezimal = ${z}.`;

  test("startet mit 0010 1101 = 2D = 45", async ({ page }) => {
    await expect(zustand(page)).toHaveText("Bitmuster 0010 1101 = 2D hexadezimal = 45.");
  });

  test("Beispiele 3C = 60 und b7 = 183, Kleinbuchstaben gelten", async ({ page }) => {
    await tippe(page, FELD, "3C");
    await expect(zustand(page)).toHaveText("Bitmuster 0011 1100 = 3C hexadezimal = 60.");
    await tippe(page, FELD, "b7");
    await expect(zustand(page)).toHaveText("Bitmuster 1011 0111 = B7 hexadezimal = 183.");
  });

  test("64 über das ganze Byte verteilte Werte stimmen mit toString überein", async ({ page }) => {
    // 37 und 256 sind teilerfremd, i · 37 + 5 trifft also 64 verschiedene Werte.
    for (let i = 0; i < 64; i++) {
      const z = (i * 37 + 5) % 256;
      await fuelle(page, FELD, hex(z));
      await expect(zustand(page)).toHaveText(text(z));
    }
  });

  test("ein Bit im linken Nibble ändert nur die linke Hexziffer, ein Bit rechts nur die rechte", async ({ page }) => {
    await klicke(page, "Bit 128"); // 2D + 128 = AD
    await expect(zustand(page)).toHaveText("Bitmuster 1010 1101 = AD hexadezimal = 173.");
    await klicke(page, "Bit 128");
    for (const bit of [128, 64, 32, 16, 8, 4, 2, 1]) {
      await klicke(page, `Bit ${bit}`);
      const neu = 45 ^ bit;
      await expect(zustand(page)).toHaveText(text(neu));
      const [links, rechts] = (await zustand(page).textContent()).match(/= (.)(.) hexadezimal/).slice(1);
      expect(bit >= 16 ? rechts : links, `Bit ${bit}`).toBe(bit >= 16 ? "D" : "2");
      await klicke(page, `Bit ${bit}`);
    }
    await expect(zustand(page)).toHaveText(text(45));
  });

  test("jeder Weg zieht das Feld nach: Lampe, „Alle an“, „Alle aus“, „Zufallszahl“", async ({ page }) => {
    const imFeld = async () => parseInt(await feld(page, FELD).inputValue(), 16);
    await klicke(page, "Bit 16"); // 45 + 16 = 61
    await expect(zustand(page)).toHaveText(text(61));
    expect(await imFeld()).toBe(61);
    await druecke(page, "Alle an");
    await expect(zustand(page)).toHaveText("Bitmuster 1111 1111 = FF hexadezimal = 255.");
    expect(await imFeld()).toBe(255);
    await druecke(page, "Alle aus");
    await expect(zustand(page)).toHaveText("Bitmuster 0000 0000 = 00 hexadezimal = 0.");
    expect(await imFeld()).toBe(0);
    for (let i = 0; i < 5; i++) {
      await druecke(page, "Zufallszahl");
      const z = await imFeld();
      await expect(zustand(page)).toHaveText(text(z));
    }
  });

  test("0x, führende Nullen und Leerzeichen ändern den Wert nicht", async ({ page }) => {
    for (const eingabe of ["0x3C", "003C", " 3c ", "3 C"]) {
      await fuelle(page, FELD, "7");
      await fuelle(page, FELD, eingabe);
      await expect(zustand(page), `Eingabe „${eingabe}“`).toHaveText(text(60));
    }
  });

  test("Fehleingaben: Hinweis, der letzte gültige Stand bleibt", async ({ page }) => {
    await fuelle(page, FELD, "3C");
    for (const eingabe of ["G1", "#2D", "-1"]) {
      await fuelle(page, FELD, eingabe);
      await expect(zustand(page), `Eingabe „${eingabe}“`).toHaveText(`${text(60)} Hinweis: Erlaubt sind die Ziffern 0 bis 9 und A bis F.`);
    }
    for (const eingabe of ["1FF", "100"]) {
      await fuelle(page, FELD, eingabe);
      await expect(zustand(page), `Eingabe „${eingabe}“`).toHaveText(
        `${text(60)} Hinweis: Ein Byte hat höchstens zwei Hexziffern, also höchstens FF.`);
    }
    await fuelle(page, FELD, "");
    await expect(zustand(page), "leeres Feld").toHaveText(text(60));
  });

  test("eine Lampe und jeder Knopf löschen den Hinweis", async ({ page }) => {
    for (const aktion of [() => klicke(page, "Bit 1"), () => druecke(page, "Alle an"), () => druecke(page, "Alle aus"), () => druecke(page, "Zufallszahl")]) {
      await fuelle(page, FELD, "G1");
      await expect(zustand(page)).toContainText("Hinweis:");
      await aktion();
      await expect(zustand(page)).not.toContainText("Hinweis:");
    }
  });
});

test.describe("11-umwandeln: vom Zehnersystem und zurück", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "11-umwandeln"));

  /**
   * Alle Zustandstexte des Ablaufs. Dividenden und Quotienten entstehen ohne
   * Division: Streicht man die letzte Ziffer von zahl.toString(basis), bleibt der Quotient.
   */
  function ablauf(zahl, basis) {
    const ziffern = zahl.toString(basis).toUpperCase();
    const n = ziffern.length + 2;
    const kopf = (s) => `${de(zahl)} zur Basis ${basis}, Schritt ${s} von ${n}.`;
    const wert = (text) => (text === "" ? 0 : parseInt(text, basis));
    const texte = [kopf(0)];
    for (let k = 0; k < ziffern.length; k++) {
      const dividend = ziffern.slice(0, ziffern.length - k);
      const rest = wert(dividend.slice(-1));
      texte.push(`${kopf(k + 1)} ${de(wert(dividend))} : ${basis} = ${de(wert(dividend.slice(0, -1)))} Rest ${rest}${rest > 9 ? ` = ${dividend.slice(-1)}` : ""}.`);
    }
    texte.push(`${kopf(n - 1)} Ergebnis: ${ziffern}.`);
    const probe = [...ziffern].map((z, i) => `${wert(z)} · ${de(wert("1" + "0".repeat(ziffern.length - 1 - i)))}`).join(" + ");
    texte.push(`${kopf(n)} Probe: ${probe} = ${de(zahl)}.`);
    return texte;
  }

  test("2026 hexadezimal: Reste 10, 14, 7, Ergebnis 7EA und Probe", async ({ page }) => {
    for (const soll of [
      "2026 zur Basis 16, Schritt 0 von 5.",
      "2026 zur Basis 16, Schritt 1 von 5. 2026 : 16 = 126 Rest 10 = A.",
      "2026 zur Basis 16, Schritt 2 von 5. 126 : 16 = 7 Rest 14 = E.",
      "2026 zur Basis 16, Schritt 3 von 5. 7 : 16 = 0 Rest 7.",
      "2026 zur Basis 16, Schritt 4 von 5. Ergebnis: 7EA.",
      "2026 zur Basis 16, Schritt 5 von 5. Probe: 7 · 256 + 14 · 16 + 10 · 1 = 2026.",
    ]) {
      await expect(zustand(page)).toHaveText(soll);
      await druecke(page, "▶");
    }
    // Über den letzten Schritt hinaus geht es nicht.
    await expect(zustand(page)).toContainText("Schritt 5 von 5.");
  });

  test("2026 oktal: Reste 2, 5, 3, 7, Ergebnis 3752", async ({ page }) => {
    await stelle(page, "Zielsystem:", "8");
    for (const soll of [
      "2026 zur Basis 8, Schritt 0 von 6.",
      "2026 zur Basis 8, Schritt 1 von 6. 2026 : 8 = 253 Rest 2.",
      "2026 zur Basis 8, Schritt 2 von 6. 253 : 8 = 31 Rest 5.",
      "2026 zur Basis 8, Schritt 3 von 6. 31 : 8 = 3 Rest 7.",
      "2026 zur Basis 8, Schritt 4 von 6. 3 : 8 = 0 Rest 3.",
      "2026 zur Basis 8, Schritt 5 von 6. Ergebnis: 3752.",
      "2026 zur Basis 8, Schritt 6 von 6. Probe: 3 · 512 + 7 · 64 + 5 · 8 + 2 · 1 = 2026.",
    ]) {
      await expect(zustand(page)).toHaveText(soll);
      await druecke(page, "▶");
    }
  });

  for (const [zahl, basis] of [[45, 16], [0, 16], [65535, 16], [255, 16], [256, 16], [40000, 16], [0, 8], [8, 8], [65535, 8]]) {
    test(`${de(zahl)} zur Basis ${basis}: jeder Schritt stimmt mit toString überein`, async ({ page }) => {
      await stelle(page, "Zielsystem:", basis);
      await fuelle(page, "Zahl:", String(zahl));
      for (const soll of ablauf(zahl, basis)) {
        await expect(zustand(page)).toHaveText(soll);
        await druecke(page, "▶");
      }
    });
  }

  test("◀ geht einen Schritt zurück, ⏮ an den Anfang", async ({ page }) => {
    const texte = ablauf(2026, 16);
    await druecke(page, "▶", 3);
    await druecke(page, "◀");
    await expect(zustand(page)).toHaveText(texte[2]);
    await druecke(page, "⏮");
    await expect(zustand(page)).toHaveText(texte[0]);
  });

  test("eine neue Zahl und ein neues Zielsystem beginnen den Ablauf von vorn", async ({ page }) => {
    await druecke(page, "▶", 3);
    await fuelle(page, "Zahl:", "45");
    await expect(zustand(page)).toHaveText("45 zur Basis 16, Schritt 0 von 4.");
    await druecke(page, "▶", 2);
    await stelle(page, "Zielsystem:", "8");
    await expect(zustand(page)).toHaveText("45 zur Basis 8, Schritt 0 von 4."); // 45 = 55₈: zwei Divisionen
  });

  test("Fehleingaben: Hinweis, die letzte gültige Zahl bleibt, führende Nullen gelten", async ({ page }) => {
    for (const eingabe of ["abc", "65536", "-1", "7EA"]) {
      await fuelle(page, "Zahl:", eingabe);
      await expect(zustand(page), `Eingabe „${eingabe}“`).toHaveText(
        "2026 zur Basis 16, Schritt 0 von 5. Hinweis: Bitte eine ganze Zahl von 0 bis 65.535 eingeben.");
    }
    await fuelle(page, "Zahl:", "");
    await expect(zustand(page), "leeres Feld").toHaveText("2026 zur Basis 16, Schritt 0 von 5.");
    await fuelle(page, "Zahl:", " 0045 ");
    await expect(zustand(page)).toHaveText("45 zur Basis 16, Schritt 0 von 4.");
  });

  test("Tausenderpunkte im Feld sind erlaubt", async ({ page }) => {
    await fuelle(page, "Zahl:", "65.535");
    await expect(zustand(page)).toHaveText("65.535 zur Basis 16, Schritt 0 von 6.");
  });

  test("eine Fehleingabe mitten im Ablauf lässt Zahl und Schritt stehen", async ({ page }) => {
    await druecke(page, "▶", 2);
    await fuelle(page, "Zahl:", "abc");
    await expect(zustand(page)).toHaveText(
      "2026 zur Basis 16, Schritt 2 von 5. 126 : 16 = 7 Rest 14 = E. Hinweis: Bitte eine ganze Zahl von 0 bis 65.535 eingeben.");
  });

  test("ein anderes Zielsystem löscht den Hinweis", async ({ page }) => {
    await fuelle(page, "Zahl:", "abc");
    await expect(zustand(page)).toContainText("Hinweis:");
    await stelle(page, "Zielsystem:", "8");
    await expect(zustand(page)).toHaveText("2026 zur Basis 8, Schritt 0 von 6.");
  });
});

test.describe("11-dateirechte: drei Bit, eine Oktalziffer", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "11-dateirechte"));
  const FELD = "Oktal:";
  const GRUPPEN = ["Besitzer", "Gruppe", "Andere"];
  /** Zustandstext zu drei Oktalziffern. Rechte je Ziffer aus einer Tabelle, nicht gerechnet. */
  const RWX = ["---", "--x", "-w-", "-wx", "r--", "r-x", "rw-", "rwx"];
  const MUSTER = ["000", "001", "010", "011", "100", "101", "110", "111"];
  const text = (ooo) => {
    const z = [...ooo].map(Number);
    return `Rechte ${ooo}: ${z.map((o, i) => `${GRUPPEN[i]} ${RWX[o]}`).join(", ")}. Bitmuster ${z.map((o) => MUSTER[o]).join(" ")}.`;
  };

  test("startet mit 750", async ({ page }) => {
    await expect(zustand(page)).toHaveText("Rechte 750: Besitzer rwx, Gruppe r-x, Andere ---. Bitmuster 111 101 000.");
  });

  test("Beispiele 644 und 640", async ({ page }) => {
    await tippe(page, FELD, "644");
    await expect(zustand(page)).toHaveText("Rechte 644: Besitzer rw-, Gruppe r--, Andere r--. Bitmuster 110 100 100.");
    await tippe(page, FELD, "640");
    await expect(zustand(page)).toHaveText("Rechte 640: Besitzer rw-, Gruppe r--, Andere ---. Bitmuster 110 100 000.");
  });

  test("der Gruppe das Schreibrecht geben macht aus 750 die 770", async ({ page }) => {
    await klicke(page, "Gruppe w");
    await expect(zustand(page)).toHaveText("Rechte 770: Besitzer rwx, Gruppe rwx, Andere ---. Bitmuster 111 111 000.");
    expect(Number(await feld(page, FELD).inputValue())).toBe(770);
  });

  test("jedes der neun Bits hat seinen Wert (r 4, w 2, x 1) und ändert nur die eigene Ziffer", async ({ page }) => {
    await fuelle(page, FELD, "000");
    for (let g = 0; g < 3; g++) {
      for (const [recht, wert] of [["r", 4], ["w", 2], ["x", 1]]) {
        await klicke(page, `${GRUPPEN[g]} ${recht}`);
        const soll = ["0", "0", "0"];
        soll[g] = String(wert);
        await expect(zustand(page)).toHaveText(text(soll.join("")));
        await klicke(page, `${GRUPPEN[g]} ${recht}`);
        await expect(zustand(page)).toHaveText(text("000"));
      }
    }
  });

  test("alle acht Oktalziffern an jeder der drei Stellen", async ({ page }) => {
    for (let o = 0; o < 8; o++) {
      const ooo = `${o}${(o + 3) % 8}${(o + 6) % 8}`;
      await fuelle(page, FELD, ooo);
      await expect(zustand(page)).toHaveText(text(ooo));
    }
  });

  test("„nächstes Beispiel“ geht durch 644, 640, 755, 600, 750 und beginnt wieder bei 644", async ({ page }) => {
    for (const ooo of ["644", "640", "755", "600", "750", "644"]) {
      await druecke(page, "nächstes Beispiel");
      await expect(zustand(page)).toHaveText(text(ooo));
      expect(Number(await feld(page, FELD).inputValue())).toBe(Number(ooo));
    }
  });

  test("50 gilt als 050, dazu 0o, führende Nullen und Leerzeichen", async ({ page }) => {
    for (const [eingabe, ooo] of [["50", "050"], ["0o640", "640"], ["0755", "755"], [" 6 0 0 ", "600"], ["0", "000"]]) {
      await fuelle(page, FELD, eingabe);
      await expect(zustand(page), `Eingabe „${eingabe}“`).toHaveText(text(ooo));
    }
  });

  test("Fehleingaben: Hinweis, der letzte gültige Stand bleibt, Bedienen löscht den Hinweis", async ({ page }) => {
    for (const eingabe of ["8", "79", "rwx", "-7", "8888"]) {
      await fuelle(page, FELD, eingabe);
      await expect(zustand(page), `Eingabe „${eingabe}“`).toHaveText(`${text("750")} Hinweis: Eine Oktalziffer geht von 0 bis 7.`);
    }
    for (const eingabe of ["1000", "7777"]) {
      await fuelle(page, FELD, eingabe);
      await expect(zustand(page), `Eingabe „${eingabe}“`).toHaveText(
        `${text("750")} Hinweis: Hier sind es höchstens drei Oktalziffern, eine je Gruppe.`);
    }
    await fuelle(page, FELD, "");
    await expect(zustand(page), "leeres Feld").toHaveText(text("750"));
    await fuelle(page, FELD, "8");
    await klicke(page, "Andere r");
    await expect(zustand(page)).toHaveText(text("754"));
    await fuelle(page, FELD, "8");
    await druecke(page, "nächstes Beispiel");
    await expect(zustand(page)).not.toContainText("Hinweis:");
  });
});

test.describe("11-farbmischer: Gesamtbild #RRGGBB", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "11-farbmischer"));
  const FELD = "Farbcode:";
  const KANAELE = ["Rot:", "Grün:", "Blau:"];
  const text = (r, g, b) => `Farbe #${hex(r, 2)}${hex(g, 2)}${hex(b, 2)}: Rot ${r}, Grün ${g}, Blau ${b}.`;
  const regler = (page) => Promise.all(KANAELE.map(async (n) => Number(await page.getByRole("slider", { name: n, exact: true }).inputValue())));
  const code = async (page) => (await feld(page, FELD).inputValue()).replace("#", "").toUpperCase();

  test("startet mit dem Gelb der Lampen #F2B705", async ({ page }) => {
    await expect(zustand(page)).toHaveText("Farbe #F2B705: Rot 242, Grün 183, Blau 5.");
    expect(await regler(page)).toEqual([242, 183, 5]);
    expect(await code(page)).toBe("F2B705");
  });

  test("ein Farbcode mit oder ohne #, groß oder klein, stellt die drei Regler", async ({ page }) => {
    for (const [eingabe, r, g, b] of [["#2F6FD6", 47, 111, 214], ["ff8000", 255, 128, 0], ["#808080", 128, 128, 128], [" 00 0a FF ", 0, 10, 255]]) {
      await fuelle(page, FELD, eingabe);
      await expect(zustand(page), `Eingabe „${eingabe}“`).toHaveText(text(r, g, b));
      expect(await regler(page)).toEqual([r, g, b]);
    }
  });

  test("jeder Regler ändert nur seine beiden Hexziffern, auch unter 16 bleiben es zwei", async ({ page }) => {
    await stelle(page, "Grün:", 10);
    await expect(zustand(page)).toHaveText("Farbe #F20A05: Rot 242, Grün 10, Blau 5.");
    await stelle(page, "Rot:", 0);
    await expect(zustand(page)).toHaveText("Farbe #000A05: Rot 0, Grün 10, Blau 5.");
    await stelle(page, "Blau:", 255);
    await expect(zustand(page)).toHaveText("Farbe #000AFF: Rot 0, Grün 10, Blau 255.");
    expect(await code(page)).toBe("000AFF");
  });

  test("alle Regler auf 0 sind #000000, alle auf 255 #FFFFFF", async ({ page }) => {
    for (const [wert, soll] of [[0, "Farbe #000000: Rot 0, Grün 0, Blau 0."], [255, "Farbe #FFFFFF: Rot 255, Grün 255, Blau 255."]]) {
      for (const kanal of KANAELE) await stelle(page, kanal, wert);
      await expect(zustand(page)).toHaveText(soll);
    }
  });

  test("„Zufallsfarbe“: Zustand, Regler und Farbcode passen zusammen", async ({ page }) => {
    for (let i = 0; i < 5; i++) {
      await druecke(page, "Zufallsfarbe");
      const [r, g, b] = await regler(page);
      await expect(zustand(page)).toHaveText(text(r, g, b));
      expect(await code(page)).toBe(hex(r, 2) + hex(g, 2) + hex(b, 2));
    }
  });

  test("Fehleingaben: Hinweis, die letzte Farbe bleibt, falsche Zeichen haben Vorrang", async ({ page }) => {
    const start = text(242, 183, 5);
    for (const [eingabe, hinweis] of [
      ["#FF80", "Ein Farbcode hat genau sechs Hexziffern, zwei je Farbe."],
      ["1234567", "Ein Farbcode hat genau sechs Hexziffern, zwei je Farbe."],
      ["00FF8000", "Ein Farbcode hat genau sechs Hexziffern, zwei je Farbe."],
      ["0xFF8000", "Erlaubt sind die Ziffern 0 bis 9 und A bis F."],
      ["GG0000", "Erlaubt sind die Ziffern 0 bis 9 und A bis F."],
      ["#XY", "Erlaubt sind die Ziffern 0 bis 9 und A bis F."],
    ]) {
      await fuelle(page, FELD, eingabe);
      await expect(zustand(page), `Eingabe „${eingabe}“`).toHaveText(`${start} Hinweis: ${hinweis}`);
    }
    await fuelle(page, FELD, "");
    await expect(zustand(page), "leeres Feld").toHaveText(start);
  });

  test("ein Regler und „Zufallsfarbe“ löschen den Hinweis", async ({ page }) => {
    await fuelle(page, FELD, "#XY");
    await stelle(page, "Blau:", 6);
    await expect(zustand(page)).toHaveText(text(242, 183, 6));
    await fuelle(page, FELD, "#XY");
    await druecke(page, "Zufallsfarbe");
    await expect(zustand(page)).not.toContainText("Hinweis:");
  });
});

test.describe("11-trainer: Umrechnen zwischen den Systemen", () => {
  test.beforeEach(async ({ page }) => oeffne(page, "11-trainer"));

  /** Zahl ohne tiefgestellte Basis, Vorsatz, Leerzeichen und zweite Schreibweise in Klammern. */
  const blank = (t) => t.split(" (")[0].replace(/[₀-₉\s]/g, "").replace(/^0[xo]/i, "").toUpperCase();
  const loesung = async (page) => blank(await trainerLoesung(page));
  const antworte = async (page, text) => {
    await fuelle(page, "Deine Antwort:", text);
    await druecke(page, "Prüfen");
    return page.locator(".rueckmeldung");
  };
  /** Steht die Zahl in dieser Schreibweise in der Frage? Gruppen im Bitmuster werden vorher geschlossen. */
  const inFrage = async (page, zahl) => {
    const frage = (await page.locator(".frage").textContent()).replace(/([01]) (?=[01])/g, "$1");
    return new RegExp(`(^|[^0-9A-F])0*${zahl}($|[^0-9A-F])`, "i").test(frage);
  };

  test("die Auswahl nennt alle sechs Stufen", async ({ page }) => {
    const optionen = page.getByRole("combobox", { name: "Stufe:" }).locator("option");
    await expect(optionen).toHaveText(["binär → hex", "hex → binär", "hex → dezimal", "dezimal → hex", "oktal", "Mischung"]);
    expect(await optionen.evaluateAll((l) => l.map((o) => o.value))).toEqual(["bh", "hb", "hd", "dh", "okt", "mix"]);
  });

  for (const stufe of ["bh", "hb", "hd", "dh", "okt", "mix"]) {
    test(`Stufe ${stufe}: gezeigte Lösungen werden als richtig erkannt`, async ({ page }) => {
      await loeseAufgaben(page, stufe, 10);
    });
  }

  // Aus der Lösung wird zurückgerechnet, welche Zahl in der Frage stehen muss.
  for (const [stufe, basisLoesung, gegeben] of [
    ["bh", 16, (z) => z.toString(2)],
    ["hb", 2, (z) => z.toString(16)],
    ["hd", 10, (z) => z.toString(16)],
    ["dh", 16, (z) => z.toString(10)],
  ]) {
    test(`Stufe ${stufe}: Lösung passt zur Frage, 16 bis 255, mit Hexziffer von A bis F`, async ({ page }) => {
      await stelle(page, "Stufe:", stufe);
      for (let i = 0; i < 15; i++) {
        await druecke(page, "Neue Aufgabe");
        const l = await loesung(page), z = parseInt(l, basisLoesung);
        expect(await inFrage(page, gegeben(z)), `Lösung ${l}, Frage: ${await page.locator(".frage").textContent()}`).toBe(true);
        expect(z).toBeGreaterThanOrEqual(16);
        expect(z).toBeLessThanOrEqual(255);
        expect(hex(z)).toMatch(/[A-F]/);
      }
    });
  }

  test("Stufe okt: beide Richtungen kommen vor, Lösung passt zur Frage, drei Oktalziffern", async ({ page }) => {
    await stelle(page, "Stufe:", "okt");
    const richtungen = new Set();
    // Bei gleicher Wahrscheinlichkeit fehlt eine Richtung nach 20 Aufgaben nur in 2 von einer Million Läufen.
    for (let i = 0; i < 20; i++) {
      await druecke(page, "Neue Aufgabe");
      const l = await loesung(page);
      const nachOktal = l.length === 3; // ein Bitmuster ab 64 hat mindestens sieben Stellen
      richtungen.add(nachOktal);
      const z = parseInt(l, nachOktal ? 8 : 2);
      expect(await inFrage(page, z.toString(nachOktal ? 2 : 8)), `Lösung ${l}`).toBe(true);
      expect(z).toBeGreaterThanOrEqual(64);
      expect(z).toBeLessThanOrEqual(511);
    }
    expect(richtungen.size).toBe(2);
  });

  test("Hexzahlen gelten groß, klein, mit 0x, Leerzeichen und führender Null, eine falsche nicht", async ({ page }) => {
    for (const stufe of ["bh", "dh"]) {
      await stelle(page, "Stufe:", stufe);
      const l = await loesung(page);
      for (const t of [l, l.toLowerCase(), `0x${l}`, ` ${l} `, `${l[0]} ${l[1]}`, `0${l}`]) {
        await expect(await antworte(page, t), `${stufe} „${t}“`).toHaveText("Richtig!");
      }
      await expect(await antworte(page, hex(parseInt(l, 16) ^ 1))).toContainText("Noch nicht.");
    }
  });

  test("Bitmuster gelten mit und ohne Gruppen und führende Nullen, ein falsches nicht", async ({ page }) => {
    await stelle(page, "Stufe:", "hb");
    const z = parseInt(await loesung(page), 2);
    const voll = bin(z, 8);
    for (const t of [voll, z.toString(2), `${voll.slice(0, 4)} ${voll.slice(4)}`]) {
      await expect(await antworte(page, t), `„${t}“`).toHaveText("Richtig!");
    }
    await expect(await antworte(page, bin(z ^ 1, 8))).toContainText("Noch nicht.");
  });

  test("Oktalzahlen gelten auch mit 0o, Bitmuster in Dreiergruppen", async ({ page }) => {
    await stelle(page, "Stufe:", "okt");
    const offen = new Set(["oktal", "binär"]);
    for (let i = 0; i < 30 && offen.size; i++) {
      await druecke(page, "Neue Aufgabe");
      const l = await loesung(page);
      const art = l.length === 3 ? "oktal" : "binär";
      if (!offen.delete(art)) continue;
      const voll = l.padStart(9, "0");
      const formen = art === "oktal" ? [l, `0o${l}`, `0${l}`] : [voll, voll.match(/.{3}/g).join(" ")];
      for (const t of formen) await expect(await antworte(page, t), `„${t}“`).toHaveText("Richtig!");
    }
    expect([...offen]).toEqual([]);
  });

  test("der Rechenweg zeigt Gruppen, Stellenwerte oder die Restwertmethode", async ({ page }) => {
    const weg = page.locator(".rechenweg");
    for (const stufe of ["bh", "hb"]) {
      await stelle(page, "Stufe:", stufe);
      const z = parseInt(await loesung(page), stufe === "bh" ? 16 : 2);
      for (const nibble of [z >> 4, z & 15]) {
        await expect(weg, stufe).toContainText(bin(nibble, 4));
        await expect(weg, stufe).toContainText(hex(nibble));
      }
    }
    await stelle(page, "Stufe:", "hd");
    const hd = Number(await loesung(page));
    await expect(weg).toContainText(`${hd >> 4} · 16 + ${hd & 15} · 1`);
    await stelle(page, "Stufe:", "dh");
    const dh = parseInt(await loesung(page), 16);
    await expect(weg).toContainText(`${dh} : 16 = ${dh >> 4} Rest ${dh & 15}`);
  });
});
