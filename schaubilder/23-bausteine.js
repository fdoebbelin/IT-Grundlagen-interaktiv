// Modul 23, Teil 1: die Bausteine eines Rechners nach von Neumann.
// Eine Karte nennt ein Gerät oder eine Aufgabe. Man klickt den Baustein an,
// zu dem sie gehört, und bekommt eine Rückmeldung.

const BAUSTEINE = {
  steuerwerk: {
    name: "Steuerwerk",
    info: "Das Steuerwerk holt die Befehle des Programms nacheinander aus dem Speicher, entschlüsselt sie und steuert mit Steuersignalen die anderen Werke.",
  },
  rechenwerk: {
    name: "Rechenwerk",
    info: "Das Rechenwerk (ALU) rechnet und vergleicht: addieren, subtrahieren, UND, ODER, größer oder kleiner.",
  },
  speicher: {
    name: "Speicherwerk",
    info: "Das Speicherwerk ist der Arbeitsspeicher. Er hält das Programm und seine Daten. Jede Speicherzelle hat eine Adresse.",
  },
  ea: {
    name: "Ein-/Ausgabewerk",
    info: "Das Ein-/Ausgabewerk verbindet den Rechner mit der Außenwelt: Tastatur, Bildschirm, Drucker, Netzwerk und Massenspeicher wie die SSD.",
  },
  bus: {
    name: "Bussystem",
    info: "Das Bussystem besteht aus gemeinsamen Leitungen, über die alle Werke Adressen, Daten und Steuersignale austauschen.",
  },
};

const SSD_TIPP = "Die SSD speichert zwar, aber zum Speicherwerk gehört nur der Arbeitsspeicher, den der Prozessor direkt über Adressen anspricht. Die SSD ist ein Gerät an einer Schnittstelle.";

const KARTEN = [
  { text: "Tastatur", ziel: "ea" },
  { text: "addiert zwei Zahlen", ziel: "rechenwerk" },
  { text: "Arbeitsspeicher (RAM)", ziel: "speicher" },
  { text: "holt den nächsten Befehl aus dem Speicher", ziel: "steuerwerk" },
  { text: "SSD", ziel: "ea", tipp: SSD_TIPP },
  { text: "vergleicht, ob eine Zahl größer als 0 ist", ziel: "rechenwerk" },
  { text: "Leitungen für Adressen, Daten und Steuersignale", ziel: "bus" },
  { text: "Bildschirm", ziel: "ea" },
  { text: "entschlüsselt einen Befehl und gibt Steuersignale", ziel: "steuerwerk" },
  { text: "hält das Programm, das gerade läuft", ziel: "speicher" },
];

const KASTEN_Y = 70, KASTEN_H = 70, KASTEN_B = 132;
const KAESTEN = [
  { id: "steuerwerk", x: 24 },
  { id: "rechenwerk", x: 172 },
  { id: "speicher", x: 336 },
  { id: "ea", x: 484 },
];
const BUS_Y = 182, BUS_H = 22;

let karte = 0;
let gewaehlt = null; // zuletzt angeklickter Baustein

function setup() {
  leinwand(640, 360);
  leiste();
  knopf("Nächste Karte", () => { karte = (karte + 1) % KARTEN.length; gewaehlt = null; });
  knopf("Von vorn", () => { karte = 0; gewaehlt = null; });
}

function rueckmeldung() {
  const k = KARTEN[karte];
  if (!gewaehlt) return "Klicke den Baustein an, zu dem sie gehört.";
  const b = BAUSTEINE[gewaehlt];
  if (gewaehlt === k.ziel) return `Richtig: „${k.text}“ gehört zum ${b.name}. ${k.tipp || b.info}`;
  return `Nicht ganz: „${k.text}“ gehört nicht zum ${b.name}. ${k.tipp || b.info} Versuch es noch einmal.`;
}

function farbeVon(id) {
  if (gewaehlt !== id) return FARBE.rahmen;
  return gewaehlt === KARTEN[karte].ziel ? FARBE.richtig : FARBE.falsch;
}

function draw() {
  background(FARBE.flaeche);

  // Rahmen um den Prozessor
  push();
  noFill();
  stroke(FARBE.hell);
  strokeWeight(1.5);
  drawingContext.setLineDash([6, 5]);
  rect(12, KASTEN_Y - 34, 304, KASTEN_H + 46, 10);
  drawingContext.setLineDash([]);
  noStroke();
  fill(FARBE.hell);
  textSize(13);
  textAlign(LEFT, TOP);
  text("Prozessor (CPU)", 22, KASTEN_Y - 28);
  pop();

  // Leitungen zum Bus
  for (const k of KAESTEN) {
    stroke(FARBE.hell);
    strokeWeight(3);
    line(k.x + KASTEN_B / 2, KASTEN_Y + KASTEN_H, k.x + KASTEN_B / 2, BUS_Y);
  }

  for (const k of KAESTEN) {
    kasten(k.x, KASTEN_Y, KASTEN_B, KASTEN_H, BAUSTEINE[k.id].name, farbeVon(k.id));
    if (gewaehlt === k.id) {
      noStroke();
      fill(farbeVon(k.id));
      textSize(20);
      text(gewaehlt === KARTEN[karte].ziel ? "✓" : "✗", k.x + KASTEN_B / 2, KASTEN_Y + 48);
    }
    klickziel(BAUSTEINE[k.id].name, k.x + KASTEN_B / 2, KASTEN_Y + KASTEN_H / 2);
  }

  // Bussystem
  push();
  stroke(farbeVon("bus") === FARBE.rahmen ? FARBE.hell : farbeVon("bus"));
  strokeWeight(gewaehlt === "bus" ? 3 : 1.5);
  fill(255);
  rect(12, BUS_Y, width - 24, BUS_H, 6);
  noStroke();
  fill(FARBE.text);
  textSize(13);
  textStyle(BOLD);
  text("Bussystem" + (gewaehlt === "bus" ? (gewaehlt === KARTEN[karte].ziel ? "  ✓" : "  ✗") : ""), width / 2, BUS_Y + BUS_H / 2 + 1);
  pop();
  klickziel("Bussystem", width / 2, BUS_Y + BUS_H / 2);

  // Karte
  const k = KARTEN[karte];
  push();
  stroke(FARBE.daten);
  strokeWeight(2);
  fill(255);
  rect(12, 222, width - 24, 40, 8);
  noStroke();
  fill(FARBE.hell);
  textSize(13);
  textAlign(LEFT, CENTER);
  text(`Karte ${karte + 1} von ${KARTEN.length}`, 24, 242);
  fill(FARBE.text);
  textSize(16);
  textStyle(BOLD);
  textAlign(CENTER, CENTER);
  text(k.text, width / 2 + 40, 242);
  pop();

  noStroke();
  fill(gewaehlt ? farbeVon(gewaehlt) : FARBE.text);
  textSize(14);
  textAlign(LEFT, TOP);
  text(rueckmeldung(), 16, 274, width - 32, 84);
  textAlign(CENTER, CENTER);

  beschreibe(`Karte ${karte + 1} von ${KARTEN.length}: ${k.text}. ${rueckmeldung()}`);
}

function mousePressed() {
  for (const k of KAESTEN) {
    if (mouseX >= k.x && mouseX <= k.x + KASTEN_B && mouseY >= KASTEN_Y && mouseY <= KASTEN_Y + KASTEN_H) {
      gewaehlt = k.id;
      return;
    }
  }
  if (mouseX >= 12 && mouseX <= width - 12 && mouseY >= BUS_Y && mouseY <= BUS_Y + BUS_H) gewaehlt = "bus";
}
