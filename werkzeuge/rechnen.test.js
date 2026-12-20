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
