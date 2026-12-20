// Prüft schaubilder/rechnen.js gegen Referenzwerte.
// Aufruf aus dem Kursordner: node --test werkzeuge/rechnen.test.js
// Referenz ist, wo es geht, die eingebaute Umrechnung von JavaScript
// (Number.prototype.toString, parseInt), nicht dieselbe Rechnung noch einmal.

const test = require("node:test");
const assert = require("node:assert/strict");
const R = require("../schaubilder/rechnen.js");

test("zuBasis stimmt mit toString überein", () => {
  for (const basis of [2, 3, 5, 8, 10, 16]) {
    for (let zahl = 0; zahl <= 5000; zahl++) {
      assert.equal(R.zuBasis(zahl, basis), zahl.toString(basis).toUpperCase());
    }
  }
  assert.equal(R.zuBasis(45, 2, 8), "00101101");
  assert.equal(R.zuBasis(255, 16), "FF");
});

test("vonBasis stimmt mit parseInt überein und lehnt Ungültiges ab", () => {
  for (const basis of [2, 3, 8, 10, 16]) {
    for (let zahl = 0; zahl <= 5000; zahl += 7) {
      const text = zahl.toString(basis);
      assert.equal(R.vonBasis(text, basis), parseInt(text, basis));
    }
  }
  assert.equal(R.vonBasis("1011 0110", 2), 182);
  assert.equal(R.vonBasis("0010_1101", 2), 45);
  assert.equal(R.vonBasis("ff", 16), 255);
  assert.ok(Number.isNaN(R.vonBasis("102", 2)));
  assert.ok(Number.isNaN(R.vonBasis("", 2)));
  assert.ok(Number.isNaN(R.vonBasis("12a", 10)));
});

test("zerlegung: Summe der Beiträge ergibt die Zahl", () => {
  for (const basis of [2, 10]) {
    for (let zahl = 0; zahl <= 3000; zahl++) {
      const teile = R.zerlegung(zahl, basis);
      assert.equal(teile.reduce((s, t) => s + t.beitrag, 0), zahl);
      assert.equal(teile.at(-1).stellenwert, 1);
    }
  }
  assert.deepEqual(
    R.zerlegung(304, 10).map((t) => t.beitrag),
    [300, 0, 4],
  );
});

test("restwertSchritte: Reste von unten nach oben ergeben die Zahl", () => {
  for (const basis of [2, 3, 8]) {
    for (let zahl = 0; zahl <= 3000; zahl++) {
      const schritte = R.restwertSchritte(zahl, basis);
      const gelesen = schritte.map((s) => s.rest).reverse().join("");
      assert.equal(gelesen, zahl.toString(basis));
      for (const s of schritte) assert.equal(s.quotient * basis + s.rest, s.dividend);
      assert.equal(schritte.at(-1).quotient, 0);
    }
  }
  assert.deepEqual(
    R.restwertSchritte(45, 2).map((s) => s.rest),
    [1, 0, 1, 1, 0, 1],
  );
});

test("subtraktionsSchritte: gepasste Stellenwerte ergeben die Bits", () => {
  for (let zahl = 0; zahl <= 255; zahl++) {
    const schritte = R.subtraktionsSchritte(zahl, 8);
    assert.equal(schritte.length, 8);
    assert.equal(schritte.map((s) => (s.passt ? 1 : 0)).join(""), zahl.toString(2).padStart(8, "0"));
    assert.equal(schritte.at(-1).nachher, 0);
  }
});

test("bitsNoetig", () => {
  assert.equal(R.bitsNoetig(0), 1);
  assert.equal(R.bitsNoetig(1), 1);
  assert.equal(R.bitsNoetig(2), 2);
  assert.equal(R.bitsNoetig(255), 8);
  assert.equal(R.bitsNoetig(256), 9);
  assert.equal(R.bitsNoetig(1000), 10);
  assert.equal(R.bitsNoetig(1023), 10);
  assert.equal(R.bitsNoetig(1024), 11);
  for (let zahl = 1; zahl <= 5000; zahl++) assert.equal(R.bitsNoetig(zahl), zahl.toString(2).length);
});

test("gruppiere und deutsch", () => {
  assert.equal(R.gruppiere("10110110"), "1011 0110");
  assert.equal(R.gruppiere("101101"), "10 1101");
  assert.equal(R.gruppiere("1"), "1");
  assert.equal(R.deutsch(1024), "1024");
  assert.equal(R.deutsch(65536), "65.536");
  assert.equal(R.deutsch(4294967296), "4.294.967.296");
  assert.equal(R.deutsch(-12345), "-12.345");
});

