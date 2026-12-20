// Modul 12: Trainer für binäres Rechnen mit 8 Bit.

const BITS = 8;
const zufall = (von, bis) => von + Math.floor(Math.random() * (bis - von + 1));
const zt = (n) => String(n).replace("-", "−");
const muster = (m) => Rechnen.gruppiere(Rechnen.zuBasis(Rechnen.begrenze(m, BITS), 2, BITS));
const vz = (m) => Rechnen.mitVorzeichen(m, BITS);
const istMuster = (e, m) => /^[01\s_]+$/.test(e) && Rechnen.vonBasis(e, 2) === Rechnen.begrenze(m, BITS);
const alsGanzzahl = (e) => {
  const t = e.trim().replace("−", "-").replace(/\./g, "");
  const negativ = t.startsWith("-");
  const b = Rechnen.vonBasis(negativ ? t.slice(1) : t, 10);
  return negativ ? -b : b;
};

/** Schriftliche Addition als Textzeilen, Überträge über den Spalten. */
function schriftlich(a, b, r, zweiteName = "+ B") {
  const zeichen = [];
  for (let stelle = BITS - 1; stelle >= 1; stelle--) zeichen.push(r.spalten[stelle - 1].aus ? "1" : " ");
  zeichen.push(" ");
  const ueb = (r.uebertrag ? "1" : " ") + " " + zeichen.slice(0, 4).join("") + " " + zeichen.slice(4).join("");
  const breite = 10;
  return [
    "Übertrag".padEnd(breite) + ueb,
    "A".padEnd(breite) + "  " + muster(a),
    zweiteName.padEnd(breite) + "  " + muster(b),
    " ".repeat(breite) + "-".repeat(11),
    "Ergebnis".padEnd(breite) + (r.uebertrag ? "1 " : "  ") + muster(r.ergebnis),
  ];
}

function addition() {
  const a = zufall(20, 200);
  const b = zufall(10, 255 - a);
  const r = Rechnen.addiere(a, b, BITS);
  return {
    frage: `Addiere schriftlich: <code>${muster(a)}₂ + ${muster(b)}₂</code>. Gib das Ergebnis als Bitmuster an.`,
    loesung: muster(r.ergebnis),
    pruefe: (e) => istMuster(e, r.ergebnis),
    rechenweg: [...schriftlich(a, b, r), "", `Probe: ${a} + ${b} = ${a + b}`],
  };
}

function negativBilden() {
  const x = zufall(1, 127);
  const inv = Rechnen.invertiere(x, BITS);
  const neg = Rechnen.zweierkomplement(x, BITS);
  return {
    frage: `Stelle <code>−${x}</code> mit 8 Bit im Zweierkomplement dar.`,
    loesung: muster(neg),
    pruefe: (e) => istMuster(e, neg),
    rechenweg: [
      `${x} binär:`.padEnd(17) + muster(x),
      `Bits umdrehen:   ${muster(inv)}`,
      `1 addieren:      ${muster(neg)}`,
      "",
      `Probe: ${muster(neg)} = −128 + ${neg - 128} = −${x}`,
    ],
  };
}

function lesen() {
  const m = zufall(128, 255);
  const wert = vz(m);
  const betrag = Rechnen.zweierkomplement(m, BITS);
  return {
    frage: `Das Bitmuster <code>${muster(m)}₂</code> ist eine Zahl mit Vorzeichen im Zweierkomplement (8 Bit). Welche Dezimalzahl ist es?`,
    loesung: zt(wert),
    pruefe: (e) => alsGanzzahl(e) === wert,
    rechenweg: [
      "Die führende 1 zeigt: Die Zahl ist negativ.",
      "",
      "Weg 1: Zweierkomplement bilden, das ergibt den Betrag.",
      `  umdrehen: ${muster(Rechnen.invertiere(m, BITS))}, plus 1: ${muster(betrag)} = ${betrag}`,
      `  also ${zt(wert)}`,
      "",
      "Weg 2: Das höchste Bit zählt −128 statt 128.",
      `  −128 + ${m - 128} = ${zt(wert)}`,
    ],
  };
}

function subtraktion() {
  const a = zufall(5, 127);
  const b = zufall(5, 127);
  const r = Rechnen.subtrahiere(a, b, BITS);
  return {
    frage: `Berechne <code>${a} − ${b}</code> mit 8 Bit im Zweierkomplement. Gib das Ergebnis als Bitmuster an.`,
    loesung: `${muster(r.ergebnis)} (= ${zt(a - b)})`,
    pruefe: (e) => istMuster(e, r.ergebnis),
    rechenweg: [
      `A = ${a} = ${muster(a)},  B = ${b} = ${muster(b)}`,
      `−B: umdrehen ${muster(Rechnen.invertiere(b, BITS))}, plus 1 = ${muster(r.negB)}`,
      "",
      ...schriftlich(a, r.negB, r, "+ (−B)"),
      "",
      (r.uebertrag ? "Das 9. Bit fällt weg. " : "") + `Ergebnis ${muster(r.ergebnis)} = ${zt(a - b)}`,
    ],
  };
}

function ueberlauf() {
  // Etwa die Hälfte der Aufgaben hat einen Überlauf.
  let sa, sb;
  if (Math.random() < 0.5) {
    sa = zufall(40, 127);
    sb = zufall(128 - sa, 127);
    if (Math.random() < 0.5) { sa = -sa; sb = -sb - 1; }
  } else {
    sa = zufall(-100, 100);
    sb = zufall(Math.max(-128 - sa, -100), Math.min(127 - sa, 100));
  }
  const a = Rechnen.begrenze(sa, BITS), b = Rechnen.begrenze(sb, BITS);
  const r = Rechnen.addiere(a, b, BITS);
  const antwort = r.ueberlauf ? "ja" : "nein";
  return {
    frage: `Ein Rechenwerk addiert die Zahlen mit Vorzeichen <code>${muster(a)}₂ + ${muster(b)}₂</code> (8 Bit, Zweierkomplement). Gibt es einen Überlauf? Antworte mit ja oder nein.`,
    loesung: antwort,
    pruefe: (e) => e.trim().toLowerCase() === antwort,
    rechenweg: [
      `A = ${zt(sa)}, B = ${zt(sb)}, richtige Summe: ${zt(sa + sb)}`,
      "Mit Vorzeichen passen in 8 Bit nur −128 bis 127.",
      "",
      ...schriftlich(a, b, r),
      "",
      `Das Ergebnis-Muster bedeutet ${zt(vz(r.ergebnis))}.`,
      r.ueberlauf
        ? "Zwei Zahlen mit gleichem Vorzeichen ergeben eines mit anderem Vorzeichen: Überlauf."
        : "Das Ergebnis stimmt, kein Überlauf.",
    ],
  };
}

function setup() {
  noCanvas();
  new Trainer("Trainer: binär rechnen", (stufe) => {
    const aufgaben = { add: addition, neg: negativBilden, lesen, sub: subtraktion, ueber: ueberlauf };
    if (stufe === "mix") stufe = Object.keys(aufgaben)[zufall(0, 4)];
    return aufgaben[stufe]();
  }, {
    stufen: [
      ["add", "Addition, 8 Bit"],
      ["neg", "−x im Zweierkomplement"],
      ["lesen", "Zweierkomplement lesen"],
      ["sub", "Subtraktion als Addition"],
      ["ueber", "Überlauf erkennen"],
      ["mix", "gemischt"],
    ],
  });
}
