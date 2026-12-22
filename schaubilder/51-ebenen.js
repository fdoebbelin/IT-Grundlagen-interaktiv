// Modul 51, Teil 1: Dieselbe Rechnung als Quelltext, in Assemblersprache und als Maschinencode.

const QUELLTEXTE = {
  addieren: "c = a + b",
  subtrahieren: "c = a − b",
  dreisumme: "d = a + b + c",
};
const SPALTE = [{ x: 8, b: 196 }, { x: 226, b: 190 }, { x: 438, b: 194 }];
const OBEN = 46, ZEILE = 34;

let wahl = "addieren", markiert = 0, programm;

function neu() {
  programm = Rechnen.kompiliere([QUELLTEXTE[wahl]], 8);
  markiert = 0;
}

function setup() {
  leinwand(640, 350);
  neu();
  leiste();
  auswahl("Quelltext:", Object.entries(QUELLTEXTE), (w) => { wahl = w; neu(); });
}

/** Teile des Quelltexts mit ihrem Text, in der Reihenfolge der Zeile: „c =“, „a“, „+ b“. */
function teile() {
  const z = Rechnen.zerlegeZeile(QUELLTEXTE[wahl]);
  return [`${z.ziel} =`, ...z.werte.map((w) => w.text)];
}

function zeichneQuelle(herkunft) {
  kasten(SPALTE[0].x, 8, SPALTE[0].b, 240, "Quelltext (Hochsprache)");
  push();
  textSize(18);
  textStyle(BOLD);
  textAlign(LEFT, CENTER);
  // p5 misst reine Leerzeichen als 0, deshalb ein fester Abstand zwischen den Teilen.
  const fest = (s) => s.replace(/ /g, "\u00a0");
  const luecke = 10;
  let x = SPALTE[0].x + 16;
  for (const teil of teile()) {
    const aktiv = herkunft && herkunft.text === teil;
    textStyle(BOLD);
    const breite = textWidth(fest(teil));
    if (aktiv) {
      noFill();
      stroke(FARBE.ergebnis);
      strokeWeight(2.5);
      rect(x - 4, OBEN + 22, breite + 8, 30, 4);
    }
    noStroke();
    fill(aktiv ? FARBE.ergebnis : FARBE.text);
    text(fest(teil), x, OBEN + 38);
    x += breite + luecke;
  }
  textStyle(NORMAL);
  textSize(12);
  const ende = herkunft && herkunft.zeile === 0;
  fill(ende ? FARBE.ergebnis : FARBE.hell);
  textStyle(ende ? BOLD : NORMAL);
  text("(Programmende)", SPALTE[0].x + 16, OBEN + 74);
  textStyle(NORMAL);
  fill(FARBE.hell);
  const adressen = Object.entries(programm.adressen).map(([n, a]) => `${n} in Zelle ${a}`);
  text("Der Compiler legt die Variablen", SPALTE[0].x + 16, OBEN + 104);
  text("in den Speicher:", SPALTE[0].x + 16, OBEN + 120);
  adressen.forEach((t, i) => text(t, SPALTE[0].x + 16, OBEN + 140 + i * 16));
  pop();
}

function draw() {
  background(FARBE.flaeche);
  const befehle = programm.befehle;
  const herkunft = markiert ? programm.herkunft[markiert - 1] : null;
  zeichneQuelle(herkunft);
  const hoehe = 40 + befehle.length * ZEILE;
  kasten(SPALTE[1].x, 8, SPALTE[1].b, hoehe, "Assemblersprache");
  kasten(SPALTE[2].x, 8, SPALTE[2].b, hoehe, "Maschinencode");
  pfeil(SPALTE[0].x + SPALTE[0].b + 2, OBEN + 38, SPALTE[1].x - 2, OBEN + 38, FARBE.steuerung);
  pfeil(SPALTE[1].x + SPALTE[1].b + 2, OBEN + 38, SPALTE[2].x - 2, OBEN + 38, FARBE.steuerung);

  befehle.forEach((b, i) => {
    const oben = OBEN + i * ZEILE, aktiv = markiert === i + 1;
    const [code, adresse] = Rechnen.musterText(Rechnen.kodiere(b)).split(" ");
    for (const s of [1, 2]) {
      stroke(aktiv ? FARBE.ergebnis : FARBE.rahmen);
      strokeWeight(aktiv ? 2.5 : 1);
      fill(255);
      rect(SPALTE[s].x + 8, oben, SPALTE[s].b - 16, ZEILE - 6, 3);
    }
    noStroke();
    textAlign(LEFT, CENTER);
    textSize(12);
    fill(FARBE.hell);
    textStyle(NORMAL);
    text(String(i), SPALTE[1].x + 14, oben + ZEILE / 2 - 3);
    textSize(15);
    textStyle(aktiv ? BOLD : NORMAL);
    fill(aktiv ? FARBE.ergebnis : FARBE.text);
    text(Rechnen.befehlText(b), SPALTE[1].x + 34, oben + ZEILE / 2 - 3);
    textFont("monospace");
    fill(FARBE.steuerung);
    text(code, SPALTE[2].x + 30, oben + ZEILE / 2 - 3);
    fill(FARBE.adresse);
    text(adresse, SPALTE[2].x + 100, oben + ZEILE / 2 - 3);
    textFont("sans-serif");
    klickziel(`Befehl ${i + 1}`, SPALTE[1].x + SPALTE[1].b / 2, oben + ZEILE / 2 - 3);
  });
  noStroke();
  fill(FARBE.hell);
  textSize(12);
  textStyle(NORMAL);
  textAlign(LEFT, TOP);
  text("orange: Befehlscode, grün: Adresse", SPALTE[2].x + 10, 14 + hoehe);

  let erklaerung = "Klicke einen Befehl an, um zu sehen, aus welchem Teil des Quelltexts er stammt.";
  let markierung = "Nichts markiert.";
  if (herkunft) {
    const b = befehle[markiert - 1];
    const muster = Rechnen.musterText(Rechnen.kodiere(b));
    markierung = `Markiert: Befehl ${markiert}, ${Rechnen.befehlText(b)} = ${muster}, stammt aus „${herkunft.text}“.`;
    erklaerung = `Befehl ${markiert}: ${Rechnen.befehlText(b)} = ${muster}. Er stammt aus „${herkunft.text}“.`;
  }
  fill(FARBE.text);
  textSize(15);
  text(erklaerung, 16, 284, 608, 60);
  textAlign(CENTER, CENTER);

  const liste = befehle.map((b) => `${Rechnen.befehlText(b)} = ${Rechnen.musterText(Rechnen.kodiere(b))}`).join("; ");
  beschreibe(`Quelltext ${QUELLTEXTE[wahl]}: ${befehle.length} Befehle. ${liste}. ${markierung}`);
}

function mousePressed() {
  const box = (s, i) => {
    const oben = OBEN + i * ZEILE;
    return mouseX >= SPALTE[s].x + 8 && mouseX <= SPALTE[s].x + SPALTE[s].b - 8 && mouseY >= oben && mouseY <= oben + ZEILE - 6;
  };
  programm.befehle.forEach((_, i) => {
    if (box(1, i) || box(2, i)) markiert = markiert === i + 1 ? 0 : i + 1;
  });
}
