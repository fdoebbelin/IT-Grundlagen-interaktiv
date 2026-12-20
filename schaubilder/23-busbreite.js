// Modul 23, Teil 3: Die Breite des Adressbusses bestimmt, wie viele Speicherzellen
// der Prozessor ansprechen kann. Die Breite des Datenbusses bestimmt, wie viele
// Bytes ein Zugriff trägt.

const CPU = { x: 24, y: 24, b: 120, h: 176 };
const SP = { x: 456, y: 24, b: 160, h: 176 };
const VON = CPU.x + CPU.b, BIS = SP.x;
const ZAHL_BYTES = 8; // eine 64-Bit-Zahl

let adressbits = 4, datenbits = 8;

function setup() {
  leinwand(640, 320);
  leiste();
  regler("Adressbus:", 1, 32, adressbits, 1, (w) => { adressbits = w; }, (w) => `${w} Bit`);
  auswahl("Datenbus:", [["8", "8 Bit"], ["16", "16 Bit"], ["32", "32 Bit"], ["64", "64 Bit"]], (w) => { datenbits = Number(w); });
}

/** Ein Bündel aus n Leitungen zwischen Prozessor und Speicher. */
function buendel(n, yOben, hoehe, farbe, titel) {
  const abstand = n > 1 ? Math.min(8, hoehe / (n - 1)) : 0;
  const start = yOben + (hoehe - abstand * (n - 1)) / 2;
  push();
  stroke(farbe);
  strokeWeight(n > 24 ? 1 : 2);
  for (let i = 0; i < n; i++) line(VON, start + i * abstand, BIS, start + i * abstand);
  noStroke();
  fill(farbe);
  textSize(13);
  textStyle(BOLD);
  textAlign(CENTER, BOTTOM);
  text(titel, (VON + BIS) / 2, start - 4);
  pop();
}

function draw() {
  background(FARBE.flaeche);
  const anzahl = Rechnen.adressen(adressbits);
  const groesse = Rechnen.groesseText(anzahl);
  const jeZugriff = datenbits / 8;
  const n = Rechnen.zugriffe(ZAHL_BYTES, datenbits);
  const zugriffWort = n === 1 ? "Zugriff" : "Zugriffe";

  kasten(CPU.x, CPU.y, CPU.b, CPU.h, "Prozessor", FARBE.rahmen);
  buendel(adressbits, 50, 52, FARBE.adresse, `Adressbus: ${adressbits} ${adressbits === 1 ? "Leitung" : "Leitungen"}`);
  buendel(datenbits, 140, 44, FARBE.daten, `Datenbus: ${datenbits} Leitungen`);

  // Speicher: bis 64 Zellen einzeln gezeichnet, sonst nur die Zahl
  kasten(SP.x, SP.y, SP.b, SP.h, "Speicher", FARBE.rahmen);
  if (anzahl <= 64) {
    const spalten = 8, zelle = 17;
    const zeilen = Math.ceil(anzahl / spalten);
    const x0 = SP.x + (SP.b - spalten * zelle) / 2, y0 = SP.y + 34;
    push();
    stroke(FARBE.adresse);
    fill(255);
    for (let i = 0; i < anzahl; i++) rect(x0 + (i % spalten) * zelle, y0 + Math.floor(i / spalten) * zelle, zelle - 3, zelle - 3, 2);
    noStroke();
    fill(FARBE.hell);
    textSize(12);
    text(`${anzahl} ${anzahl === 1 ? "Zelle" : "Zellen"}`, SP.x + SP.b / 2, y0 + zeilen * zelle + 12);
    pop();
  } else {
    noStroke();
    fill(FARBE.text);
    textSize(17);
    textStyle(BOLD);
    text(Rechnen.deutsch(anzahl), SP.x + SP.b / 2, SP.y + 86);
    textStyle(NORMAL);
    fill(FARBE.hell);
    textSize(13);
    text("Zellen, zu viele", SP.x + SP.b / 2, SP.y + 112);
    text("zum Zeichnen", SP.x + SP.b / 2, SP.y + 130);
  }

  noStroke();
  textAlign(LEFT, TOP);
  textSize(15);
  fill(FARBE.adresse);
  textStyle(BOLD);
  text(`Adressbus mit ${adressbits} Bit: 2${hoch(adressbits)} = ${Rechnen.deutsch(anzahl)} Adressen`, 16, 216);
  fill(FARBE.text);
  textStyle(NORMAL);
  text(`Je Adresse 1 Byte: Der Speicher kann bis ${groesse} groß sein.`, 16, 238);
  fill(FARBE.daten);
  textStyle(BOLD);
  text(`Datenbus mit ${datenbits} Bit: ${jeZugriff} Byte je Zugriff`, 16, 270);
  fill(FARBE.text);
  textStyle(NORMAL);
  text(`Eine 64-Bit-Zahl (8 Byte) braucht ${n} ${zugriffWort}.`, 16, 292);
  textAlign(CENTER, CENTER);

  beschreibe(
    `Adressbus ${adressbits} Bit: ${Rechnen.deutsch(anzahl)} Adressen, Speicher bis ${groesse}. ` +
    `Datenbus ${datenbits} Bit: ${jeZugriff} Byte je Zugriff, eine 64-Bit-Zahl braucht ${n} ${zugriffWort}.`,
  );
}
