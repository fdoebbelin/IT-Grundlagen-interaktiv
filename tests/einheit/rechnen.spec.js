// Einheitentests für schaubilder/rechnen.js: die reine Rechnung hinter den Schaubildern.
// Kein Browser nötig. Aufruf: npm run test:einheit
//
// Referenz ist, wo es geht, die eingebaute Rechnung von JavaScript
// (toString, parseInt, Int8Array, Bitoperatoren), nicht dieselbe Rechnung noch einmal.
//
// Viele Tests probieren alle Eingaben eines Bereichs durch. Damit das schnell bleibt,
// sammelt `abweichungen()` erst alle Fälle, in denen Ergebnis und Referenz verschieden
// sind, und prüft am Ende einmal, dass die Liste leer ist. Schlägt ein Test fehl,
// zeigt der Bericht die ersten Abweichungen mit Eingabe, Ergebnis und Erwartung.

const { test, expect } = require("@playwright/test");
const R = require("../../schaubilder/rechnen.js");

/** Sammelt Abweichungen: pruefe(eingabe, ergebnis, erwartet). */
function abweichungen() {
  const liste = [];
  const pruefe = (eingabe, ergebnis, erwartet) => {
    if (ergebnis !== erwartet && liste.length < 10) liste.push({ eingabe, ergebnis, erwartet });
  };
  return { liste, pruefe };
}

/** Bitmuster mit Vorzeichen lesen, per Bitoperator (bits ≤ 31). */
const vzReferenz = (muster, bits) => (muster << (32 - bits)) >> (32 - bits);

test.describe("Modul 10: Stellenwertsysteme", () => {
  test("zuBasis stimmt mit toString überein", () => {
    const { liste, pruefe } = abweichungen();
    for (const basis of [2, 3, 5, 8, 10, 16]) {
      for (let zahl = 0; zahl <= 5000; zahl++) {
        pruefe({ zahl, basis }, R.zuBasis(zahl, basis), zahl.toString(basis).toUpperCase());
      }
    }
    expect(liste).toEqual([]);
    expect(R.zuBasis(45, 2, 8)).toBe("00101101");
    expect(R.zuBasis(255, 16)).toBe("FF");
  });

  test("vonBasis stimmt mit parseInt überein und lehnt Ungültiges ab", () => {
    const { liste, pruefe } = abweichungen();
    for (const basis of [2, 3, 8, 10, 16]) {
      for (let zahl = 0; zahl <= 5000; zahl += 7) {
        const text = zahl.toString(basis);
        pruefe({ text, basis }, R.vonBasis(text, basis), parseInt(text, basis));
      }
    }
    expect(liste).toEqual([]);
    expect(R.vonBasis("1011 0110", 2)).toBe(182);
    expect(R.vonBasis("0010_1101", 2)).toBe(45);
    expect(R.vonBasis("ff", 16)).toBe(255);
    expect(R.vonBasis("102", 2)).toBeNaN();
    expect(R.vonBasis("", 2)).toBeNaN();
    expect(R.vonBasis("12a", 10)).toBeNaN();
  });

  test("zerlegung: Summe der Beiträge ergibt die Zahl", () => {
    const { liste, pruefe } = abweichungen();
    for (const basis of [2, 10]) {
      for (let zahl = 0; zahl <= 3000; zahl++) {
        const teile = R.zerlegung(zahl, basis);
        pruefe({ zahl, basis }, teile.reduce((s, t) => s + t.beitrag, 0), zahl);
        pruefe({ zahl, basis, was: "letzter Stellenwert" }, teile.at(-1).stellenwert, 1);
      }
    }
    expect(liste).toEqual([]);
    expect(R.zerlegung(304, 10).map((t) => t.beitrag)).toEqual([300, 0, 4]);
  });

  test("restwertSchritte: Reste von unten nach oben ergeben die Zahl", () => {
    const { liste, pruefe } = abweichungen();
    for (const basis of [2, 3, 8]) {
      for (let zahl = 0; zahl <= 3000; zahl++) {
        const schritte = R.restwertSchritte(zahl, basis);
        pruefe({ zahl, basis }, schritte.map((s) => s.rest).reverse().join(""), zahl.toString(basis));
        for (const s of schritte) pruefe({ zahl, basis, schritt: s }, s.quotient * basis + s.rest, s.dividend);
        pruefe({ zahl, basis, was: "letzter Quotient" }, schritte.at(-1).quotient, 0);
      }
    }
    expect(liste).toEqual([]);
    expect(R.restwertSchritte(45, 2).map((s) => s.rest)).toEqual([1, 0, 1, 1, 0, 1]);
  });

  test("subtraktionsSchritte: gepasste Stellenwerte ergeben die Bits", () => {
    const { liste, pruefe } = abweichungen();
    for (let zahl = 0; zahl <= 255; zahl++) {
      const schritte = R.subtraktionsSchritte(zahl, 8);
      pruefe({ zahl, was: "Anzahl" }, schritte.length, 8);
      pruefe({ zahl }, schritte.map((s) => (s.passt ? 1 : 0)).join(""), zahl.toString(2).padStart(8, "0"));
      pruefe({ zahl, was: "Rest" }, schritte.at(-1).nachher, 0);
    }
    expect(liste).toEqual([]);
  });

  test("bitsNoetig", () => {
    expect(R.bitsNoetig(0)).toBe(1);
    expect(R.bitsNoetig(1)).toBe(1);
    expect(R.bitsNoetig(2)).toBe(2);
    expect(R.bitsNoetig(255)).toBe(8);
    expect(R.bitsNoetig(256)).toBe(9);
    expect(R.bitsNoetig(1000)).toBe(10);
    expect(R.bitsNoetig(1023)).toBe(10);
    expect(R.bitsNoetig(1024)).toBe(11);
    const { liste, pruefe } = abweichungen();
    for (let zahl = 1; zahl <= 5000; zahl++) pruefe({ zahl }, R.bitsNoetig(zahl), zahl.toString(2).length);
    expect(liste).toEqual([]);
  });

  test("gruppiere und deutsch", () => {
    expect(R.gruppiere("10110110")).toBe("1011 0110");
    expect(R.gruppiere("101101")).toBe("10 1101");
    expect(R.gruppiere("1")).toBe("1");
    expect(R.deutsch(1024)).toBe("1024");
    expect(R.deutsch(65536)).toBe("65.536");
    expect(R.deutsch(4294967296)).toBe("4.294.967.296");
    expect(R.deutsch(-12345)).toBe("-12.345");
  });
});

// Referenz für Modul 12 sind die Ganzzahl-Arrays und Bitoperatoren von JavaScript,
// die genau so mit fester Bitbreite und Zweierkomplement rechnen.
test.describe("Modul 11: Hexadezimal und Oktal", () => {
  test("restwertSchritte zur Basis 16 und 8: Reste von unten nach oben wie toString, bis 65.535", () => {
    const { liste, pruefe } = abweichungen();
    for (const basis of [16, 8]) {
      for (let zahl = 0; zahl <= 65535; zahl += zahl < 5000 ? 1 : 13) {
        const reste = R.restwertSchritte(zahl, basis).map((s) => s.rest).reverse();
        pruefe({ zahl, basis }, reste.map((r) => r.toString(16)).join(""), zahl.toString(basis));
      }
    }
    expect(liste).toEqual([]);
    expect(R.restwertSchritte(2026, 16)).toEqual([
      { dividend: 2026, quotient: 126, rest: 10 }, { dividend: 126, quotient: 7, rest: 14 }, { dividend: 7, quotient: 0, rest: 7 },
    ]);
  });

  test("zerlegung zur Basis 16 und 8: Ziffer mal Stellenwert ergibt zusammen die Zahl", () => {
    const { liste, pruefe } = abweichungen();
    for (const basis of [16, 8]) {
      for (let zahl = 0; zahl <= 65535; zahl += 7) {
        const teile = R.zerlegung(zahl, basis);
        pruefe({ zahl, basis }, teile.reduce((s, t) => s + t.beitrag, 0), zahl);
        pruefe({ zahl, basis, was: "Ziffern" }, teile.map((t) => t.ziffer.toString(16)).join(""), zahl.toString(basis));
      }
    }
    expect(liste).toEqual([]);
    expect(R.zerlegung(2026, 16).map((t) => [t.ziffer, t.stellenwert])).toEqual([[7, 256], [14, 16], [10, 1]]);
  });
});

