// Modul 24, Teil 3: Der Befehlszyklus. Jeder Schritt ist eine Phase.

const PROGRAMM = Rechnen.KLAUS.addieren;
const ZUSTAENDE = Rechnen.klausLauf(PROGRAMM).zustaende;
let ablauf;

function setup() {
  leinwand(640, 390);
  ablauf = new Ablauf(ZUSTAENDE.length - 1);
}

function erklaerung(z) {
  if (z.phase === "start") return "Der Befehlszähler steht auf 0, dort beginnt das Programm. Drücke ▶ für die erste Phase.";
  return `${Rechnen.PHASEN[z.phase]}: ${Rechnen.klausText(z, PROGRAMM.namen)}`;
}

function draw() {
  background(FARBE.flaeche);
  const z = ZUSTAENDE[ablauf.schritt];
  zeichneKlaus(z, PROGRAMM);
  noStroke();
  fill(FARBE.text);
  textSize(15);
  textAlign(LEFT, TOP);
  text(erklaerung(z), 16, 324, 608, 60);
  textAlign(CENTER, CENTER);
  beschreibe(`Programm ${PROGRAMM.titel}, Schritt ${ablauf.schritt} von ${ablauf.anzahl}. ${erklaerung(z)}`);
}
