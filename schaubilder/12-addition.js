// Modul 12, Teil 1: schriftliche Addition zweier 8-Bit-Zahlen, Spalte für Spalte.
// Der Übertrag wandert von rechts nach links. Unten zeigen vier Kästen die
// Regeln. Hervorgehoben ist die, die in der aktuellen Spalte gilt.

const BITS = 8;
const SPALTE = 44, RECHTS = 470, D = 32;
const Y_STELLENWERT = 24, Y_UEBERTRAG = 58, Y_A = 100, Y_B = 146, Y_LINIE = 174, Y_SUMME = 206;
const REGELN = [
  ["0 + 0 = 0", "schreibe 0"],
  ["0 + 1 = 1", "schreibe 1"],
  ["1 + 1 = 10₂", "schreibe 0, Übertrag 1"],
  ["1 + 1 + 1 = 11₂", "schreibe 1, Übertrag 1"],
];

let a = 0b01011011, b = 0b00101110;
let rechnung;
let ablauf;

const xVon = (stelle) => RECHTS - stelle * SPALTE;
const bit = (zahl, stelle) => Math.floor(zahl / 2 ** stelle) % 2;

function setup() {
  leinwand(640, 372);
  ablauf = new Ablauf(BITS + 1);
  leiste();
  knopf("Zufallszahlen", () => {
    a = Math.floor(Math.random() * 256);
    b = Math.floor(Math.random() * 256);
    neu();
  });
  knopf("Beispiel 91 + 46", () => { a = 91; b = 46; neu(); });
  neu();
}

function neu() {
  rechnung = Rechnen.addiere(a, b, BITS);
  ablauf.neu(BITS + 1);
}

function beschriftung(textInhalt, y) {
  noStroke();
  fill(FARBE.text);
  textAlign(LEFT, CENTER);
  textStyle(NORMAL);
  textSize(15);
  text(textInhalt, 16, y);
  textAlign(CENTER, CENTER);
}

function dezimal(wert, y, fett = false) {
  noStroke();
  fill(FARBE.text);
  textAlign(LEFT, CENTER);
  textStyle(fett ? BOLD : NORMAL);
  textSize(17);
  text(`= ${wert}`, RECHTS + 34, y);
  textAlign(CENTER, CENTER);
  textStyle(NORMAL);
}

function offen(x, y) {
  stroke(FARBE.rahmen);
  strokeWeight(2);
  fill(255);
  circle(x, y, D);
  noStroke();
  fill(FARBE.rahmen);
  textSize(14);
  text("?", x, y + 1);
}

function erklaerung(s) {
  if (s === 0) return "Klicke Lampen in A und B an, um die Zahlen zu ändern. Mit ▶ rechnest du Spalte für Spalte, von rechts nach links.";
  if (s <= BITS) {
    const sp = rechnung.spalten[s - 1];
    const teile = [sp.a, sp.b].concat(sp.ein ? ["Übertrag 1"] : []);
    const n = sp.a + sp.b + sp.ein;
    const binaer = n >= 2 ? ` = ${Rechnen.zuBasis(n, 2)}₂` : "";
    const rest = sp.aus ? `Schreibe ${sp.summe}, Übertrag 1 in die nächste Spalte.` : `Schreibe ${sp.summe}, kein Übertrag.`;
    return `Spalte 2${hoch(sp.stelle)}: ${teile.join(" + ")} = ${n}${binaer}. ${rest}`;
  }
  if (rechnung.uebertrag) {
    return `Der letzte Übertrag braucht eine 9. Stelle: ${a} + ${b} = ${a + b}. Mit 8 Bit bleibt nur ${rechnung.ergebnis} übrig. Mehr dazu in Teil 2.`;
  }
  return `Fertig: ${Rechnen.gruppiere(Rechnen.zuBasis(rechnung.ergebnis, 2, BITS))}₂ = ${rechnung.ergebnis}. Probe im Zehnersystem: ${a} + ${b} = ${a + b}.`;
}

