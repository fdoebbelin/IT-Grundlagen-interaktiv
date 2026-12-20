// Modul 23: Trainer für Adressbus, Speichergröße und Datenbus.

const zufall = (von, bis) => von + Math.floor(Math.random() * (bis - von + 1));
const ganzzahl = (e) => Rechnen.vonBasis(e.trim().replace(/\./g, ""), 10);
const EINHEIT = [[30, "GiB"], [20, "MiB"], [10, "KiB"], [0, "Byte"]];

/** Rechenweg für 2^bits Byte als Größe mit Binärpräfix. */
function umrechnung(bits) {
  const [stufe, einheit] = EINHEIT.find(([s]) => bits >= s);
  if (stufe === 0) return [`2${hoch(bits)} Byte = ${Rechnen.groesseText(2 ** bits)}`];
  return [
    `1 ${einheit} = 2${hoch(stufe)} Byte`,
    `2${hoch(bits)} Byte = 2${hoch(bits - stufe)} · 2${hoch(stufe)} Byte = ${Rechnen.deutsch(2 ** (bits - stufe))} ${einheit}`,
  ];
}

function adressenZaehlen() {
  const bits = zufall(8, 24);
  const anzahl = Rechnen.adressen(bits);
  return {
    frage: `Ein Adressbus hat <code>${bits}</code> Leitungen. Wie viele verschiedene Adressen kann der Prozessor damit bilden?`,
    loesung: Rechnen.deutsch(anzahl),
    pruefe: (e) => ganzzahl(e) === anzahl,
    rechenweg: [
      `Jede Leitung ist 0 oder 1. ${bits} Leitungen ergeben 2${hoch(bits)} Bitmuster.`,
      `2${hoch(bits)} = ${Rechnen.deutsch(anzahl)}`,
    ],
  };
}

function speicherGroesse() {
  const bits = zufall(10, 32);
  const bytes = Rechnen.adressen(bits);
  return {
    frage: `Ein Prozessor hat einen Adressbus mit <code>${bits}</code> Bit. Jede Adresse steht für 1 Byte. Wie groß darf der Arbeitsspeicher höchstens sein? Gib die Größe mit Einheit an (Byte, KiB, MiB oder GiB).`,
    loesung: Rechnen.groesseText(bytes),
    pruefe: (e) => Rechnen.liesGroesse(e) === bytes,
    rechenweg: [
      `${bits} Bit ergeben 2${hoch(bits)} Adressen, also 2${hoch(bits)} Byte.`,
      ...umrechnung(bits),
    ],
  };
}

function leitungen() {
  const bits = zufall(10, 34);
  const bytes = Rechnen.adressen(bits);
  return {
    frage: `Ein Arbeitsspeicher ist <code>${Rechnen.groesseText(bytes)}</code> groß und wird byteweise adressiert. Wie viele Adressleitungen braucht der Prozessor mindestens?`,
    loesung: String(bits),
    pruefe: (e) => ganzzahl(e.replace(/\s*(bit|leitungen)\s*$/i, "")) === bits,
    rechenweg: [
      `Die Größe als Zweierpotenz schreiben:`,
      ...umrechnung(bits),
      `Für 2${hoch(bits)} Adressen braucht man ${bits} Leitungen, denn n Leitungen ergeben 2ⁿ Adressen.`,
    ],
  };
}

function zugriffeZaehlen() {
  const datenbits = [8, 16, 32, 64][zufall(0, 3)];
  const bytes = 2 ** zufall(3, 10);
  const n = Rechnen.zugriffe(bytes, datenbits);
  return {
    frage: `Ein Datenbus ist <code>${datenbits}</code> Bit breit. Wie viele Zugriffe braucht der Prozessor, um <code>${Rechnen.groesseText(bytes)}</code> aus dem Speicher zu lesen?`,
    loesung: Rechnen.deutsch(n),
    pruefe: (e) => ganzzahl(e) === n,
    rechenweg: [
      `${datenbits} Bit = ${datenbits / 8} Byte je Zugriff`,
      `${Rechnen.groesseText(bytes)} = ${Rechnen.deutsch(bytes)} Byte`,
      `${Rechnen.deutsch(bytes)} : ${datenbits / 8} = ${Rechnen.deutsch(n)}`,
    ],
  };
}

function setup() {
  noCanvas();
  new Trainer("Trainer: Busse und Speicher", (stufe) => {
    const aufgaben = { adressen: adressenZaehlen, speicher: speicherGroesse, leitungen, zugriffe: zugriffeZaehlen };
    if (stufe === "mix") stufe = Object.keys(aufgaben)[zufall(0, 3)];
    return aufgaben[stufe]();
  }, {
    stufen: [
      ["adressen", "Adressen zählen"],
      ["speicher", "Speichergröße aus dem Adressbus"],
      ["leitungen", "Adressleitungen aus der Speichergröße"],
      ["zugriffe", "Zugriffe über den Datenbus"],
      ["mix", "gemischt"],
    ],
  });
}
