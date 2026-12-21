// Modul 26, Teil 2: SIMD. Eine Anweisung bearbeitet 1, 2, 4 oder 8 Pixel zugleich.

const PIXEL = [10, 60, 110, 160, 200, 210, 230, 250];
const PLUS = 50;
const X0 = 88, FELD = 66;

let breite = 1, ablauf;

function setup() {
  leinwand(640, 300);
  ablauf = new Ablauf(8);
  leiste();
  auswahl("Werte je Anweisung:", ["1", "2", "4", "8"], (w) => {
    breite = Number(w);
    ablauf.neu(Rechnen.takteFuer(PIXEL.length, breite));
  });
}

/** Ein Pixel in seiner Graustufe, mit der Zahl darin. */
function pixel(i, y, wert, betont) {
  stroke(betont ? FARBE.daten : FARBE.rahmen);
  strokeWeight(betont ? 4 : 1);
  fill(wert === null ? 255 : wert);
  rect(X0 + i * FELD, y, FELD - 10, 46, 4);
  noStroke();
  fill(wert === null || wert > 127 ? FARBE.text : 255);
  textSize(16);
  textStyle(BOLD);
  text(wert === null ? "–" : wert, X0 + i * FELD + (FELD - 10) / 2, y + 24);
  textStyle(NORMAL);
}

function draw() {
  background(FARBE.flaeche);
  const s = ablauf.schritt, g = ablauf.anzahl;
  const neu = PIXEL.map((p, i) => (i < s * breite ? Rechnen.aufhellen(p, PLUS) : null));
  const jetzt = (i) => s > 0 && i >= (s - 1) * breite && i < s * breite;

  noStroke();
  fill(FARBE.text);
  textSize(14);
  textAlign(LEFT, CENTER);
  text("vorher", 16, 48);
  text("nachher", 16, 188);
  textAlign(CENTER, CENTER);
  PIXEL.forEach((p, i) => {
    pixel(i, 24, p, jetzt(i));
    pixel(i, 164, neu[i], jetzt(i));
  });

  if (s > 0) {
    const x = X0 + (s - 1) * breite * FELD, b = breite * FELD - 10;
    stroke(FARBE.steuerung);
    strokeWeight(2);
    fill(255);
    rect(x, 94, b, 40, 6);
    noStroke();
    fill(FARBE.text);
    textStyle(BOLD);
    textSize(15);
    text(`+ ${PLUS}`, x + b / 2, 115);
    textStyle(NORMAL);
    for (let i = (s - 1) * breite; i < s * breite; i++) {
      const m = X0 + i * FELD + (FELD - 10) / 2;
      pfeil(m, 74, m, 92, FARBE.daten);
      pfeil(m, 137, m, 160, FARBE.daten);
    }
  }

  noStroke();
  fill(FARBE.text);
  textAlign(LEFT, TOP);
  textSize(15);
  text(`Anweisung ${s} von ${g}: „Addiere ${PLUS}, höchstens bis 255“ für ${breite} ${breite === 1 ? "Pixel" : "Pixel gleichzeitig"}.`, 16, 236);
  text(`8 Pixel : ${breite} je Anweisung = ${g} ${g === 1 ? "Anweisung" : "Anweisungen"}`, 16, 262);
  textAlign(CENTER, CENTER);

  const werte = PIXEL.map((p, i) => neu[i] ?? p).join(", ");
  beschreibe(`${breite} ${breite === 1 ? "Wert" : "Werte"} je Anweisung: Anweisung ${s} von ${g}. Pixel: ${werte}.`);
}