test.describe("Modul 12: Binär rechnen", () => {
  test("mitVorzeichen stimmt mit Int8Array, Int16Array und Bitoperatoren überein", () => {
    const { liste, pruefe } = abweichungen();
    for (let muster = 0; muster < 256; muster++) pruefe({ muster, bits: 8 }, R.mitVorzeichen(muster, 8), new Int8Array([muster])[0]);
    for (let muster = 0; muster < 65536; muster += 13) pruefe({ muster, bits: 16 }, R.mitVorzeichen(muster, 16), new Int16Array([muster])[0]);
    for (let muster = 0; muster < 16; muster++) pruefe({ muster, bits: 4 }, R.mitVorzeichen(muster, 4), vzReferenz(muster, 4));
    expect(liste).toEqual([]);
    expect(R.bereichMitVorzeichen(8)).toEqual([-128, 127]);
    expect(R.bereichMitVorzeichen(4)).toEqual([-8, 7]);
  });

  test("zweierkomplement liefert das Muster von −x wie Uint8Array", () => {
    const { liste, pruefe } = abweichungen();
    for (let x = -128; x <= 127; x++) {
      const muster = new Uint8Array([x])[0];
      pruefe({ x, was: "zweierkomplement" }, R.zweierkomplement(muster, 8), new Uint8Array([-x])[0]);
      pruefe({ x, was: "invertiere" }, R.invertiere(muster, 8), ~muster & 0xff);
    }
    expect(liste).toEqual([]);
    expect(R.zweierkomplement(0, 8)).toBe(0);
    expect(R.zweierkomplement(128, 8)).toBe(128); // −128 hat kein positives Gegenstück
    expect(R.zweierkomplement(0b0101, 4)).toBe(0b1011);
  });

  test("addiere: Ergebnis, Übertrag, Überlauf und Spalten", () => {
    const { liste, pruefe } = abweichungen();
    for (const bits of [4, 8]) {
      const grenze = 2 ** bits;
      for (let a = 0; a < grenze; a++) {
        for (let b = 0; b < grenze; b++) {
          const r = R.addiere(a, b, bits);
          pruefe({ a, b, bits, was: "ergebnis" }, r.ergebnis, (a + b) & (grenze - 1));
          pruefe({ a, b, bits, was: "uebertrag" }, r.uebertrag, a + b >= grenze ? 1 : 0);
          const echt = vzReferenz(a, bits) + vzReferenz(b, bits);
          pruefe({ a, b, bits, was: "ueberlauf" }, r.ueberlauf, echt !== vzReferenz(r.ergebnis, bits));
          // Jede Spalte rechnet richtig, und der Übertrag wandert weiter.
          r.spalten.forEach((s, i) => {
            pruefe({ a, b, bits, spalte: i }, s.a + s.b + s.ein, s.summe + 2 * s.aus);
            if (i > 0) pruefe({ a, b, bits, spalte: i, was: "ein" }, s.ein, r.spalten[i - 1].aus);
          });
        }
      }
    }
    expect(liste).toEqual([]);
    // Beispiel aus Modul 12, Teil 1: 91 + 46 = 137
    const r = R.addiere(0b01011011, 0b00101110, 8);
    expect(r.ergebnis).toBe(0b10001001);
    expect(r.spalten.map((s) => s.aus)).toEqual([0, 1, 1, 1, 1, 1, 1, 0]);
  });

  test("subtrahiere stimmt mit Uint8Array und Int8Array überein", () => {
    const { liste, pruefe } = abweichungen();
    for (let a = 0; a < 256; a++) {
      for (let b = 0; b < 256; b++) {
        const r = R.subtrahiere(a, b, 8);
        pruefe({ a, b, was: "ergebnis" }, r.ergebnis, new Uint8Array([a - b])[0]);
        pruefe({ a, b, was: "negB" }, r.negB, new Uint8Array([-b])[0]);
        // ohne Vorzeichen: Übertrag 1 genau dann, wenn a ≥ b (für b = 0 ist −b = 0, kein Übertrag)
        if (b !== 0) pruefe({ a, b, was: "uebertrag" }, r.uebertrag, a >= b ? 1 : 0);
        const echt = new Int8Array([a])[0] - new Int8Array([b])[0];
        pruefe({ a, b, was: "ueberlauf" }, r.ueberlauf, echt !== new Int8Array([r.ergebnis])[0]);
      }
    }
    expect(liste).toEqual([]);
  });

  test("schiebe: links wie << mit Maske, rechts wie >>>", () => {
    const { liste, pruefe } = abweichungen();
    for (let muster = 0; muster < 256; muster++) {
      const l = R.schiebe(muster, 8, "links");
      pruefe({ muster, links: "ergebnis" }, l.ergebnis, (muster << 1) & 0xff);
      pruefe({ muster, links: "heraus" }, l.heraus, muster >>> 7);
      const r = R.schiebe(muster, 8, "rechts");
      pruefe({ muster, rechts: "ergebnis" }, r.ergebnis, muster >>> 1);
      pruefe({ muster, rechts: "heraus" }, r.heraus, muster & 1);
    }
    expect(liste).toEqual([]);
  });
});