function draw() {
  background(FARBE.flaeche);
  const s = ablauf.schritt;
  const aktuell = s >= 1 && s <= BITS ? s - 1 : -1;

  // aktuelle Spalte hinterlegen
  if (aktuell >= 0) {
    noStroke();
    fill(242, 183, 5, 55);
    rect(xVon(aktuell) - SPALTE / 2 + 2, Y_UEBERTRAG - 20, SPALTE - 4, Y_SUMME - Y_UEBERTRAG + 42, 8);
  }

  // Stellenwerte
  noStroke();
  fill(FARBE.hell);
  textSize(12);
  for (let stelle = 0; stelle <= BITS; stelle++) text(2 ** stelle, xVon(stelle), Y_STELLENWERT);

  beschriftung("Übertrag", Y_UEBERTRAG);
  beschriftung("A", Y_A);
  beschriftung("+ B", Y_B);
  beschriftung("Summe", Y_SUMME);

  // Überträge: über der Spalte, in die sie wandern (nur Einsen werden notiert)
  for (let i = 0; i < Math.min(s, BITS); i++) {
    const sp = rechnung.spalten[i];
    if (!sp.aus) continue;
    const x = xVon(i + 1);
    stroke(FARBE.steuerung);
    strokeWeight(2);
    fill(255);
    circle(x, Y_UEBERTRAG, 24);
    noStroke();
    fill(FARBE.steuerung);
    textStyle(BOLD);
    textSize(14);
    text("1", x, Y_UEBERTRAG + 1);
    textStyle(NORMAL);
    // frisch entstandener Übertrag: kleiner Pfeil von der Spalte rechts
    if (i === s - 1) {
      const t = ablauf.fortschritt(400);
      pfeil(xVon(i) - 4, Y_UEBERTRAG + 14, lerp(xVon(i) - 4, x + 14, t), lerp(Y_UEBERTRAG + 14, Y_UEBERTRAG + 4, t), FARBE.steuerung, 2);
    }
  }

  for (let stelle = 0; stelle < BITS; stelle++) {
    const x = xVon(stelle);
    zeichneBit(x, Y_A, D, bit(a, stelle));
    zeichneBit(x, Y_B, D, bit(b, stelle));
    if (stelle < s) zeichneBit(x, Y_SUMME, D, rechnung.spalten[stelle].summe);
    else offen(x, Y_SUMME);
  }
  // 9. Stelle nur am Ende und nur, wenn es einen Übertrag gibt
  if (s > BITS && rechnung.uebertrag) {
    zeichneBit(xVon(BITS), Y_SUMME, D, 1);
    noStroke();
    fill(FARBE.falsch);
    textSize(12);
    text("9. Bit", xVon(BITS), Y_SUMME + 28);
  }

  stroke(FARBE.text);
  strokeWeight(2);
  line(xVon(BITS) - SPALTE / 2, Y_LINIE, xVon(0) + SPALTE / 2, Y_LINIE);

  dezimal(a, Y_A);
  dezimal(b, Y_B);
  if (s > BITS) dezimal(rechnung.uebertrag ? `${a + b} (9 Bit)` : rechnung.ergebnis, Y_SUMME, true);

  // Regeln
  const regel = aktuell >= 0 ? (() => { const sp = rechnung.spalten[aktuell]; return sp.a + sp.b + sp.ein; })() : -1;
  const kb = 146, kh = 56, ky = 248;
  for (let i = 0; i < 4; i++) {
    const kx = 16 + i * (kb + 10);
    stroke(i === regel ? "#b88a00" : FARBE.rahmen);
    strokeWeight(i === regel ? 3 : 1);
    fill(i === regel ? color(242, 183, 5, 70) : color(255));
    rect(kx, ky, kb, kh, 8);
    noStroke();
    fill(FARBE.text);
    textStyle(BOLD);
    textSize(16);
    text(REGELN[i][0], kx + kb / 2, ky + 18);
    textStyle(NORMAL);
    textSize(13);
    fill(FARBE.hell);
    text(REGELN[i][1], kx + kb / 2, ky + 40);
  }

  noStroke();
  fill(FARBE.text);
  textSize(16);
  textAlign(LEFT, TOP);
  text(erklaerung(s), 16, 322, width - 32, 48);
  textAlign(CENTER, CENTER);
  for (let stelle = 0; stelle < BITS; stelle++) {
    klickziel(`A ${2 ** stelle}`, xVon(stelle), Y_A);
    klickziel(`B ${2 ** stelle}`, xVon(stelle), Y_B);
  }
  beschreibe(`A = ${a}, B = ${b}, Schritt ${s} von ${BITS + 1}. ${erklaerung(s)}`);
}

function mousePressed() {
  for (let stelle = 0; stelle < BITS; stelle++) {
    const x = xVon(stelle);
    if (dist(mouseX, mouseY, x, Y_A) <= D * 0.6) { a ^= 2 ** stelle; neu(); return; }
    if (dist(mouseX, mouseY, x, Y_B) <= D * 0.6) { b ^= 2 ** stelle; neu(); return; }
  }
}
