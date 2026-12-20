// Modul 12, Teil 2: Zahlenring für 4 Bit. Die 16 Bitmuster liegen im Kreis.
// Addieren heißt im Uhrzeigersinn weiterzählen. Wer über 15 hinauszählt,
// landet wieder bei 0: Das 5. Bit hat keinen Platz, es gibt einen Überlauf.

const BITS = 4, ANZAHL = 16;
const MX = 190, MY = 186, R = 128;
const MS_JE_SCHRITT = 180;

let wert = 13;
let start = 13, schritte = 0, richtung = 1, seit = -99999;
let letzte = null; // {alt, summand, richtung, ergebnis, ueberlauf}
let summand;

const zt = (n) => String(n).replace("-", "−");
const winkel = (pos) => -HALF_PI + (pos * TWO_PI) / ANZAHL;
const punkt = (pos, r) => [MX + r * cos(winkel(pos)), MY + r * sin(winkel(pos))];

function setup() {
  leinwand(640, 380);
  leiste();
  summand = regler("Summand:", 1, 15, 5, 1);
  knopf("+ Summand", () => bewege(summand.wert(), 1));
  knopf("+1", () => bewege(1, 1));
  knopf("−1", () => bewege(1, -1));
  knopf("auf 0", () => { wert = 0; start = 0; schritte = 0; letzte = null; });
}

function bewege(n, r) {
  const alt = wert;
  const roh = alt + r * n;
  wert = Rechnen.begrenze(roh, BITS);
  start = alt;
  schritte = n;
  richtung = r;
  seit = millis();
  letzte = { alt, summand: n, richtung: r, roh, ergebnis: wert, ueberlauf: roh >= ANZAHL || roh < 0 };
}

/** Position des Zeigers während der Bewegung (Bruchteile erlaubt). */
function zeigerPos() {
  const gelaufen = Math.min(schritte, (millis() - seit) / MS_JE_SCHRITT);
  return start + richtung * gelaufen;
}

function draw() {
  background(FARBE.flaeche);
  const pos = zeigerPos();
  const unterwegs = pos !== start + richtung * schritte;

  // Ring
  noFill();
  stroke(FARBE.rahmen);
  strokeWeight(10);
  circle(MX, MY, 2 * R);

  // zurückgelegter Weg
  if (schritte > 0) {
    stroke(FARBE.daten);
    strokeWeight(10);
    const w1 = winkel(start), w2 = winkel(pos);
    if (richtung > 0) arc(MX, MY, 2 * R, 2 * R, w1, w2);
    else arc(MX, MY, 2 * R, 2 * R, w2, w1);
  }

  // Nahtstelle zwischen 15 und 0
  const [nx1, ny1] = punkt(-0.5, R - 22);
  const [nx2, ny2] = punkt(-0.5, R + 22);
  stroke(FARBE.falsch);
  strokeWeight(3);
  line(nx1, ny1, nx2, ny2);
  noStroke();
  fill(FARBE.falsch);
  textSize(12);
  text("Nahtstelle", nx2 - 6, ny2 - 30);

  // Positionen mit Bitmuster außen und Wert innen
  for (let i = 0; i < ANZAHL; i++) {
    const [x, y] = punkt(i, R);
    noStroke();
    fill(255);
    stroke(FARBE.hell);
    strokeWeight(1.5);
    circle(x, y, 12);
    const [ax, ay] = punkt(i, R + 30);
    const [ix, iy] = punkt(i, R - 30);
    noStroke();
    fill(FARBE.hell);
    textSize(12);
    textStyle(NORMAL);
    text(Rechnen.zuBasis(i, 2, BITS), ax, ay);
    fill(i === wert && !unterwegs ? FARBE.text : FARBE.hell);
    textSize(15);
    textStyle(i === wert && !unterwegs ? BOLD : NORMAL);
    text(i, ix, iy);
  }
  textStyle(NORMAL);

  // Zeiger
  const [zx, zy] = punkt(pos, R);
  stroke(255);
  strokeWeight(3);
  fill(FARBE.daten);
  circle(zx, zy, 26);

  // Mitte
  noStroke();
  fill(FARBE.text);
  textSize(13);
  text("4 Bit", MX, MY - 12);
  text("16 Muster", MX, MY + 8);

  rechtsZeichnen(unterwegs);
  for (let i = 0; i < ANZAHL; i++) klickziel(`Muster ${Rechnen.zuBasis(i, 2, BITS)}`, ...punkt(i, R));
  beschreibe(`Speicher ${Rechnen.zuBasis(wert, 2, BITS)} = ${wert}. ${beschreibung(unterwegs)}`);
}