test.describe("Modul 23: Busse und Speicher", () => {
  test("adressen: 2ⁿ wie mit BigInt geschoben", () => {
    for (let bits = 0; bits <= 52; bits++) expect(BigInt(R.adressen(bits))).toBe(1n << BigInt(bits));
    expect(R.adressen(16)).toBe(65536);
    expect(R.adressen(20)).toBe(1048576); // Intel 8086: 1 MiB
    expect(() => R.adressen(-1)).toThrow();
    expect(() => R.adressen(2.5)).toThrow();
  });

  test("groesseText: Beispiele und Hin-und-zurück mit liesGroesse", () => {
    expect(R.groesseText(1)).toBe("1 Byte");
    expect(R.groesseText(512)).toBe("512 Byte");
    expect(R.groesseText(1536)).toBe("1536 Byte");
    expect(R.groesseText(1024)).toBe("1 KiB");
    expect(R.groesseText(65536)).toBe("64 KiB");
    expect(R.groesseText(1048576)).toBe("1 MiB");
    expect(R.groesseText(4294967296)).toBe("4 GiB");
    expect(R.groesseText(2 ** 40)).toBe("1024 GiB"); // Tausenderpunkt erst ab fünf Stellen
    expect(R.groesseText(2 ** 44)).toBe("16.384 GiB");
    const { liste, pruefe } = abweichungen();
    for (let k = 0; k <= 40; k++) pruefe({ k }, R.liesGroesse(R.groesseText(2 ** k)), 2 ** k);
    for (let bytes = 1; bytes <= 5000; bytes++) pruefe({ bytes }, R.liesGroesse(R.groesseText(bytes)), bytes);
    expect(liste).toEqual([]);
  });

  test("liesGroesse: Schreibweisen und Ungültiges", () => {
    expect(R.liesGroesse("64 KiB")).toBe(65536);
    expect(R.liesGroesse("64kib")).toBe(65536);
    expect(R.liesGroesse("  64   KiB ")).toBe(65536);
    expect(R.liesGroesse("65.536 Byte")).toBe(65536);
    expect(R.liesGroesse("65536 B")).toBe(65536);
    expect(R.liesGroesse("0,5 KiB")).toBe(512);
    expect(R.liesGroesse("4 GiB")).toBe(4294967296);
    expect(R.liesGroesse("1 MiB")).toBe(1048576);
    for (const unsinn of ["", "abc", "64", "64 KB", "64 MB", "KiB", "-1 KiB", "1,5 Byte", "65.53 Byte"]) {
      expect(R.liesGroesse(unsinn), unsinn).toBeNaN();
    }
  });

  test("zugriffe: so oft, wie ein Datenbus Bytes tragen muss", () => {
    const { liste, pruefe } = abweichungen();
    for (const bits of [8, 16, 32, 64]) {
      for (let bytes = 0; bytes <= 2000; bytes++) {
        // Referenz: Stück für Stück übertragen und zählen
        let rest = bytes, n = 0;
        while (rest > 0) { rest -= bits / 8; n++; }
        pruefe({ bytes, bits }, R.zugriffe(bytes, bits), n);
      }
    }
    expect(liste).toEqual([]);
    expect(R.zugriffe(8, 8)).toBe(8);
    expect(R.zugriffe(8, 64)).toBe(1);
    expect(() => R.zugriffe(8, 12)).toThrow();
  });

  test("fuehreAus: Programme rechnen richtig, Befehle und Daten über die Busse", () => {
    const { PROGRAMME: P } = R;
    const a = P.addieren.daten;
    expect(R.fuehreAus(P.addieren).speicher[10]).toBe(a[8] + a[9]);
    expect(R.fuehreAus(P.subtrahieren).speicher[10]).toBe(a[8] - a[9]);
    const d = P.dreisumme.daten;
    expect(R.fuehreAus(P.dreisumme).speicher[11]).toBe(d[8] + d[9] + d[10]);
    // von Hand gezählt (Modul 23, Teil 5)
    expect(R.fuehreAus(P.addieren, "neumann").takte).toHaveLength(7);
    expect(R.fuehreAus(P.addieren, "harvard").takte).toHaveLength(4);
    expect(R.fuehreAus(P.dreisumme, "neumann").takte).toHaveLength(9);
    expect(R.fuehreAus(P.dreisumme, "harvard").takte).toHaveLength(5);
    expect(R.befehlText(P.addieren.befehle[0])).toBe("LADE 8");
    expect(R.befehlText(P.addieren.befehle[3])).toBe("HALT");

    for (const [name, programm] of Object.entries(P)) {
      const n = programm.befehle.length;
      const vn = R.fuehreAus(programm, "neumann").takte;
      const hv = R.fuehreAus(programm, "harvard").takte;
      const text = (z) => `${z.art} ${z.adresse} ${z.wert}`;
      // Beide Architekturen machen dieselben Zugriffe, nur anders auf Takte verteilt.
      expect(hv.flat().map(text).sort(), name).toEqual(vn.flat().map(text).sort());
      // Jeder Befehl wird genau einmal geholt, von Adresse 0 an.
      expect(vn.flat().filter((z) => z.art === "befehl").map((z) => z.adresse), name).toEqual([...Array(n).keys()]);
      // Von Neumann: ein Zugriff je Takt.
      for (const takt of vn) expect(takt, name).toHaveLength(1);
      // Harvard: höchstens ein Befehl und ein Datenzugriff je Takt.
      for (const takt of hv) {
        expect(takt.filter((z) => z.art === "befehl").length, name).toBeLessThanOrEqual(1);
        expect(takt.filter((z) => z.art !== "befehl").length, name).toBeLessThanOrEqual(1);
      }
      // Ein Datenzugriff kommt immer nach dem Holen seines Befehls.
      for (const takte of [vn, hv]) {
        const reihenfolge = takte.flatMap((t, i) => t.map((z) => ({ ...z, takt: i })));
        for (const z of reihenfolge.filter((z) => z.art !== "befehl")) {
          const geholt = reihenfolge.find((h) => h.art === "befehl" && h.befehl === z.befehl);
          expect(geholt.takt, name).toBeLessThan(z.takt);
        }
      }
    }
  });
});

test.describe("Modul 24: Der Kleine Klaus", () => {
  // Codes von Hand aus dem Fachvertrag, nicht aus rechnen.js
  const CODES = {
    HALT: "0000", LADE: "0001", SPEICHERE: "0010", ADDIERE: "0011", SUBTRAHIERE: "0100",
    SPRINGE: "0101", "SPRINGE WENN NULL": "0110", "SPRINGE WENN ÜBERTRAG": "0111",
  };
  const ZAHLEN = [0, 1, 2, 5, 7, 13, 20, 100, 127, 128, 200, 254, 255];
  const befehle = (lauf) => lauf.zustaende.filter((z) => z.phase === "ausfuehren").length;

  test("kodiere und dekodiere: Befehlscode links, Adresse rechts", () => {
    const { liste, pruefe } = abweichungen();
    for (const [op, code] of Object.entries(CODES)) {
      for (let adresse = 0; adresse < 16; adresse++) {
        const muster = code + adresse.toString(2).padStart(4, "0");
        const byte = parseInt(muster, 2);
        pruefe({ op, adresse }, R.kodiere({ op, adresse }), byte);
        pruefe({ muster }, R.musterText(byte), `${muster.slice(0, 4)} ${muster.slice(4)}`);
        pruefe({ byte, was: "op" }, R.dekodiere(byte).op, op);
        pruefe({ byte, was: "adresse" }, R.dekodiere(byte).adresse, op === "HALT" ? undefined : adresse);
      }
    }
    for (let byte = 128; byte < 256; byte++) pruefe({ byte }, R.dekodiere(byte).op, null);
    expect(liste).toEqual([]);
    expect(R.kodiere({ op: "HALT" })).toBe(0);
    expect(() => R.kodiere({ op: "LADE", adresse: 16 })).toThrow();
    expect(() => R.kodiere({ op: "TANZE", adresse: 1 })).toThrow();
  });

  test("die Programme rechnen für kleine, große und Randwerte richtig", () => {
    const soll = {
      addieren: (a, b) => (a + b) & 255,
      subtrahieren: (a, b) => (a - b) & 255,
      groesser: Math.max,
      deckel: (a, b) => Math.min(a + b, 255),
      malnehmen: (a, b) => (a * b) & 255,
    };
    const { liste, pruefe } = abweichungen();
    for (const [name, rechne] of Object.entries(soll)) {
      const p = R.KLAUS[name];
      for (const a of ZAHLEN) {
        for (const b of ZAHLEN) {
          const lauf = R.klausLauf(p, { [p.a]: a, [p.b]: b });
          pruefe({ name, a, b, was: "Ende" }, lauf.ende, true);
          pruefe({ name, a, b }, lauf.zustaende.at(-1).speicher[p.ergebnis], rechne(a, b));
        }
      }
    }
    expect(liste).toEqual([]);
  });

  test("Flags: Null und Übertrag nach Addieren und Subtrahieren", () => {
    const { liste, pruefe } = abweichungen();
    for (const [name, rechne, ueb] of [
      ["addieren", (a, b) => a + b, (a, b) => a + b > 255],
      ["subtrahieren", (a, b) => a - b, (a, b) => a >= b],
    ]) {
      for (const a of ZAHLEN) {
        for (const b of ZAHLEN) {
          const ende = R.klausLauf(R.KLAUS[name], { 8: a, 9: b }).zustaende.at(-1);
          pruefe({ name, a, b, flag: "Null" }, ende.null, Number((rechne(a, b) & 255) === 0));
          pruefe({ name, a, b, flag: "Übertrag" }, ende.uebertrag, Number(ueb(a, b)));
        }
      }
    }
    expect(liste).toEqual([]);
  });

  test("die Programme aus Modul 23 laufen unverändert", () => {
    for (const [name, programm] of Object.entries(R.PROGRAMME)) {
      const klaus = R.klausLauf(programm).zustaende.at(-1).speicher;
      const alt = R.fuehreAus(programm).speicher;
      for (const zelle of Object.keys(programm.daten)) expect(klaus[zelle], `${name}, Zelle ${zelle}`).toBe(alt[zelle]);
    }
  });

  test("Befehlszyklus: drei Phasen je Befehl, Befehlszähler rückt beim Holen vor", () => {
    const { zustaende } = R.klausLauf(R.KLAUS.addieren);
    expect(zustaende.slice(1).map((z) => z.phase)).toEqual(Array(4).fill(["holen", "dekodieren", "ausfuehren"]).flat());
    expect(zustaende.filter((z) => z.phase === "holen").map((z) => z.bz)).toEqual([1, 2, 3, 4]);
    // frühere Zustände bleiben unverändert, wenn später gespeichert wird
    expect(zustaende[0].speicher[10]).toBe(0);
    expect(zustaende.at(-1).speicher[10]).toBe(12);
  });

  test("Herunterzählen: 3n + 1 Befehle, ab 0 sind es 256 Runden", () => {
    for (let n = 1; n <= 255; n++) expect(befehle(R.klausLauf(R.KLAUS.herunterzaehlen, { 8: n }))).toBe(3 * n + 1);
    expect(befehle(R.klausLauf(R.KLAUS.herunterzaehlen, { 8: 0 }))).toBe(769);
  });

  test("Endlosschleife und unbekannter Befehl", () => {
    const endlos = R.klausLauf({ befehle: [{ op: "SPRINGE", adresse: 0 }], daten: {} }, {}, 50);
    expect(endlos.ende).toBe(false);
    expect(befehle(endlos)).toBe(50);
    const unbekannt = R.klausLauf({ befehle: [], daten: { 0: 200 } });
    expect(unbekannt.ende).toBe(true);
    expect(R.klausText(unbekannt.zustaende.at(-1))).toBe("Unbekannter Befehl. Der Rechner hält an.");
  });
});

