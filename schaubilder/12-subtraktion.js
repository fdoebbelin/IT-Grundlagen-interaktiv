// Modul 12, Teil 4: Subtraktion als Addition. A − B = A + (−B), mit 8 Bit.
// Erst entsteht −B im Zweierkomplement, dann wird schriftlich addiert und
// das 9. Bit gestrichen.

const BITS = 8;
const SPALTE = 36, RECHTS = 430, D = 26;
const Y_B = 30, Y_INV = 66, Y_NEG = 102, Y_TRENN = 128;
const Y_UEB = 152, Y_A = 186, Y_NB = 222, Y_LINIE = 244, Y_ERG = 268;

let a = 45, b = 23;
let r;
let ablauf;

const zt = (n) => String(n).replace("-", "−");
const xVon = (stelle) => RECHTS - stelle * SPALTE;
const bitVon = (m, stelle) => Math.floor(m / 2 ** stelle) % 2;
const muster = (m) => Rechnen.gruppiere(Rechnen.zuBasis(m, 2, BITS));
const vz = (m) => Rechnen.mitVorzeichen(m, BITS);

function setup() {
  leinwand(640, 360);
  ablauf = new Ablauf(4);
  leiste();
  regler("A:", 0, 127, a, 1, (w) => { a = w; neu(); });
  regler("B:", 0, 127, b, 1, (w) => { b = w; neu(); });
  neu();
}

function neu() {
  r = Rechnen.subtrahiere(a, b, BITS);
  ablauf.neu(4);
}

function reihe(y, titel, m, sichtbar, wertText = null) {
  noStroke();
  fill(FARBE.text);
  textAlign(LEFT, CENTER);
  textSize(14);
  text(titel, 16, y);
  textAlign(CENTER, CENTER);
  for (let stelle = 0; stelle < BITS; stelle++) {
    const x = xVon(stelle);
    if (sichtbar) zeichneBit(x, y, D, bitVon(m, stelle));
    else {
      stroke(FARBE.rahmen);
      strokeWeight(1.5);
      fill(255);
      circle(x, y, D);
    }
  }
  if (sichtbar && wertText !== null) {
    noStroke();
    fill(FARBE.text);
    textAlign(LEFT, CENTER);
    textSize(15);
    text(wertText, RECHTS + 28, y);
    textAlign(CENTER, CENTER);
  }
}

function erklaerung(s) {
  if (s === 0) return `Gesucht: ${a} − ${b}. Das Rechenwerk subtrahiert nicht, es bildet −${b} und addiert. Drücke ▶.`;
  if (s === 1) return `Schritt 1: Alle Bits von B umdrehen: ${muster(b)} → ${muster(Rechnen.invertiere(b, BITS))}.`;
  if (s === 2) return `Schritt 2: 1 addieren. ${muster(r.negB)} ist das Bitmuster für −${b}.`;
  if (s === 3) {
    return `Schritt 3: A + (−B) schriftlich addieren wie in Teil 1.` +
      (r.uebertrag ? " Ganz links entsteht ein Übertrag in eine 9. Stelle." : " Diesmal entsteht keine 9. Stelle.");
  }
  const wert = vz(r.ergebnis);
  return (r.uebertrag ? "Schritt 4: Das 9. Bit fällt weg, es passt nicht in 8 Bit. " : "Schritt 4: ") +
    `Ergebnis: ${muster(r.ergebnis)}₂ = ${zt(wert)}` +
    (wert < 0 ? ". Die führende 1 zeigt: Die Zahl ist negativ." : ".") +
    ` Probe: ${a} − ${b} = ${zt(a - b)}.`;
}

function draw() {
  background(FARBE.flaeche);
  const s = ablauf.schritt;
  const inv = Rechnen.invertiere(b, BITS);

  reihe(Y_B, "B", b, true, `= ${b}`);
  reihe(Y_INV, "umgedreht", inv, s >= 1, `= ${zt(vz(inv))}`);
  reihe(Y_NEG, "+ 1 = −B", r.negB, s >= 2, `= ${zt(vz(r.negB))}`);

  stroke(FARBE.rahmen);
  strokeWeight(1);
  drawingContext.setLineDash([4, 4]);
  line(16, Y_TRENN, width - 16, Y_TRENN);
  drawingContext.setLineDash([]);

  noStroke();
  fill(FARBE.text);
  textAlign(LEFT, CENTER);
  textSize(14);
  text("Übertrag", 16, Y_UEB);
  textAlign(CENTER, CENTER);
  if (s >= 3) {
    r.spalten.forEach((sp, i) => {
      if (!sp.aus) return;
      noStroke();
      fill(FARBE.steuerung);
      textStyle(BOLD);
      textSize(13);
      text("1", xVon(i + 1), Y_UEB);
      textStyle(NORMAL);
    });
  }
  reihe(Y_A, "A", a, true, `= ${a}`);
  reihe(Y_NB, "+ (−B)", r.negB, s >= 2, `= ${zt(vz(r.negB))}`);
  stroke(FARBE.text);
  strokeWeight(2);
  line(xVon(BITS) - SPALTE / 2, Y_LINIE, xVon(0) + SPALTE / 2, Y_LINIE);
  reihe(Y_ERG, "Ergebnis", r.ergebnis, s >= 3, s >= 4 ? `= ${zt(vz(r.ergebnis))}` : null);

  // 9. Stelle
  if (s >= 3 && r.uebertrag) {
    const x = xVon(BITS);
    zeichneBit(x, Y_ERG, D, 1);
    if (s >= 4) {
      stroke(FARBE.falsch);
      strokeWeight(3);
      line(x - 16, Y_ERG - 16, x + 16, Y_ERG + 16);
      line(x - 16, Y_ERG + 16, x + 16, Y_ERG - 16);
    }
  }

  noStroke();
  fill(FARBE.text);
  textSize(16);
  textAlign(LEFT, TOP);
  text(erklaerung(s), 16, 298, width - 32, 60);
  textAlign(CENTER, CENTER);
  beschreibe(`A = ${a}, B = ${b}, Schritt ${s} von 4. ${erklaerung(s)}`);
}
