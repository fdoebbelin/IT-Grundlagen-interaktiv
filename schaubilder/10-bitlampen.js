// Modul 10, Teil 3: acht Bitlampen mit Stellenwerten. Klick schaltet ein Bit um.

let reihe;

function setup() {
  leinwand(640, 270);
  reihe = new Bitreihe({ x: 75, y: 112, anzahl: 8, abstand: 70, groesse: 46, wert: 45 });
  leiste();
  knopf("+1", () => reihe.setze(reihe.wert + 1));
  knopf("−1", () => reihe.setze(reihe.wert - 1));
  knopf("Alle aus", () => reihe.setze(0));
  knopf("Alle an", () => reihe.setze(255));
}

function draw() {
  background(FARBE.flaeche);
  noStroke();
  fill(FARBE.hell);
  textSize(13);
  textStyle(NORMAL);
  text("höchstwertiges Bit", reihe.xVon(7), 22);
  text("niedrigstwertiges Bit", reihe.xVon(0), 22);
  reihe.zeichne();

  const binaer = Rechnen.zuBasis(reihe.wert, 2, 8);
  const summanden = Rechnen.zerlegung(reihe.wert, 2, 8).filter((t) => t.ziffer).map((t) => Rechnen.deutsch(t.stellenwert));
  fill(FARBE.text);
  textSize(22);
  textStyle(BOLD);
  text(`${Rechnen.gruppiere(binaer)}${tief(2)}`, width / 2, 196);
  textStyle(NORMAL);
  textSize(17);
  const summe = summanden.length > 1 ? `= ${summanden.join(" + ")} ` : "";
  text(`${summe}= ${Rechnen.deutsch(reihe.wert)}${tief(10)}`, width / 2, 236);
  beschreibe(`Bitmuster ${Rechnen.gruppiere(binaer)} = ${reihe.wert}`);
}

function mousePressed() {
  reihe.klick(mouseX, mouseY);
}