test.describe("Modul 26: CPU, GPU und NPU", () => {
  // Modellwerte aus dem Fachvertrag, hier absichtlich noch einmal von Hand
  const MODELL = { CPU: [4, 1, 0, 8], GPU: [128, 4, 8, 32], NPU: [16, 1, 0, 2] };

  /** Unabhängige Referenz: Takt für Takt zählen. Liefert den Stand nach jedem Takt. */
  function simuliere(einheit, n, kette) {
    const [kerne, dauer, start] = MODELL[einheit];
    const stand = [0];
    let fertig = 0, inArbeit = 0, rest = 0;
    for (let takt = 1; fertig < n; takt++) {
      if (takt > start) {
        if (rest === 0) { inArbeit = Math.min(kette ? 1 : kerne, n - fertig); rest = dauer; }
        if (--rest === 0) fertig += inArbeit;
      }
      stand.push(fertig);
    }
    return stand;
  }

  test("gesamtzeit und rennstand stimmen mit der Simulation überein", () => {
    const { liste, pruefe } = abweichungen();
    for (const einheit of ["CPU", "GPU", "NPU"]) {
      for (const kette of [false, true]) {
        for (const n of [1, 3, 4, 5, 16, 17, 64, 127, 128, 129, 256, 1024]) {
          const stand = simuliere(einheit, n, kette);
          pruefe({ einheit, kette, n }, R.gesamtzeit(einheit, n, { kette }), stand.length - 1);
          stand.forEach((f, takt) => pruefe({ einheit, kette, n, takt }, R.rennstand(einheit, n, takt, kette).fertig, f));
          pruefe({ einheit, kette, n, takt: "danach" }, R.rennstand(einheit, n, stand.length + 5, kette).fertig, n);
        }
      }
    }
    expect(liste).toEqual([]);
  });

  test("aktive Kerne: Summe über alle Takte ergibt die ganze Arbeit", () => {
    for (const [einheit, n, kette] of [["CPU", 17, false], ["GPU", 200, false], ["NPU", 30, false], ["GPU", 9, true]]) {
      let summe = 0;
      for (let t = 0; t <= 200; t++) summe += R.rennstand(einheit, n, t, kette).aktiv;
      expect(summe, einheit).toBe(n * MODELL[einheit][1]);
    }
    expect(R.rennstand("GPU", 16, 0).transport).toBe(false);
    expect(R.rennstand("GPU", 16, 8).transport).toBe(true);
    expect(R.rennstand("GPU", 16, 9).transport).toBe(false);
  });

  test("rennen: Ergebnistabelle aus dem Fachvertrag", () => {
    const tabelle = {
      bild: { 16: [[4, 12], [32, 384], "CPU", "CPU"], 64: [[16, 12], [128, 384], "GPU", "CPU"], 256: [[64, 16], [512, 512], "GPU", "CPU GPU"], 1024: [[256, 40], [2048, 1280], "GPU", "GPU"] },
      kette: { 16: [[16, 72], [128, 2304], "CPU", "CPU"], 64: [[64, 264], [512, 8448], "CPU", "CPU"], 256: [[256, 1032], [2048, 33024], "CPU", "CPU"], 1024: [[1024, 4104], [8192, 131328], "CPU", "CPU"] },
      ki: { 16: [[4, 12, 1], [32, 384, 2], "NPU", "NPU"], 64: [[16, 12, 4], [128, 384, 8], "NPU", "NPU"], 256: [[64, 16, 16], [512, 512, 32], "GPU NPU", "NPU"], 1024: [[256, 40, 64], [2048, 1280, 128], "GPU", "NPU"] },
    };
    for (const [aufgabe, zeilen] of Object.entries(tabelle)) {
      for (const [n, [zeit, energie, schnell, sparsam]] of Object.entries(zeilen)) {
        const r = R.rennen(aufgabe, Number(n));
        expect([Object.values(r.zeit), Object.values(r.energie), r.schnellste.join(" "), r.sparsamste.join(" ")], `${aufgabe} ${n}`).toEqual([zeit, energie, schnell, sparsam]);
      }
    }
  });

  test("zeitplan: jede Teilaufgabe einmal, Ketten nacheinander, mehr Kerne nie langsamer", () => {
    const laenge = { unabhaengig: { 1: 12, 4: 3, 5: 3, 12: 1, 16: 1 }, kette: { 1: 12, 16: 12 }, gemischt: { 1: 12, 4: 6, 8: 5, 16: 5 } };
    for (const [art, erwartet] of Object.entries(laenge)) {
      let vorher = Infinity;
      for (let k = 1; k <= 16; k++) {
        const plan = R.zeitplan(art, k);
        expect(plan.flat().filter((x) => x !== null)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
        for (const takt of plan) expect(takt).toHaveLength(k);
        expect(plan.length).toBeLessThanOrEqual(vorher);
        vorher = plan.length;
        if (erwartet[k]) expect(plan.length, `${art}, ${k} Kerne`).toBe(erwartet[k]);
        const kette = { unabhaengig: 0, kette: 12, gemischt: 4 }[art];
        for (const takt of plan.slice(0, kette)) expect(takt.filter((x) => x !== null)).toHaveLength(1);
      }
    }
  });

  test("Pixel und SIMD", () => {
    // Referenz: Uint8ClampedArray begrenzt selbst auf 0 bis 255
    for (let p = 0; p <= 255; p++) {
      expect(R.aufhellen(p, 50)).toBe(Uint8ClampedArray.of(p + 50)[0]);
      expect(R.schwarzweiss(p)).toBe(p >= 128 ? 255 : 0);
    }
    for (const register of [128, 256, 512]) for (const wert of [8, 16, 32]) for (let n = 1; n <= 256; n++) {
      let anweisungen = 0;
      for (let bits = n * wert; bits > 0; bits -= register) anweisungen++;
      expect(R.simdAnweisungen(n, wert, register)).toBe(anweisungen);
    }
  });

  test("matrixSchritte: beide Arten liefern das Produkt", () => {
    const A = [[1, 2], [3, 4]], B = [[5, 6], [7, 8]];
    const ergebnis = (schritte) => {
      const C = [[], []];
      for (const r of schritte.flat()) {
        expect(r.nachher).toBe(r.vorher + r.a * r.b);
        C[r.zeile][r.spalte] = r.nachher;
      }
      return C;
    };
    const einzeln = R.matrixSchritte(A, B), parallel = R.matrixSchritte(A, B, true);
    expect(einzeln).toHaveLength(8);
    expect(parallel).toHaveLength(2);
    expect(ergebnis(einzeln)).toEqual([[19, 22], [43, 50]]);
    expect(ergebnis(parallel)).toEqual([[19, 22], [43, 50]]);
    expect(R.matrixSchritte([[1, 2, 3], [4, 5, 6]], [[1, 2], [3, 4], [5, 6]])).toHaveLength(12);
  });

  test("liesGanzzahl und liesDezimal", () => {
    for (const t of ["1024", "1.024", "1 024", " 01024 "]) expect(R.liesGanzzahl(t), t).toBe(1024);
    for (const t of ["", "abc", "1,5", "1.5", "10.24", "-3"]) expect(R.liesGanzzahl(t), t).toBeNaN();
    for (const [t, w] of [["5", 5], ["5,0", 5], ["5.0", 5], ["2,5", 2.5], ["02.5", 2.5]]) expect(R.liesDezimal(t), t).toBe(w);
    for (const t of ["", "abc", "1,2,3", ",", "-1"]) expect(R.liesDezimal(t), t).toBeNaN();
  });
});

test.describe("Modul 43: IPv4-Adressen", () => {
  // Unabhängige Referenz: Pythons Modul ipaddress, einmal für alle Fälle aufgerufen
  const PYTHON = `
import ipaddress, json, random
random.seed(43)
adressen = [0, 1, 2**31 - 1, 2**31, 2**32 - 1] + [int(ipaddress.ip_address(a)) for a in
    ("192.168.10.77", "192.168.10.0", "192.168.10.255", "172.16.45.200", "10.0.0.1")] + [random.randrange(2**32) for _ in range(150)]
faelle = []
for a in adressen:
    for n in range(8, 31):
        netz = ipaddress.ip_network((a, n), strict=False)
        faelle.append([a, n, str(ipaddress.ip_address(a)), str(netz.netmask), str(netz[0]), str(netz[1]), str(netz[-2]), str(netz[-1]), netz.num_addresses - 2])
print(json.dumps(faelle))`;
  const python = (code) => JSON.parse(require("node:child_process").execFileSync("python3", ["-c", code], { encoding: "utf-8", maxBuffer: 2 ** 26 }));

  test("netzVon stimmt mit ipaddress überein", () => {
    const { liste, pruefe } = abweichungen();
    const t = R.adresseText;
    for (const [a, n, ...erwartet] of python(PYTHON)) {
      const e = R.netzVon(a, n);
      const ist = [t(a), t(e.maske), t(e.netz), t(e.erster), t(e.letzter), t(e.broadcast), e.hosts];
      pruefe({ a, n }, JSON.stringify(ist), JSON.stringify(erwartet));
      pruefe({ a, n, was: "gelesen" }, R.liesAdresse(erwartet[0]).adresse, a);
      pruefe({ a, n, was: "rolle" }, e.rolle, erwartet[0] === erwartet[2] ? "Netzadresse" : erwartet[0] === erwartet[5] ? "Broadcastadresse" : "");
      pruefe({ a, n, was: "muster" }, R.adresseMuster(e.maske).replace(/\./g, ""), "1".repeat(n) + "0".repeat(32 - n));
    }
    expect(liste).toEqual([]);
  });

  test("liesAdresse weist Fehleingaben ab", () => {
    for (const t of ["", "abc", "192.168.10", "192.168.10.256", "1.2.3.4.5", "-1.2.3.4", "−1.2.3.4", "1.2.3.", "1..2.3", "1.2.3.4e0", "0x1.2.3.4", "1. 2.3.4", "9999999999999999999999.1.1.1"]) {
      expect(R.liesAdresse(t).adresse, t).toBeUndefined();
      expect(R.liesAdresse(t).fehler, t).toContain("ist keine IPv4-Adresse");
    }
    for (const t of ["192.168.010.077", "00.0.0.0", "1.2.3.04"]) expect(R.liesAdresse(t).fehler, t).toBe("Bitte ohne führende Nullen schreiben.");
    expect(R.liesAdresse(" 0.0.0.0 ").adresse).toBe(0);
    expect(R.liesAdresse("255.255.255.255").adresse).toBe(4294967295);
  });

  test("adressart: Ränder aller Bereiche gegen eine eigene Tabelle", () => {
    // [erste Adresse, letzte Adresse, Art], von Hand aus den Bereichen im Fachvertrag
    const tabelle = [
      ["0.0.0.0", "0.255.255.255", "reserviert"], ["10.0.0.0", "10.255.255.255", "privat"], ["100.64.0.0", "100.127.255.255", "reserviert"],
      ["127.0.0.0", "127.255.255.255", "Loopback"], ["169.254.0.0", "169.254.255.255", "Link-Local (APIPA)"], ["172.16.0.0", "172.31.255.255", "privat"],
      ["192.0.0.0", "192.0.0.255", "reserviert"], ["192.0.2.0", "192.0.2.255", "reserviert"], ["192.168.0.0", "192.168.255.255", "privat"],
      ["198.18.0.0", "198.19.255.255", "reserviert"], ["198.51.100.0", "198.51.100.255", "reserviert"], ["203.0.113.0", "203.0.113.255", "reserviert"],
      ["224.0.0.0", "239.255.255.255", "Multicast"], ["240.0.0.0", "255.255.255.255", "reserviert"],
    ];
    const zahl = (t) => t.split(".").reduce((s, o) => s * 256 + Number(o), 0);
    const erwartet = (a) => tabelle.find(([von, bis]) => a >= zahl(von) && a <= zahl(bis))?.[2] ?? "öffentlich";
    for (const [von, bis] of tabelle) {
      for (const a of [zahl(von) - 1, zahl(von), zahl(bis), zahl(bis) + 1]) {
        if (a >= 0 && a < 2 ** 32) expect(R.adressart(a).art, R.adresseText(a)).toBe(erwartet(a));
      }
    }
  });

  test("nachbarn: Urteile und Vorrang", () => {
    const u = (a, b, n) => R.nachbarn(R.liesAdresse(a).adresse, R.liesAdresse(b).adresse, n).urteil;
    expect(u("192.168.10.77", "192.168.10.130", 24)).toBe("Gleiches Netz: direkt.");
    expect(u("192.168.10.77", "192.168.10.130", 25)).toBe("Verschiedene Netze: über das Standardgateway.");
    expect(u("192.168.10.0", "192.168.10.0", 24)).toBe("Adresskonflikt.");
    expect(u("192.168.10.0", "192.168.10.255", 24)).toBe("A hat die Netzadresse. B hat die Broadcastadresse.");
    expect(u("192.168.10.7", "192.168.11.255", 24)).toBe("B hat die Broadcastadresse.");
  });
});

test.describe("Modul 44: Subnetze berechnen", () => {
  // Unabhängige Referenz: ipaddress teilt die Netze, wir vergleichen jede Zeile
  const PYTHON = `
import ipaddress, json
faelle = []
for basis in ("192.168.10.0/24", "172.16.0.0/16", "10.20.0.0/22", "10.0.0.0/8", "200.1.2.0/23"):
    netz = ipaddress.ip_network(basis)
    for b in range(0, min(8, 30 - netz.prefixlen) + 1):
        for k, s in enumerate(netz.subnets(prefixlen_diff=b), 1):
            faelle.append([basis, b, k, str(s[0]), str(s[1]), str(s[-2]), str(s[-1]), s.num_addresses - 2])
print(json.dumps(faelle))`;
  const adr = (t) => R.liesAdresse(t).adresse;
  const t = R.adresseText;

  test("subnetz stimmt mit ipaddress überein", () => {
    const { liste, pruefe } = abweichungen();
    const faelle = JSON.parse(require("node:child_process").execFileSync("python3", ["-c", PYTHON], { encoding: "utf-8", maxBuffer: 2 ** 26 }));
    expect(faelle.length).toBeGreaterThan(1000);
    for (const [basis, b, k, ...erwartet] of faelle) {
      const [netz, n] = basis.split("/");
      const e = R.subnetz(adr(netz), Number(n) + b, k);
      pruefe({ basis, b, k }, JSON.stringify([t(e.netz), t(e.erster), t(e.letzter), t(e.broadcast), e.hosts]), JSON.stringify(erwartet));
    }
    expect(liste).toEqual([]);
  });

  test("subnetzbits und hostbitsFuer: kleinste Zahl, die reicht", () => {
    const { liste, pruefe } = abweichungen();
    for (let x = 1; x <= 65536; x++) {
      // Referenz: Länge der Binärzahl
      pruefe({ x, was: "subnetze" }, R.subnetzbits(x), x === 1 ? 0 : (x - 1).toString(2).length);
      pruefe({ x, was: "hosts" }, R.hostbitsFuer(x), Math.max(2, (x + 1).toString(2).length));
    }
    expect(liste).toEqual([]);
  });

  test("bedarf: Tabelle aus dem Fachvertrag", () => {
    for (const [n, s, h, b, hb, urteil] of [
      [24, 5, 25, 3, 5, "Passt: /27."], [24, 5, 31, 3, 6, "Passt nicht: 1 Bits fehlen."], [24, 3, 20, 2, 5, "Passt: /26 bis /27."],
      [24, 4, 62, 2, 6, "Passt: /26."], [24, 4, 63, 2, 7, "Passt nicht: 1 Bits fehlen."], [16, 200, 200, 8, 8, "Passt: /24."], [24, 1, 1, 0, 2, "Passt: /24 bis /30."],
    ]) expect(R.bedarf(n, s, h), `/${n}, ${s}, ${h}`).toMatchObject({ b, h: hb, urteil });
  });

  test("schrittweite: Bereich im Oktett passt zu Netz- und Broadcastadresse", () => {
    const { liste, pruefe } = abweichungen();
    for (let n = 9; n <= 30; n++) {
      for (let o = 0; o < 256; o++) {
        const a = [o, 255 - o, (o * 7) % 256, (o * 13) % 256].reduce((s, x) => s * 256 + x, 0);
        const e = R.schrittweite(a, n), netz = R.netzVon(a, n);
        pruefe({ a, n }, [e.von, e.bis].join(), [R.oktette(netz.netz)[e.index], R.oktette(netz.broadcast)[e.index]].join());
      }
    }
    expect(liste).toEqual([]);
    expect(R.schrittweite(adr("172.16.45.200"), 20)).toMatchObject({ index: 2, maskenoktett: 240, schritt: 16, von: 32, bis: 47 });
    expect(R.schrittweite(adr("192.168.10.77"), 24)).toMatchObject({ index: 2, schritt: 1, von: 10, bis: 10 });
  });

  test("vlsm: Beispiel, keine Überschneidung, größtes zuerst ohne Lücken", () => {
    const beispiel = [["Verwaltung", 20], ["Büro", 100], ["Routerverbindung", 2], ["Werkstatt", 50]].map(([name, hosts]) => ({ name, hosts }));
    const kurz = (l) => l.map((e) => `${e.name} ${e.netz === null ? "–" : `${t(e.netz)}/${e.praefix}`}`);
    expect(kurz(R.vlsm(adr("192.168.10.0"), 24, beispiel))).toEqual(["Büro 192.168.10.0/25", "Werkstatt 192.168.10.128/26", "Verwaltung 192.168.10.192/27", "Routerverbindung 192.168.10.224/30"]);
    expect(kurz(R.vlsm(adr("192.168.10.0"), 24, beispiel, false))).toEqual(["Verwaltung 192.168.10.0/27", "Büro 192.168.10.128/25", "Routerverbindung –", "Werkstatt –"]);
    const { liste, pruefe } = abweichungen();
    const werte = [2, 6, 7, 14, 30, 31, 62, 63, 126];
    for (const a of werte) for (const b of werte) for (const c of werte) for (const d of werte) for (const zuerst of [true, false]) {
      const e = R.vlsm(0, 24, [a, b, c, d].map((hosts) => ({ hosts })), zuerst);
      const belegt = new Set();
      let summe = 0;
      for (const s of e.filter((x) => x.netz !== null)) {
        for (let i = 0; i < s.groesse; i++) belegt.add(s.netz + i);
        summe += s.groesse;
        pruefe({ a, b, c, d, was: "Vielfaches" }, s.netz % s.groesse, 0);
        pruefe({ a, b, c, d, was: "Größe" }, s.groesse - 2 >= s.hosts && (s.groesse === 4 || s.groesse / 2 - 2 < s.hosts), true);
      }
      pruefe({ a, b, c, d, was: "Überschneidung" }, belegt.size, summe);
      pruefe({ a, b, c, d, was: "Rand" }, [...belegt].every((x) => x < 256), true);
      if (zuerst) pruefe({ a, b, c, d, was: "Lücke" }, belegt.size ? Math.max(...belegt) + 1 : 0, summe);
    }
    expect(liste).toEqual([]);
  });

  test("Planer: immer lückenlos, Teilen und Zusammenfassen heben sich auf", () => {
    const { liste, pruefe } = abweichungen();
    let zufall = 44;
    const naechste = (n) => (zufall = (zufall * 1103515245 + 12345) % 2 ** 31) % n;
    for (const basis of R.AUSGANGSNETZE) {
      let plan = R.planNeu(basis);
      expect(R.planZusammen(plan).hinweis).toBe("Das ist schon das ganze Netz.");
      for (let i = 0; i < 500; i++) {
        plan = { ...plan, gewaehlt: naechste(plan.subnetze.length) };
        const geteilt = R.planTeilen(plan);
        if (!geteilt.hinweis) pruefe({ i, was: "hin und zurück" }, JSON.stringify(R.planZusammen(geteilt)), JSON.stringify({ ...plan, hinweis: "" }));
        plan = naechste(3) ? geteilt : R.planZusammen(plan);
        let ende = basis.netz;
        for (const s of plan.subnetze) {
          pruefe({ i, was: "Anschluss" }, s.netz, ende);
          ende += 2 ** (32 - s.praefix);
          pruefe({ i, was: "Tiefe" }, s.praefix <= basis.praefix + 6, true);
        }
        pruefe({ i, was: "Ende" }, ende, basis.netz + 2 ** (32 - basis.praefix));
        pruefe({ i, was: "Anzahl" }, plan.subnetze.length <= 16, true);
      }
    }
    expect(liste).toEqual([]);
  });
});

test.describe("Modul 51: Compiler und Interpreter", () => {
  // Referenzen: JavaScript rechnet den Quelltext selbst aus (Function), Befehle werden
  // per regulärem Ausdruck gezählt, Takte Takt für Takt abgezählt. Werte aus dem Fachvertrag von Hand.

  /** Zeile direkt in JavaScript ausrechnen, mod 256. */
  function jsWert(zeile, werte) {
    const [, rechts] = zeile.replace(/−/g, "-").split("=");
    const ausdruck = rechts.replace(/[a-z]\w*/gi, (n) => `(${werte[n] ?? 0})`);
    return ((new Function(`return ${ausdruck};`)() % 256) + 256) % 256;
  }

  /** Zufällige gültige Programme, deren Variablen in 16 Zellen passen. */
  function programme(anzahl) {
    let saat = 51;
    const zufall = (n) => { saat = (saat * 1103515245 + 12345) % 2147483648; return saat % n; };
    const liste = [];
    while (liste.length < anzahl) {
      const namen = ["a", "b", "c", "d"].slice(0, 2 + zufall(3));
      const zeilen = [];
      for (let z = 0; z < 1 + zufall(2); z++) {
        let zeile = `${namen[zufall(namen.length)]} = ${namen[zufall(namen.length)]}`;
        for (let k = 0; k < 1 + zufall(2); k++) zeile += ` ${zufall(2) ? "+" : "−"} ${namen[zufall(namen.length)]}`;
        zeilen.push(zeile);
      }
      const befehle = zeilen.reduce((s, z) => s + (z.match(/[+−]/g).length + 2), 1);
      if (befehle + namen.length <= 16) liste.push(zeilen);
    }
    return liste;
  }

  test("Beispielprogramm: Befehle und Adressen wie im Fachvertrag", () => {
    const k = R.kompiliere(R.QUELLTEXT51);
    expect(k.befehle.map(R.befehlText)).toEqual([
      "LADE 10", "ADDIERE 11", "SPEICHERE 12", "LADE 12", "ADDIERE 12", "SPEICHERE 13", "LADE 13", "SUBTRAHIERE 10", "SPEICHERE 14", "HALT",
    ]);
    expect(k.adressen).toEqual({ a: 10, b: 11, c: 12, d: 13, e: 14 });
    expect(k.herkunft.map((h) => h.zeile)).toEqual([1, 1, 1, 2, 2, 2, 3, 3, 3, 0]);
  });

  test("Teil 1: die drei Quelltexte mit Variablen ab Zelle 8", () => {
    const text = (zeile) => R.kompiliere([zeile], 8).befehle.map(R.befehlText).join(", ");
    expect(text("c = a + b")).toBe("LADE 8, ADDIERE 9, SPEICHERE 10, HALT");
    expect(text("c = a − b")).toBe("LADE 8, SUBTRAHIERE 9, SPEICHERE 10, HALT");
    expect(text("d = a + b + c")).toBe("LADE 8, ADDIERE 9, ADDIERE 10, SPEICHERE 11, HALT");
    expect(R.kompiliere(["d = a + b + c"], 8).herkunft.map((h) => h.text)).toEqual(["a", "+ b", "+ c", "d =", "Programmende"]);
    // Gleiche Befehle wie die Programme aus Modul 23 und 24
    for (const name of ["addieren", "subtrahieren", "dreisumme"]) {
      const zeile = R.PROGRAMME[name].titel;
      expect(text(zeile), name).toBe(R.PROGRAMME[name].befehle.map(R.befehlText).join(", "));
    }
  });

  test("übersetzte Programme rechnen im Kleinen Klaus wie JavaScript", () => {
    const { liste, pruefe } = abweichungen();
    for (const zeilen of programme(300)) {
      const k = R.kompiliere(zeilen);
      const anzahl = zeilen.reduce((s, z) => s + z.match(/[+−]/g).length + 2, 1);
      pruefe({ zeilen, was: "Anzahl" }, k.befehle.length, anzahl);
      pruefe({ zeilen, was: "befehlsanzahl" }, R.befehlsanzahl(zeilen), anzahl);
      for (const [a, b, c, d] of [[7, 5, 3, 1], [200, 100, 0, 255], [0, 1, 2, 3]]) {
        const start = { a, b, c, d };
        const daten = Object.fromEntries(Object.entries(k.adressen).map(([n, zelle]) => [zelle, start[n]]));
        const speicher = R.klausLauf({ befehle: k.befehle, daten }).zustaende.at(-1).speicher;
        const werte = { ...start };
        for (const zeile of zeilen) werte[zeile.split("=")[0].trim()] = jsWert(zeile, werte);
        for (const [name, zelle] of Object.entries(k.adressen)) pruefe({ zeilen, start, name }, speicher[zelle], werte[name]);
        const direkt = R.werteNach(zeilen, zeilen.length, start);
        for (const name of Object.keys(k.adressen)) pruefe({ zeilen, start, name, was: "werteNach" }, direkt[name], werte[name]);
      }
    }
    expect(liste).toEqual([]);
  });

  test("Befehle zählen auch ohne Grenze von 16 Zellen", () => {
    expect(R.befehlsanzahl(["x = a + b + c + d + e", "y = x − a − b − c − d", "z = y + y"])).toBe(6 + 6 + 3 + 1);
    expect(R.befehlsanzahl(["x = a +"])).toBeNaN();
    expect(R.kompiliere(["x = a + b + c + d + e", "y = x − a − b − c − d"]).fehler).toBe("Das Programm passt nicht in 16 Zellen.");
  });

  test("formale Fehler werden erkannt, gültige Zeilen nicht", () => {
    for (const gut of ["c = a + b", "c=a+b", "e = d - a", "summe = summe + a", "x = y"]) expect(R.zerlegeZeile(gut).fehler, gut).toBeUndefined();
    for (const schlecht of ["", "abc", "= a", "a =", "a = b c", "a == b", "a = 5 + b", "a = b +", "a = + b", "a = b + − c", "1 = a"]) {
      expect(R.zerlegeZeile(schlecht).fehler, schlecht).toEqual(expect.any(String));
    }
    expect(R.zerlegeZeile("e = d −").fehler).toBe("Nach „−“ fehlt ein Wert.");
    expect(R.kompiliere(["c = a + b", "d = c + c", "e = d −"])).toEqual({ fehler: "Nach „−“ fehlt ein Wert.", zeile: 3 });
  });

  test("Compiler: erst alles übersetzen, dann ausführen", () => {
    const erster = R.compilerSchritte();
    expect(erster.map((s) => s.art)).toEqual(["start", "uebersetzen", "uebersetzen", "uebersetzen", "speichern", "ausfuehren", "ausfuehren", "ausfuehren"]);
    expect(erster.map((s) => s.befehle)).toEqual([0, 3, 6, 9, 10, 10, 10, 10]);
    expect(erster.map((s) => s.werte.c ?? "–")).toEqual(["–", "–", "–", "–", "–", 12, 12, 12]);
    expect(erster.at(-1).werte).toEqual({ a: 7, b: 5, c: 12, d: 24, e: 17 });
    expect(erster.at(-1)).toMatchObject({ uebersetzt: 3, ausgefuehrt: 3, gespeichert: true });
    const ersteAusfuehrung = erster.findIndex((s) => s.art === "ausfuehren");
    expect(Math.max(...erster.slice(0, ersteAusfuehrung).map((s) => s.uebersetzt))).toBe(3);
    const zweiter = R.compilerSchritte(R.QUELLTEXT51, true);
    expect(zweiter.length).toBe(4);
    expect(zweiter.every((s) => s.uebersetzt === 0 && s.gespeichert)).toBe(true);
    expect(zweiter.at(-1).werte.e).toBe(17);
  });

  test("Interpreter: übersetzen und ausführen im Wechsel", () => {
    const s = R.interpreterSchritte();
    expect(s.map((x) => x.art)).toEqual(["start", "uebersetzen", "ausfuehren", "uebersetzen", "ausfuehren", "uebersetzen", "ausfuehren"]);
    expect(s.map((x) => x.zeile)).toEqual([0, 1, 1, 2, 2, 3, 3]);
    expect([s[2].werte.c, s[4].werte.d, s[6].werte.e]).toEqual([12, 24, 17]);
    expect(s.at(-1)).toMatchObject({ uebersetzt: 3, ausgefuehrt: 3 });
    // Zeile k läuft, bevor Zeile k + 1 übersetzt wird
    for (let i = 1; i < s.length; i++) expect(s[i].uebersetzt - s[i].ausgefuehrt).toBeLessThanOrEqual(1);
  });

  test("Fehlerfälle wie im Fachvertrag", () => {
    const keiner = R.fehlerVergleich("keiner");
    expect(keiner.compiler.werte).toEqual({ a: 7, b: 5, c: 12, d: 24, e: 17 });
    expect(keiner.interpreter.werte).toEqual(keiner.compiler.werte);
    const formal = R.fehlerVergleich("formal");
    expect(formal.zeilen[2]).toBe("e = d −");
    expect(formal.compiler.ausgefuehrt).toBe(0);
    expect(formal.compiler.werte.c).toBeUndefined();
    expect(formal.compiler.meldung).toBe("Fehler beim Übersetzen in Zeile 3: Nach „−“ fehlt ein Wert. Nichts wurde ausgeführt.");
    expect(formal.interpreter).toMatchObject({ ausgefuehrt: 2, werte: { c: 12, d: 24 } });
    expect(formal.interpreter.werte.e).toBeUndefined();
    const inhaltlich = R.fehlerVergleich("inhaltlich");
    expect(inhaltlich.zeilen[2]).toBe("e = d + a");
    expect([inhaltlich.compiler.werte.e, inhaltlich.interpreter.werte.e]).toEqual([31, 31]);
    expect(inhaltlich.erwartet.e).toBe(17);
    expect(R.zeilenText(1)).toBe("Zeile 1");
    expect(R.zeilenText(4)).toBe("Zeilen 1 bis 4");
  });

  test("Linker: Größen und Start", () => {
    expect(R.linkerErgebnis("statisch", true)).toEqual({ groesse: 16, laeuft: true });
    expect(R.linkerErgebnis("statisch", false)).toEqual({ groesse: 16, laeuft: true });
    expect(R.linkerErgebnis("dynamisch", true)).toEqual({ groesse: 4, laeuft: true });
    expect(R.linkerErgebnis("dynamisch", false)).toEqual({ groesse: 4, laeuft: false });
  });

  test("Plattformen: Maschinencode nur auf genau seiner Plattform", () => {
    const alle = ["windows-x86", "macos-arm", "linux-arm"];
    for (const fuer of alle) {
      for (const ziel of alle) {
        for (const laufzeit of [true, false]) {
          expect(R.laeuftAuf("nativ", fuer, ziel, laufzeit).laeuft, `${fuer} auf ${ziel}`).toBe(fuer === ziel);
          expect(R.laeuftAuf("bytecode", fuer, ziel, laufzeit).laeuft).toBe(laufzeit);
          expect(R.laeuftAuf("interpreter", fuer, ziel, laufzeit).laeuft).toBe(laufzeit);
        }
      }
    }
    expect(R.laeuftAuf("nativ", "macos-arm", "linux-arm", true).text).toBe("läuft nicht: Maschinencode für macOS · ARM, neu übersetzen");
    expect(R.laeuftAuf("bytecode", "windows-x86", "linux-arm", false).text).toBe("läuft nicht: virtuelle Maschine fehlt");
    expect(R.laeuftAuf("interpreter", "windows-x86", "linux-arm", false).text).toBe("läuft nicht: Interpreter fehlt");
  });

  test("Wettrennen: Takte wie im Fachvertrag", () => {
    for (const [n, s, a, c, i, schneller] of [
      [0, 1, 2, 18, 10, "Interpreter"],
      [1, 1, 4, 20, 20, "Gleichstand"],
      [10, 1, 22, 38, 110, "Compiler"],
      [0, 5, 2, 26, 50, "Compiler"],
      [20, 5, 42, 226, 1050, "Compiler"],
    ]) {
      expect(R.uebersetzerRennen(n, s), `n = ${n}, s = ${s}`).toMatchObject({ a, compiler: c, interpreter: i, laenge: Math.max(c, i), schneller });
    }
    expect(R.uebersetzerRennen(10, 1).ersteZeile).toEqual({ compiler: 17, interpreter: 5 });
  });

  test("Wettrennen: Zeiten und Stand stimmen mit einer Takt-für-Takt-Simulation überein", () => {
    // Simulation: Compiler übersetzt z Zeilen zu je 4 Takten, dann je ausgeführte Zeile 1 Takt.
    // Interpreter: je ausgeführte Zeile 4 Takte übersetzen, 1 Takt ausführen.
    const simuliere = (art, z, a, s) => {
      const ereignisse = []; // nach jedem Takt: [übersetzt, ausgeführt]
      let u = 0, x = 0;
      const takt = () => ereignisse.push([u, x]);
      if (art === "compiler") {
        for (let i = 0; i < z; i++) { for (let t = 0; t < 4; t++) takt(); u++; ereignisse[ereignisse.length - 1] = [u, x]; }
        for (let i = 0; i < s * a; i++) { x++; takt(); }
      } else {
        for (let i = 0; i < s * a; i++) { for (let t = 0; t < 4; t++) takt(); x++; takt(); }
      }
      return ereignisse;
    };
    const { liste, pruefe } = abweichungen();
    for (const art of ["compiler", "interpreter"]) {
      for (const z of [3, 4, 12]) {
        for (const a of [2, 7, 42]) {
          for (const s of [1, 2, 5]) {
            const sim = simuliere(art, z, a, s);
            pruefe({ art, z, a, s, was: "Zeit" }, R.uebersetzerZeit(art, z, a, s), sim.length);
            for (let t = 1; t <= sim.length; t++) {
              const stand = R.uebersetzerStand(art, z, a, s, t);
              pruefe({ art, z, a, s, t, was: "ausgeführt" }, stand.ausgefuehrt, sim[t - 1][1]);
              if (art === "compiler") pruefe({ art, z, a, s, t, was: "übersetzt" }, stand.uebersetzt, sim[t - 1][0]);
            }
          }
        }
      }
    }
    expect(liste).toEqual([]);
  });
});
