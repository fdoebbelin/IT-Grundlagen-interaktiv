// Modul 43, Teil 1: eine IPv4-Adresse ist ein Muster aus 4 × 8 Bit.
// Zwei Reihen mit je zwei Oktetten, jede Lampe lässt sich umschalten.

const D = 26, SCHRITT = 35;
let feld;

const oktettX = (i) => (i % 2 ? 342 : 24);
const oktettY = (i) => (i < 2 ? 16 : 158);
const lampeX = (i, k) => oktettX(i) + 20 + k * SCHRITT;
const lampeY = (i) => oktettY(i) + 66;

function setup() {
  leinwand(640, 350);
  leiste();
  feld = adressfeld("Adresse:", "192.168.10.77");
  knopf("Zufallsadresse", () => feld.setze(Math.floor(Math.random() * 2 ** 32)));
}

function draw() {
  background(FARBE.flaeche);
  Rechnen.oktette(feld.adresse).forEach((oktett, i) => {
    const x = oktettX(i), y = oktettY(i);
    kasten(x - 8, y, 294, 122);
    noStroke();
    fill(FARBE.hell);
    textSize(14);
    textAlign(LEFT, CENTER);
    text(`${i + 1}. Oktett`, x + 4, y + 22);
    fill(FARBE.text);
    textSize(24);
    textStyle(BOLD);
    textAlign(CENTER, CENTER);
    text(oktett, x + 139, y + 24);
    textStyle(NORMAL);
    for (let k = 0; k < 8; k++) {
      const wert = 2 ** (7 - k), an = Math.floor(oktett / wert) % 2;
      zeichneBit(lampeX(i, k), lampeY(i), D, an);
      noStroke();
      fill(an ? FARBE.text : FARBE.hell);
      textStyle(an ? BOLD : NORMAL);
      textSize(13);
      text(wert, lampeX(i, k), y + 98);
      textStyle(NORMAL);
      klickziel(`Oktett ${i + 1} Bit ${wert}`, lampeX(i, k), lampeY(i));
    }
  });
  zeichneHinweis(feld.hinweis, `${Rechnen.adresseText(feld.adresse)}\n${Rechnen.adresseMuster(feld.adresse)}`, 296);
  beschreibe(`${Rechnen.adresseText(feld.adresse)} = ${Rechnen.adresseMuster(feld.adresse)}.` + (feld.hinweis ? ` Hinweis: ${feld.hinweis}` : ""));
}

function mousePressed() {
  for (let i = 0; i < 4; i++) {
    for (let k = 0; k < 8; k++) {
      if (dist(mouseX, mouseY, lampeX(i, k), lampeY(i)) <= D * 0.6) return feld.kippe(i * 8 + k);
    }
  }
}
