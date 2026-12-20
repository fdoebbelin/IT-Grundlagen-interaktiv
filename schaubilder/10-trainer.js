// Modul 10: Trainer für Umrechnungen zwischen Zehner- und Zweiersystem.

const zufall = (von, bis) => von + Math.floor(Math.random() * (bis - von + 1));
const alsZahl = (e) => Rechnen.vonBasis(e.replace(/\./g, ""), 10);
const spalte = (werte, breite = 5) => werte.map((w) => String(w).padStart(breite)).join("");

function binaerNachDezimal(bits) {
  // Mindestens das oberste Bit gesetzt, damit die Aufgabe wirklich bits Stellen hat.
  const zahl = zufall(2 ** (bits - 1), 2 ** bits - 1);
  const teile = Rechnen.zerlegung(zahl, 2, bits);
  const summanden = teile.filter((t) => t.ziffer).map((t) => t.stellenwert);
  return {
    frage: `Rechne <code>${Rechnen.gruppiere(Rechnen.zuBasis(zahl, 2, bits))}₂</code> ins Zehnersystem um.`,
    loesung: String(zahl),
    pruefe: (e) => alsZahl(e) === zahl,
    rechenweg: [
      "Stellenwerte: " + spalte(teile.map((t) => t.stellenwert)),
      "Bits:         " + spalte(teile.map((t) => t.ziffer)),
      "",
      `Stellenwerte der Einsen addieren: ${summanden.join(" + ")} = ${zahl}`,
    ],
  };
}

function dezimalNachBinaer() {
  const zahl = zufall(5, 255);
  const schritte = Rechnen.restwertSchritte(zahl, 2);
  const reste = schritte.map((s) => s.rest).reverse().join("");
  return {
    frage: `Rechne <code>${zahl}</code> ins Zweiersystem um. Führende Nullen darfst du weglassen.`,
    loesung: `${Rechnen.gruppiere(Rechnen.zuBasis(zahl, 2, 8))} (oder ${reste})`,
    pruefe: (e) => Rechnen.vonBasis(e, 2) === zahl,
    rechenweg: [
      "Restwertmethode:",
      ...schritte.map((s) => `${String(s.dividend).padStart(4)} : 2 = ${String(s.quotient).padStart(3)}   Rest ${s.rest}`),
      "",
      `Reste von unten nach oben gelesen: ${reste}`,
    ],
  };
}

const ANLAESSE = [
  ["Ein Zähler soll Besucher von 0 bis {m} zählen.", 50, 3000],
  ["Ein Sensor liefert Messwerte von 0 bis {m}.", 100, 5000],
  ["Die Fächer eines Lagers tragen die Nummern 0 bis {m}.", 20, 800],
  ["Ein Spiel speichert einen Punktestand von 0 bis {m}.", 200, 60000],
];

function bitsAufgabe() {
  const [satz, von, bis] = ANLAESSE[zufall(0, ANLAESSE.length - 1)];
  const m = zufall(von, bis);
  const b = Rechnen.bitsNoetig(m);
  return {
    frage: `${satz.replace("{m}", Rechnen.deutsch(m))} Wie viele Bit braucht man mindestens?`,
    loesung: `${b} Bit`,
    pruefe: (e) => alsZahl(e.replace(/bit/i, "")) === b,
    rechenweg: [
      `Gesucht ist die kleinste Zahl n mit 2ⁿ − 1 ≥ ${m}.`,
      `${b - 1} Bit: größte Zahl 2${hoch(b - 1)} − 1 = ${Rechnen.deutsch(2 ** (b - 1) - 1)}  → zu klein`,
      `${b} Bit: größte Zahl 2${hoch(b)} − 1 = ${Rechnen.deutsch(2 ** b - 1)}  → reicht`,
    ],
  };
}

function setup() {
  noCanvas();
  new Trainer("Trainer: Zehner- und Zweiersystem", (stufe) => {
    if (stufe === "mix") stufe = ["b4", "b8", "d", "n"][zufall(0, 3)];
    if (stufe === "b4") return binaerNachDezimal(4);
    if (stufe === "b8") return binaerNachDezimal(8);
    if (stufe === "d") return dezimalNachBinaer();
    return bitsAufgabe();
  }, {
    stufen: [
      ["b4", "binär → dezimal, 4 Bit"],
      ["b8", "binär → dezimal, 8 Bit"],
      ["d", "dezimal → binär, bis 255"],
      ["n", "Wie viele Bit braucht man?"],
      ["mix", "gemischt"],
    ],
  });
}
