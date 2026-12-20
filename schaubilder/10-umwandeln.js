// Modul 10, Teil 4: Dezimal nach binär, Schritt für Schritt.
// Restwertmethode: fortgesetzt durch 2 teilen, Reste von unten nach oben lesen.
// Subtraktionsmethode: von 128 abwärts prüfen, ob der Stellenwert noch passt.

const BITS = 8;
const ZEILE_Y = 46, ZEILE_H = 33;
const LAMPE_X = 352, LAMPE_ABSTAND = 38, LAMPE_Y = 128, LAMPE_D = 30;

let zahl = 45;
let methode = "rest";
let schritte = [];
let ablauf;

function setup() {
  leinwand(640, 410);
  leiste();
  regler("Zahl:", 0, 255, zahl, 1, (w) => { zahl = w; neu(); });
  auswahl("Methode:", [["rest", "Restwertmethode"], ["sub", "Subtraktionsmethode"]], (w) => { methode = w; neu(); });
  ablauf = new Ablauf(1);
  neu();
}

function neu() {
  schritte = methode === "rest" ? Rechnen.restwertSchritte(zahl, 2) : Rechnen.subtraktionsSchritte(zahl, BITS);
  // Ein Schritt je Zeile und einer zum Ablesen des Ergebnisses.
  ablauf.neu(schritte.length + 1);
}

/** Welche Bits sind nach s Schritten schon bekannt? Liste je Stelle: 0, 1 oder null. */
function bekannteBits(s) {
  const bits = Array(BITS).fill(null);
  const sichtbar = Math.min(s, schritte.length);
  for (let i = 0; i < sichtbar; i++) {
    if (methode === "rest") bits[i] = schritte[i].rest;
    else bits[BITS - 1 - i] = schritte[i].passt ? 1 : 0;
  }
  // Am Ende sind die führenden Stellen 0.
  if (s > schritte.length) for (let i = 0; i < BITS; i++) if (bits[i] === null) bits[i] = 0;
  return bits;
}

function zeileText(sch) {
  if (methode === "rest") return `${sch.dividend} : 2 = ${sch.quotient}   Rest ${sch.rest}`;
  if (sch.passt) return `${sch.stellenwert} passt in ${sch.vorher}  →  1, Rest ${sch.nachher}`;
  return `${sch.stellenwert} passt nicht in ${sch.vorher}  →  0`;
}

function erklaerung(s) {
  const binaer = Rechnen.zuBasis(zahl, 2);
  if (s === 0) {
    return methode === "rest"
      ? `Teile ${zahl} immer wieder durch 2 und schreibe den Rest auf. Drücke ▶.`
      : `Prüfe von 128 abwärts, ob der Stellenwert in die Zahl passt. Drücke ▶.`;
  }
  if (s > schritte.length) {
    return methode === "rest"
      ? `Reste von unten nach oben gelesen: ${binaer}₂. Mit 8 Bit: ${Rechnen.gruppiere(Rechnen.zuBasis(zahl, 2, 8))}₂`
      : `Bits von oben nach unten gelesen: ${Rechnen.gruppiere(Rechnen.zuBasis(zahl, 2, 8))}₂`;
  }
  const sch = schritte[s - 1];
  if (methode === "rest") {
    const ende = sch.quotient === 0 ? " Der Quotient ist 0, fertig." : "";
    return `Der Rest ${sch.rest} ist das Bit für 2${hoch(s - 1)}.${ende}`;
  }
  return sch.passt
    ? `${sch.stellenwert} passt: Bit für ${sch.stellenwert} ist 1, weiter mit dem Rest ${sch.nachher}.`
    : `${sch.stellenwert} ist größer als ${sch.vorher}: Bit für ${sch.stellenwert} ist 0.`;
}

function draw() {
  background(FARBE.flaeche);
  const s = ablauf.schritt;

  // Rechenzeilen links
  textAlign(LEFT, CENTER);
  textSize(methode === "rest" ? 18 : 16);
  for (let i = 0; i < Math.min(s, schritte.length); i++) {
    const y = ZEILE_Y + i * ZEILE_H;
    noStroke();
    if (i === s - 1) {
      fill(242, 183, 5, 70);
      rect(14, y - ZEILE_H / 2 + 2, 314, ZEILE_H - 4, 6);
    }
    fill(FARBE.text);
    textStyle(NORMAL);
    text(zeileText(schritte[i]), 24, y);
  }
  textAlign(CENTER, CENTER);

  // Lesepfeil am Ende der Restwertmethode
  if (methode === "rest" && s > schritte.length) {
    const unten = ZEILE_Y + (schritte.length - 1) * ZEILE_H;
    pfeil(300, unten + 10, 300, ZEILE_Y - 10, FARBE.ergebnis, 3);
    push();
    translate(318, (unten + ZEILE_Y) / 2);
    rotate(-HALF_PI);
    noStroke();
    fill(FARBE.ergebnis);
    textSize(13);
    if (schritte.length > 2) text("von unten nach oben lesen", 0, 0);
    pop();
  }

  // Ergebnis-Bits rechts: bekannt als Lampe, unbekannt als Fragezeichen
  const bits = bekannteBits(s);
  noStroke();
  fill(FARBE.text);
  textSize(15);
  textStyle(BOLD);
  text("Ergebnis mit 8 Bit", LAMPE_X + 3.5 * LAMPE_ABSTAND, LAMPE_Y - 66);
  for (let stelle = 0; stelle < BITS; stelle++) {
    const x = LAMPE_X + (BITS - 1 - stelle) * LAMPE_ABSTAND;
    noStroke();
    fill(FARBE.hell);
    textStyle(NORMAL);
    textSize(13);
    text("2" + hoch(stelle), x, LAMPE_Y - 32);
    text(2 ** stelle, x, LAMPE_Y + 32);
    if (bits[stelle] === null) {
      stroke(FARBE.rahmen);
      strokeWeight(2);
      fill(255);
      circle(x, LAMPE_Y, LAMPE_D);
      noStroke();
      fill(FARBE.rahmen);
      textSize(14);
      text("?", x, LAMPE_Y + 1);
    } else {
      zeichneBit(x, LAMPE_Y, LAMPE_D, bits[stelle]);
    }
  }

  noStroke();
  fill(FARBE.text);
  textStyle(NORMAL);
  textSize(16);
  text(erklaerung(s), 15, height - 62, width - 30, 56);
  const name = methode === "rest" ? "Restwertmethode" : "Subtraktionsmethode";
  beschreibe(`${name} für ${zahl}, Schritt ${s} von ${ablauf.anzahl}. ${erklaerung(s)}`);
}
