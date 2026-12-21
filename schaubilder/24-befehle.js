// Modul 24, Teil 2: Ein Befehl ist ein Byte aus Befehlscode und Adresse.
// Dasselbe Bitmuster lässt sich auch als Zahl lesen.

let bits, befehlWahl, adressRegler;
let laeuftAbgleich = false;

function setup() {
  leinwand(640, 330);
  bits = new Bitreihe({ x: 70, y: 82, abstand: 71, wert: 24, potenzen: false, stellenwerte: false, beiAenderung: gleicheAb });
  leiste();
  befehlWahl = auswahl("Befehl:", [...Rechnen.BEFEHLE, ["-", "(nicht belegt)"]], (op) => {
    if (laeuftAbgleich) return;
    if (op === "-") bits.setze(128 + (bits.wert % 16));
    else bits.setze(Rechnen.BEFEHLE.indexOf(op) * 16 + (bits.wert % 16));
  });
  adressRegler = regler("Adresse:", 0, 15, 8, 1, (n) => {
    if (!laeuftAbgleich) bits.setze(bits.wert - (bits.wert % 16) + n);
  });
  gleicheAb();
}

/** Auswahl und Regler auf den Stand der Lampen bringen. */
function gleicheAb() {
  if (!adressRegler) return;
  laeuftAbgleich = true;
  befehlWahl.setze(Rechnen.dekodiere(bits.wert).op ?? "-");
  adressRegler.setze(bits.wert % 16);
  laeuftAbgleich = false;
}

/** Klammer unter vier Lampen mit Beschriftung. */
function klammer(x1, x2, farbe, titel, wert) {
  push();
  stroke(farbe);
  strokeWeight(3);
  noFill();
  line(x1, 122, x2, 122);
  line(x1, 122, x1, 114);
  line(x2, 122, x2, 114);
  noStroke();
  fill(FARBE.hell);
  textSize(13);
  text(titel, (x1 + x2) / 2, 138);
  fill(FARBE.text);
  textStyle(BOLD);
  textSize(17);
  text(wert, (x1 + x2) / 2, 162);
  pop();
}

function mitte(x, titel, wert, farbe) {
  kasten(x, 206, 292, 96, titel, farbe);
  noStroke();
  fill(FARBE.text);
  textStyle(BOLD);
  textSize(20);
  text(wert, x + 146, 262);
  textStyle(NORMAL);
}

function draw() {
  background(FARBE.flaeche);
  const byte = bits.wert;
  const befehl = Rechnen.dekodiere(byte);
  const [code, teil] = Rechnen.musterText(byte).split(" ");
  const alsBefehl = befehl.op ? Rechnen.befehlText(befehl) : "keiner";
  noStroke();
  fill(FARBE.text);
  textSize(15);
  text("Inhalt einer Speicherzelle: 8 Bit", width / 2, 24);
  bits.zeichne();
  klammer(bits.xVon(7) - 26, bits.xVon(4) + 26, FARBE.steuerung, "Befehlscode", `${code} = ${befehl.op ?? "nicht belegt"}`);
  klammer(bits.xVon(3) - 26, bits.xVon(0) + 26, FARBE.adresse, "Adresse", `${teil} = ${byte % 16}`);
  mitte(20, "Als Befehl gelesen", alsBefehl, FARBE.steuerung);
  mitte(328, "Als Zahl gelesen", String(byte), FARBE.daten);
  beschreibe(
    `Muster ${code} ${teil}. Befehlscode ${code}: ${befehl.op ?? "nicht belegt"}. Adresse ${teil}: ${byte % 16}. ` +
      `Als Befehl: ${alsBefehl}. Als Zahl: ${byte}.`,
  );
}

function mousePressed() {
  bits.klick(mouseX, mouseY);
}