function rechtsZeichnen(unterwegs) {
  const links = 378;
  noStroke();
  fill(FARBE.text);
  textStyle(BOLD);
  textSize(15);
  textAlign(LEFT, CENTER);
  text("Speicher mit 4 Bit", links + 52, 34);
  textStyle(NORMAL);
  textAlign(CENTER, CENTER);

  const zeigeUeberlauf = letzte && letzte.ueberlauf && letzte.richtung > 0 && !unterwegs;
  // Übertragsstelle links vom Speicher
  const ux = links + 18, y = 80;
  if (zeigeUeberlauf) {
    zeichneBit(ux, y, 34, 1);
    noStroke();
    fill(FARBE.falsch);
    textSize(12);
    text("5. Bit:", ux, y + 32);
    text("kein Platz", ux, y + 47);
  } else {
    stroke(FARBE.rahmen);
    strokeWeight(1.5);
    drawingContext.setLineDash([4, 4]);
    noFill();
    circle(ux, y, 34);
    drawingContext.setLineDash([]);
  }
  stroke(FARBE.text);
  strokeWeight(2);
  noFill();
  rect(links + 44, y - 26, 4 * 46 + 8, 52, 8);
  const anzeige = unterwegs ? Rechnen.begrenze(Math.round(zeigerPos()), BITS) : wert;
  for (let stelle = 0; stelle < BITS; stelle++) {
    zeichneBit(links + 48 + 23 + (BITS - 1 - stelle) * 46, y, 34, Math.floor(anzeige / 2 ** stelle) % 2);
  }
  noStroke();
  fill(FARBE.hell);
  textSize(12);
  for (let stelle = 0; stelle < BITS; stelle++) text(2 ** stelle, links + 48 + 23 + (BITS - 1 - stelle) * 46, y + 36);

  fill(FARBE.text);
  textAlign(LEFT, TOP);
  textSize(15);
  text(beschreibung(unterwegs), links, 140, width - links - 12, 230);
  textAlign(CENTER, CENTER);
}

function beschreibung(unterwegs) {
  if (!letzte) return `Der Zeiger steht auf ${wert} = ${Rechnen.zuBasis(wert, 2, BITS)}₂. Addiere mit „+ Summand“ oder klicke eine Stelle im Ring an.`;
  if (unterwegs) return "Zählt weiter …";
  const { alt, summand: n, richtung: r, roh, ergebnis, ueberlauf } = letzte;
  const zeichen = r > 0 ? "+" : "−";
  const kopf = `${alt} ${zeichen} ${n} = ${zt(roh)}`;
  if (!ueberlauf) return `${kopf} = ${Rechnen.zuBasis(ergebnis, 2, BITS)}₂\n\nDas Ergebnis passt in 4 Bit.`;
  if (r > 0) {
    return `${kopf} = ${Rechnen.gruppiere(Rechnen.zuBasis(roh, 2, BITS + 1))}₂\n\n` +
      `${roh} braucht 5 Bit, der Speicher hat nur 4. Das 5. Bit geht verloren. Übrig bleibt ${Rechnen.zuBasis(ergebnis, 2, BITS)}₂ = ${ergebnis}.\n\n` +
      `Überlauf: Der Zeiger ist über die Nahtstelle gelaufen.`;
  }
  return `${kopf}. Negative Zahlen gibt es hier nicht.\n\nRückwärts über die Nahtstelle landet der Zeiger bei ${Rechnen.zuBasis(ergebnis, 2, BITS)}₂ = ${ergebnis}.` +
    (ergebnis === 15 ? "\n\nMerk dir das Muster 1111. In Teil 3 steht es für −1." : "");
}

function mousePressed() {
  for (let i = 0; i < ANZAHL; i++) {
    const [x, y] = punkt(i, R);
    if (dist(mouseX, mouseY, x, y) < 16) {
      wert = i;
      start = i;
      schritte = 0;
      letzte = null;
      return;
    }
  }
}
