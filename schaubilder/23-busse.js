// Modul 23, Teil 2: Adress-, Daten- und Steuerbus. Der Prozessor liest eine
// Speicherzelle oder schreibt hinein, Schritt für Schritt.

const INHALT = [12, 7, 0, 99, 3, 42, 18, 64];
const NEUER_WERT = 77;
const ADRESSBITS = 3;
const CPU = { x: 24, y: 40, b: 150, h: 150 };
const SP = { x: 444, y: 22, b: 172, zeile: 19 };
const BUS = { von: CPU.x + CPU.b, bis: SP.x, adresse: 70, daten: 115, steuer: 160 };

let vorgang = "lesen";
let adresse = 5;
let ablauf, reglerAdresse;

const binaer = (n) => Rechnen.zuBasis(n, 2, ADRESSBITS);
const muster8 = (n) => Rechnen.gruppiere(Rechnen.zuBasis(n, 2, 8));

function setup() {
  leinwand(640, 280);
  ablauf = new Ablauf(4);
  leiste();
  auswahl("Vorgang:", [["lesen", "lesen"], ["schreiben", "schreiben"]], (w) => { vorgang = w; ablauf.neu(4); });
  reglerAdresse = regler("Adresse:", 0, 7, adresse, 1, (w) => { adresse = w; ablauf.neu(4); });
}

function erklaerung(s) {
  const w = INHALT[adresse];
  const adr = `${adresse} = ${binaer(adresse)}₂`;
  if (vorgang === "lesen") {
    return [
      `Der Prozessor will den Inhalt der Speicherzelle ${adresse} lesen. Drücke ▶.`,
      `Der Prozessor legt die Adresse ${adr} auf den Adressbus. Der Adressbus führt nur vom Prozessor weg.`,
      "Über den Steuerbus meldet der Prozessor „Lesen“.",
      `Der Speicher legt den Inhalt der Zelle ${adresse}, den Wert ${w}, auf den Datenbus.`,
      `Der Prozessor übernimmt den Wert ${w}. Fertig.`,
    ][s];
  }
  return [
    `Der Prozessor will den Wert ${NEUER_WERT} in die Speicherzelle ${adresse} schreiben. Drücke ▶.`,
    `Der Prozessor legt die Adresse ${adr} auf den Adressbus. Der Adressbus führt nur vom Prozessor weg.`,
    `Der Prozessor legt den Wert ${NEUER_WERT} auf den Datenbus. Diesmal fließen die Daten zum Speicher: Der Datenbus führt in beide Richtungen.`,
    "Über den Steuerbus meldet der Prozessor „Schreiben“.",
    `Der Speicher legt den Wert ${NEUER_WERT} in Zelle ${adresse} ab. Der alte Wert ${w} ist überschrieben. Fertig.`,
  ][s];
}

/** Welche Busse ab welchem Schritt belegt sind. */
function belegt(s) {
  const datenAb = vorgang === "lesen" ? 3 : 2;
  const steuerAb = vorgang === "lesen" ? 2 : 3;
  return { adresse: s >= 1, daten: s >= datenAb, steuer: s >= steuerAb };
}

function busLeitung(y, name, farbe, aktiv, inhalt, nachRechts, beide = false) {
  push();
  stroke(aktiv ? farbe : FARBE.aus);
  strokeWeight(aktiv ? 6 : 4);
  line(BUS.von, y, BUS.bis, y);
  noStroke();
  fill(aktiv ? farbe : FARBE.hell);
  textSize(13);
  textStyle(BOLD);
  textAlign(LEFT, BOTTOM);
  text(name + (beide ? " ⇄" : " →"), BUS.von + 10, y - 6);
  if (aktiv) {
    const x = nachRechts ? BUS.bis - 4 : BUS.von + 4;
    pfeil(nachRechts ? BUS.bis - 40 : BUS.von + 40, y, x, y, farbe, 3);
    fill(FARBE.text);
    textStyle(NORMAL);
    textAlign(RIGHT, TOP);
    text(inhalt, BUS.bis - 10, y + 6);
  }
  pop();
}

