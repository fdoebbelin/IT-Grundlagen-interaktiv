// Modul 43, Teil 3: Adresse UND Maske, Bit für Bit an einem Oktett.
// Wo die Maske 1 hat, bleibt das Adressbit. Wo sie 0 hat, wird es 0.

const X = 130, ABSTAND = 62, D = 38;
const Y_A = 52, Y_M = 126, Y_E = 196;
let adressbits, maske, ablauf;

const maskenbit = (k) => Math.floor(maske.wert() / 2 ** (7 - k)) % 2;
const adressbit = (k) => adressbits.bit(7 - k);

function setup() {
  leinwand(640, 300);
  adressbits = new Bitreihe({ x: X, y: Y_A, abstand: ABSTAND, groesse: D, wert: 77, potenzen: false, schrift: 13, beiAenderung: () => ablauf.neu(8) });
  ablauf = new Ablauf(8);
  leiste();
  maske = auswahl("Maskenoktett:", [0, 128, 192, 224, 240, 248, 252, 254, 255].map(String), () => ablauf.neu(8));
  maske.setze(192);
}

function draw() {
  background(FARBE.flaeche);
  const s = ablauf.schritt, a = adressbits.wert, m = Number(maske.wert());
  const ergebnis = (a & m) >>> 0;
  if (s > 0) {
    noStroke();
    fill(255);
    rect(X + (s - 1) * ABSTAND - 28, 22, 56, 200, 8);
  }
  adressbits.zeichne();
  titel("Adresse", a, Y_A);
  titel("UND Maske", m, Y_M);
  titel("Ergebnis", s === 8 ? ergebnis : "", Y_E);
  stroke(FARBE.text);
  strokeWeight(2);
  line(X - 28, 160, X + 7 * ABSTAND + 28, 160);
  let muster = "";
  for (let k = 0; k < 8; k++) {
    const x = X + k * ABSTAND, r = adressbit(k) * maskenbit(k);
    zeichneBit(x, Y_M, D, maskenbit(k));
    if (k < s) zeichneBit(x, Y_E, D, r);
    else {
      noStroke();
      fill(FARBE.hell);
      textSize(18);
      text("–", x, Y_E);
    }
    muster += k < s ? r : "–";
  }

  let erklaerung = "Ein Schritt nach dem anderen, von links nach rechts. Ein Klick auf eine Lampe der Adresse ändert das Bit.";
  if (s > 0) {
    const x = adressbit(s - 1), y = maskenbit(s - 1);
    erklaerung = `Stelle ${2 ** (8 - s)}: ${x} UND ${y} = ${x * y}. ` +
      (y ? "Die Maske hat eine 1: Das Adressbit bleibt, wie es ist." : "Die Maske hat eine 0: Im Ergebnis steht immer 0.");
  }
  if (s === 8) erklaerung += `\n${a} UND ${m} = ${ergebnis}`;
  zeichneHinweis("", erklaerung, 236, 60);
  beschreibe(`${a} UND ${m}: Schritt ${s} von 8. Ergebnis ${muster}.` + (s === 8 ? ` ${a} UND ${m} = ${ergebnis}.` : ""));
}

function titel(name, wert, y) {
  noStroke();
  fill(FARBE.text);
  textAlign(LEFT, CENTER);
  textSize(14);
  text(name, 12, y - 9);
  textStyle(BOLD);
  textSize(17);
  text(wert, 12, y + 11);
  textStyle(NORMAL);
  textAlign(CENTER, CENTER);
}

function mousePressed() {
  adressbits.klick(mouseX, mouseY);
}
