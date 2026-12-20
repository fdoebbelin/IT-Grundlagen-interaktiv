// Modul 00: Lampen zum Anklicken, Regler und Knöpfe ausprobieren.

let anzahl = 5;
let an = [];

function setup() {
  leinwand(640, 170);
  an = Array(8).fill(false);
  leiste();
  regler("Anzahl Lampen:", 1, 8, anzahl, 1, (w) => (anzahl = w));
  knopf("Alle an", () => an.fill(true));
  knopf("Alle aus", () => an.fill(false));
}

function xVon(i) {
  const abstand = 70;
  return width / 2 + (i - (anzahl - 1) / 2) * abstand;
}

function draw() {
  background(FARBE.flaeche);
  for (let i = 0; i < anzahl; i++) zeichneBit(xVon(i), 65, 46, an[i] ? 1 : 0);
  const leuchten = an.slice(0, anzahl).filter(Boolean).length;
  noStroke();
  fill(FARBE.text);
  textSize(16);
  textStyle(NORMAL);
  text(`Es leuchten ${leuchten} von ${anzahl} Lampen. Klicke auf eine Lampe, um sie umzuschalten.`, width / 2, 135);
  for (let i = 0; i < anzahl; i++) klickziel(`Lampe ${i + 1}`, xVon(i), 65);
  beschreibe(`Es leuchten ${leuchten} von ${anzahl} Lampen.`);
}

function mousePressed() {
  for (let i = 0; i < anzahl; i++) {
    if (dist(mouseX, mouseY, xVon(i), 65) < 28) an[i] = !an[i];
  }
}
