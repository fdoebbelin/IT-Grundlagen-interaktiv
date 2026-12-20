// Modul 10, Teil 1: Stellenwerttafel im Zehnersystem mit Bündeln.
// ▲ und ▼ über und unter einer Ziffer zählen den Stellenwert dazu oder ab.
// Läuft eine Stelle über 9, wird gebündelt: 10 Einer werden 1 Zehner.

const SPALTEN = [
  { name: "Tausender", stelle: 3 },
  { name: "Hunderter", stelle: 2 },
  { name: "Zehner", stelle: 1 },
  { name: "Einer", stelle: 0 },
];
const SPALTE_B = 150, LINKS = 20;
const Y_HOCH = 72, Y_ZIFFER = 106, Y_RUNTER = 140, Y_BLOECKE = 168;
const MAX = 9999;

let zahl = 304;
let feld;
let geaendert = []; // pro Stelle: Zeitpunkt der letzten Änderung

function setup() {
  leinwand(640, 360);
  geaendert = [-9999, -9999, -9999, -9999];
  leiste();
  feld = eingabefeld("Zahl (0 bis 9999):", { breite: 6, beiEingabe: (t) => {
    const z = Rechnen.vonBasis(t, 10);
    if (z <= MAX) setze(z, false);
  } });
  feld.value(String(zahl));
  knopf("Zufallszahl", () => setze(Math.floor(Math.random() * (MAX + 1))));
}

function setze(neu, feldAuch = true) {
  if (Number.isNaN(neu)) return;
  neu = constrain(neu, 0, MAX);
  const alt = Rechnen.ziffern(zahl, 10, 4);
  const jetzt = Rechnen.ziffern(neu, 10, 4);
  for (let i = 0; i < 4; i++) if (alt[i] !== jetzt[i]) geaendert[i] = millis();
  zahl = neu;
  if (feldAuch) feld.value(String(zahl));
}

function spaltenX(i) {
  return LINKS + i * SPALTE_B + SPALTE_B / 2;
}

function draw() {
  background(FARBE.flaeche);
  const ziffern = Rechnen.ziffern(zahl, 10, 4);

  for (let i = 0; i < 4; i++) {
    const x = spaltenX(i);
    const { name, stelle } = SPALTEN[i];
    // Kurz aufleuchten, wenn sich die Stelle geändert hat (etwa beim Bündeln).
    const glanz = constrain(1 - (millis() - geaendert[i]) / 700, 0, 1);
    noStroke();
    fill(242, 183, 5, 90 * glanz);
    rect(x - SPALTE_B / 2 + 4, 8, SPALTE_B - 8, height - 90, 8);

    fill(FARBE.text);
    textStyle(BOLD);
    textSize(15);
    text(name, x, 22);
    textStyle(NORMAL);
    fill(FARBE.hell);
    textSize(14);
    text(`${Rechnen.deutsch(10 ** stelle)} = 10${hoch(stelle)}`, x, 42);

    pfeilknopf(x, Y_HOCH, true);
    pfeilknopf(x, Y_RUNTER, false);
    fill(FARBE.text);
    textSize(40);
    textStyle(BOLD);
    text(ziffern[i], x, Y_ZIFFER);

    zeichneBuendel(x, Y_BLOECKE, stelle, ziffern[i]);
  }

  // Trennlinien zwischen den Spalten
  stroke(FARBE.rahmen);
  for (let i = 1; i < 4; i++) line(LINKS + i * SPALTE_B, 14, LINKS + i * SPALTE_B, height - 86);

  // Zerlegung
  noStroke();
  fill(FARBE.text);
  textStyle(NORMAL);
  textSize(17);
  const teile = Rechnen.zerlegung(zahl, 10, 4);
  const zerlegt = teile.map((t) => `${t.ziffer} · ${Rechnen.deutsch(t.stellenwert)}`).join(" + ") + ` = ${Rechnen.deutsch(zahl)}`;
  text(zerlegt, width / 2, height - 52);
  beschreibe(`Zahl ${zahl}: ${zerlegt}`);
  for (let i = 0; i < 4; i++) {
    klickziel(`${SPALTEN[i].name} ▲`, spaltenX(i), Y_HOCH);
    klickziel(`${SPALTEN[i].name} ▼`, spaltenX(i), Y_RUNTER);
  }
  fill(FARBE.hell);
  textSize(15);
  text(teile.map((t) => `${t.ziffer} · 10${hoch(t.stelle)}`).join(" + "), width / 2, height - 24);
}

function pfeilknopf(x, y, nachOben) {
  const ueber = dist(mouseX, mouseY, x, y) < 16;
  stroke(FARBE.rahmen);
  fill(ueber ? 255 : FARBE.flaeche);
  circle(x, y, 26);
  noStroke();
  fill(FARBE.text);
  if (nachOben) triangle(x - 7, y + 4, x + 7, y + 4, x, y - 6);
  else triangle(x - 7, y - 4, x + 7, y - 4, x, y + 6);
}

// Zeichnet ziffer Bündel der Stelle: Würfelchen (Einer), Stangen (Zehner),
// Platten (Hunderter), Würfel (Tausender), höchstens 9 Stück.
function zeichneBuendel(x, y, stelle, anzahl) {
  push();
  stroke("#7a5c00");
  strokeWeight(1);
  fill(FARBE.an);
  for (let k = 0; k < anzahl; k++) {
    if (stelle === 0) {
      const s = 14;
      rect(x - 30 + (k % 3) * 22, y + 8 + Math.floor(k / 3) * 22, s, s, 2);
    } else if (stelle === 1) {
      const bx = x - 64 + k * 14;
      rect(bx, y, 10, 90, 2);
      for (let j = 1; j < 10; j++) line(bx, y + j * 9, bx + 10, y + j * 9);
    } else if (stelle === 2) {
      const s = 30, bx = x - 50 + (k % 3) * 34, by = y + Math.floor(k / 3) * 32;
      rect(bx, by, s, s);
      for (let j = 1; j < 10; j++) {
        line(bx + j * 3, by, bx + j * 3, by + s);
        line(bx, by + j * 3, bx + s, by + j * 3);
      }
    } else {
      const s = 24, bx = x - 50 + (k % 3) * 36, by = y + 6 + Math.floor(k / 3) * 32;
      fill("#d9a300");
      quad(bx, by, bx + 6, by - 6, bx + s + 6, by - 6, bx + s, by);
      quad(bx + s, by, bx + s + 6, by - 6, bx + s + 6, by + s - 6, bx + s, by + s);
      fill(FARBE.an);
      rect(bx, by, s, s);
    }
  }
  pop();
}

function mousePressed() {
  for (let i = 0; i < 4; i++) {
    const x = spaltenX(i);
    const schritt = 10 ** SPALTEN[i].stelle;
    // Was nicht mehr in die Tafel passt, wird nicht gezählt.
    if (dist(mouseX, mouseY, x, Y_HOCH) < 16 && zahl + schritt <= MAX) setze(zahl + schritt);
    if (dist(mouseX, mouseY, x, Y_RUNTER) < 16 && zahl - schritt >= 0) setze(zahl - schritt);
  }
}