// ---------- Modul 12: feste Bitbreite ----------
// Referenz sind die Ganzzahl-Arrays und Bitoperatoren von JavaScript, die
// genau so mit fester Bitbreite und Zweierkomplement rechnen.

/** Bitmuster mit Vorzeichen lesen, per Bitoperator (bits ≤ 31). */
const vzReferenz = (muster, bits) => (muster << (32 - bits)) >> (32 - bits);

test("mitVorzeichen stimmt mit Int8Array, Int16Array und Bitoperatoren überein", () => {
  for (let muster = 0; muster < 256; muster++) assert.equal(R.mitVorzeichen(muster, 8), new Int8Array([muster])[0]);
  for (let muster = 0; muster < 65536; muster += 13) assert.equal(R.mitVorzeichen(muster, 16), new Int16Array([muster])[0]);
  for (let muster = 0; muster < 16; muster++) assert.equal(R.mitVorzeichen(muster, 4), vzReferenz(muster, 4));
  assert.deepEqual(R.bereichMitVorzeichen(8), [-128, 127]);
  assert.deepEqual(R.bereichMitVorzeichen(4), [-8, 7]);
});

test("zweierkomplement liefert das Muster von −x wie Uint8Array", () => {
  for (let x = -128; x <= 127; x++) {
    const muster = new Uint8Array([x])[0];
    assert.equal(R.zweierkomplement(muster, 8), new Uint8Array([-x])[0]);
    assert.equal(R.invertiere(muster, 8), ~muster & 0xff);
  }
  assert.equal(R.zweierkomplement(0, 8), 0);
  assert.equal(R.zweierkomplement(128, 8), 128); // −128 hat kein positives Gegenstück
  assert.equal(R.zweierkomplement(0b0101, 4), 0b1011);
});

test("addiere: Ergebnis, Übertrag, Überlauf und Spalten", () => {
  for (const bits of [4, 8]) {
    const grenze = 2 ** bits;
    for (let a = 0; a < grenze; a++) {
      for (let b = 0; b < grenze; b++) {
        const r = R.addiere(a, b, bits);
        assert.equal(r.ergebnis, (a + b) & (grenze - 1));
        assert.equal(r.uebertrag, a + b >= grenze ? 1 : 0);
        const echt = vzReferenz(a, bits) + vzReferenz(b, bits);
        assert.equal(r.ueberlauf, echt !== vzReferenz(r.ergebnis, bits));
        // Jede Spalte rechnet richtig, und der Übertrag wandert weiter.
        r.spalten.forEach((s, i) => {
          assert.equal(s.a + s.b + s.ein, s.summe + 2 * s.aus);
          if (i > 0) assert.equal(s.ein, r.spalten[i - 1].aus);
        });
      }
    }
  }
  // Beispiel aus Modul 12, Teil 1
  const r = R.addiere(0b01011011, 0b00101110, 8);
  assert.equal(r.ergebnis, 0b10001001);
  assert.deepEqual(r.spalten.map((s) => s.aus), [0, 1, 1, 1, 1, 1, 1, 0]);
});

test("subtrahiere stimmt mit Uint8Array und Int8Array überein", () => {
  for (let a = 0; a < 256; a++) {
    for (let b = 0; b < 256; b++) {
      const r = R.subtrahiere(a, b, 8);
      assert.equal(r.ergebnis, new Uint8Array([a - b])[0]);
      assert.equal(r.negB, new Uint8Array([-b])[0]);
      // ohne Vorzeichen: Übertrag 1 genau dann, wenn a ≥ b (für b = 0 ist −b = 0, kein Übertrag)
      if (b !== 0) assert.equal(r.uebertrag, a >= b ? 1 : 0);
      const echt = new Int8Array([a])[0] - new Int8Array([b])[0];
      assert.equal(r.ueberlauf, echt !== new Int8Array([r.ergebnis])[0]);
    }
  }
});

test("schiebe: links wie << mit Maske, rechts wie >>>", () => {
  for (let muster = 0; muster < 256; muster++) {
    const l = R.schiebe(muster, 8, "links");
    assert.equal(l.ergebnis, (muster << 1) & 0xff);
    assert.equal(l.heraus, muster >>> 7);
    const r = R.schiebe(muster, 8, "rechts");
    assert.equal(r.ergebnis, muster >>> 1);
    assert.equal(r.heraus, muster & 1);
  }
});