function draw() {
  background(FARBE.flaeche);
  const s = ablauf.schritt;
  const b = belegt(s);
  const fertig = s === 4;
  const w = INHALT[adresse];

  // Prozessor
  kasten(CPU.x, CPU.y, CPU.b, CPU.h, "Prozessor", FARBE.rahmen);
  noStroke();
  fill(FARBE.hell);
  textSize(13);
  text("Wert im Prozessor", CPU.x + CPU.b / 2, CPU.y + 62);
  fill(FARBE.text);
  textSize(22);
  textStyle(BOLD);
  const imProzessor = vorgang === "schreiben" ? String(NEUER_WERT) : fertig ? String(w) : "–";
  text(imProzessor, CPU.x + CPU.b / 2, CPU.y + 92);
  textStyle(NORMAL);

  // Busse
  const lampen = b.adresse ? `Adresse ${binaer(adresse)}₂ = ${adresse}` : "";
  busLeitung(BUS.adresse, "Adressbus", FARBE.adresse, b.adresse, lampen, true);
  const datenInhalt = vorgang === "lesen" ? `Wert ${w} = ${muster8(w)}₂` : `Wert ${NEUER_WERT} = ${muster8(NEUER_WERT)}₂`;
  busLeitung(BUS.daten, "Datenbus", FARBE.daten, b.daten, datenInhalt, vorgang === "schreiben", true);
  busLeitung(BUS.steuer, "Steuerbus", FARBE.steuerung, b.steuer, vorgang === "lesen" ? "Lesen" : "Schreiben", true, true);

  // Speicher
  kasten(SP.x, SP.y, SP.b, 36 + INHALT.length * SP.zeile, "Speicher", FARBE.rahmen);
  for (let i = 0; i < INHALT.length; i++) {
    const y = SP.y + 34 + i * SP.zeile;
    const gemeint = i === adresse && b.adresse;
    push();
    stroke(gemeint ? FARBE.adresse : FARBE.rahmen);
    strokeWeight(gemeint ? 2.5 : 1);
    fill(gemeint ? "#e3f3ea" : 255);
    rect(SP.x + 10, y, SP.b - 20, SP.zeile - 3, 3);
    noStroke();
    fill(FARBE.hell);
    textSize(12);
    textAlign(LEFT, CENTER);
    text(`${i} (${binaer(i)})`, SP.x + 16, y + SP.zeile / 2 - 1);
    fill(FARBE.text);
    textAlign(RIGHT, CENTER);
    textStyle(gemeint ? BOLD : NORMAL);
    const neu = vorgang === "schreiben" && fertig && i === adresse;
    text(neu ? String(NEUER_WERT) : String(INHALT[i]), SP.x + SP.b - 18, y + SP.zeile / 2 - 1);
    pop();
    klickziel(`Zelle ${i}`, SP.x + SP.b / 2, y + SP.zeile / 2);
  }

  noStroke();
  fill(FARBE.text);
  textSize(15);
  textAlign(LEFT, TOP);
  text(erklaerung(s), 16, 222, width - 32, 72);
  textAlign(CENTER, CENTER);

  beschreibe(`${vorgang === "lesen" ? "Lesen" : "Schreiben"}, Adresse ${adresse}, Schritt ${s} von 4. ${erklaerung(s)}`);
}

function mousePressed() {
  for (let i = 0; i < INHALT.length; i++) {
    const y = SP.y + 34 + i * SP.zeile;
    if (mouseX >= SP.x + 10 && mouseX <= SP.x + SP.b - 10 && mouseY >= y && mouseY <= y + SP.zeile - 3) {
      reglerAdresse.setze(i);
      return;
    }
  }
}
