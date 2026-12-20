// Modul 12, Teil 3: Zweierkomplement mit 4 Bit. Derselbe Zahlenring wie in
// Teil 2, aber die Muster mit führender 1 bedeuten jetzt negative Zahlen.
// Schritt für Schritt wird aus x die Zahl −x: Bits umdrehen, 1 addieren.

const BITS = 4, ANZAHL = 16;
const MX = 190, MY = 190, R = 128;
const HELL_POSITIV = "#cddcf4", HELL_NEGATIV = "#e2d4ef";

let x = 5; // als Bitmuster 0 bis 15
let ablauf;

const zt = (n) => String(n).replace("-", "−");
const muster = (m) => Rechnen.zuBasis(m, 2, BITS);
const vz = (m) => Rechnen.mitVorzeichen(m, BITS);
const winkel = (pos) => -HALF_PI + (pos * TWO_PI) / ANZAHL;
const punkt = (pos, r) => [MX + r * cos(winkel(pos)), MY + r * sin(winkel(pos))];

function setup() {
  leinwand(640, 400);
  ablauf = new Ablauf(2);
  leiste();
  knopf("x: +1", () => setzeX(x + 1));
  knopf("x: −1", () => setzeX(x - 1));
}

function setzeX(m) {
  x = Rechnen.begrenze(m, BITS);
  ablauf.neu(2);
}

function marke(pos, farbe, beschriftung, aussen) {
  const [px, py] = punkt(pos, R);
  stroke(255);
  strokeWeight(3);
  fill(farbe);
  circle(px, py, 24);
  const [lx, ly] = punkt(pos, aussen ? R + 58 : R - 58);
  noStroke();
  fill(farbe);
  textStyle(BOLD);
  textSize(14);
  text(beschriftung, lx, ly);
  textStyle(NORMAL);
}

function draw() {
  background(FARBE.flaeche);
  const s = ablauf.schritt;
  const inv = Rechnen.invertiere(x, BITS);
  const neg = Rechnen.zweierkomplement(x, BITS);

  // zwei Hälften des Rings
  noFill();
  strokeWeight(14);
  strokeCap(SQUARE);
  const halb = PI / ANZAHL;
  stroke(HELL_POSITIV);
  arc(MX, MY, 2 * R, 2 * R, winkel(0) - halb, winkel(8) - halb);
  stroke(HELL_NEGATIV);
  arc(MX, MY, 2 * R, 2 * R, winkel(8) - halb, winkel(16) - halb);
  strokeCap(ROUND);

  // Spiegelachse durch 0 und −8
  stroke(FARBE.hell);
  strokeWeight(1.5);
  drawingContext.setLineDash([5, 5]);
  line(MX, MY - 60, MX, MY + 60);
  line(MX, MY - R - 16, MX, MY - R + 12);
  line(MX, MY + R - 12, MX, MY + R + 16);
  drawingContext.setLineDash([]);

  for (let i = 0; i < ANZAHL; i++) {
    const [px, py] = punkt(i, R);
    stroke(FARBE.hell);
    strokeWeight(1.5);
    fill(255);
    circle(px, py, 12);
    const [ax, ay] = punkt(i, R + 30);
    const [ix, iy] = punkt(i, R - 30);
    noStroke();
    fill(FARBE.hell);
    textSize(12);
    text(muster(i), ax, ay);
    fill(FARBE.text);
    textSize(15);
    text(zt(vz(i)), ix, iy);
  }

  // Legende unter dem Ring
  noStroke();
  textSize(13);
  textAlign(LEFT, CENTER);
  fill(HELL_NEGATIV);
  rect(20, 372, 14, 14, 3);
  fill(HELL_POSITIV);
  rect(200, 372, 14, 14, 3);
  fill(FARBE.text);
  text("führende 1: negativ", 40, 379);
  text("führende 0: null und positiv", 220, 379);
  textAlign(CENTER, CENTER);

  // Marken: x immer, umgedreht ab Schritt 1, −x ab Schritt 2
  if (s === 1) marke(inv, FARBE.steuerung, "", false);
  if (s >= 2 && neg !== x) marke(neg, FARBE.ergebnis, "−x", false);
  marke(x, FARBE.daten, s >= 2 && neg === x ? "x = −x" : "x", false);

  rechtsZeichnen(s, inv, neg);
  for (let i = 0; i < ANZAHL; i++) klickziel(`Muster ${muster(i)}`, ...punkt(i, R));
  beschreibe(`x = ${zt(vz(x))}, Schritt ${s} von 2. ${erklaerung(s, inv, neg)}`);
}

function zeile(y, titel, m, sichtbar, farbe) {
  const links = 388;
  noStroke();
  fill(FARBE.text);
  textAlign(LEFT, CENTER);
  textSize(13);
  text(titel, links + 16, y);
  textAlign(CENTER, CENTER);
  fill(farbe);
  circle(links + 4, y, 12);
  for (let stelle = 0; stelle < BITS; stelle++) {
    const bx = links + 104 + (BITS - 1 - stelle) * 28;
    if (sichtbar) zeichneBit(bx, y, 24, Math.floor(m / 2 ** stelle) % 2);
    else {
      stroke(FARBE.rahmen);
      strokeWeight(1.5);
      fill(255);
      circle(bx, y, 24);
    }
  }
  if (sichtbar) {
    noStroke();
    fill(farbe);
    textStyle(BOLD);
    textSize(16);
    textAlign(LEFT, CENTER);
    text(`= ${zt(vz(m))}`, links + 206, y);
    textAlign(CENTER, CENTER);
    textStyle(NORMAL);
  }
}

function rechtsZeichnen(s, inv, neg) {
  zeile(36, "x", x, true, FARBE.daten);
  zeile(76, "umgedreht", inv, s >= 1, FARBE.steuerung);
  zeile(116, "+ 1 = −x", neg, s >= 2, FARBE.ergebnis);

  noStroke();
  fill(FARBE.text);
  textAlign(LEFT, TOP);
  textSize(15);
  text(erklaerung(s, inv, neg), 392, 150, width - 392 - 10, 240);
  textAlign(CENTER, CENTER);
}

function erklaerung(s, inv, neg) {
  const wx = vz(x);
  if (s === 0) return `x = ${zt(wx)} = ${muster(x)}₂. Gesucht ist das Bitmuster für −x. Drücke ▶ oder klicke im Ring eine andere Zahl an.`;
  if (s === 1) {
    return `Alle Bits umdrehen: ${muster(x)} → ${muster(inv)}. Das ist ${zt(vz(inv))}, im Ring genau eine Stelle vor dem Ziel.`;
  }
  if (x === 8) {
    return `1 addieren: ${muster(inv)} + 1 = ${muster(neg)}, wieder −8. Die Zahl 8 passt nicht in 4 Bit (höchstens 7). Die kleinste Zahl hat kein Gegenstück.`;
  }
  const probe = Rechnen.addiere(x, neg, BITS);
  const nullFall = x === 0 ? " Es gibt also nur eine Null." : "";
  return `1 addieren: ${muster(inv)} + 1 = ${muster(neg)} = ${zt(vz(neg))}.${nullFall}\n\n` +
    `Probe: ${muster(x)} + ${muster(neg)} = ${probe.uebertrag ? "1 " : ""}${muster(probe.ergebnis)}. ` +
    (probe.uebertrag ? "Das 5. Bit fällt weg, übrig bleibt 0." : "Das ergibt 0.");
}

function mousePressed() {
  for (let i = 0; i < ANZAHL; i++) {
    const [px, py] = punkt(i, R);
    if (dist(mouseX, mouseY, px, py) < 16) return setzeX(i);
  }
}
