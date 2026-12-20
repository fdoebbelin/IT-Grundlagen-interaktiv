// Modul 23, Teil 4: Befehle und Daten liegen im selben Speicher und kommen über
// denselben Bus. Ein kleines Programm läuft Zugriff für Zugriff.

const ZELLEN = 12;
const CPU = { x: 20, y: 30, b: 190, h: 220 };
const SP = { x: 420, y: 14, b: 200, zeile: 19 };
const BUS_Y = 140;
const OPS = [["addieren", "c = a + b"], ["subtrahieren", "c = a − b"]];

let wahl = "addieren";
let lauf, ablauf;

const zt = (n) => String(n).replace("-", "−");

function neuesProgramm() {
  lauf = Rechnen.fuehreAus(Rechnen.PROGRAMME[wahl], "neumann");
  if (ablauf) ablauf.neu(lauf.takte.length);
}

function setup() {
  leinwand(640, 350);
  neuesProgramm();
  ablauf = new Ablauf(lauf.takte.length);
  leiste();
  auswahl("Programm:", OPS, (w) => { wahl = w; neuesProgramm(); });
}

const programm = () => Rechnen.PROGRAMME[wahl];

/** Bedeutung eines Befehls in Worten. */
function bedeutung(befehlNr) {
  const b = programm().befehle[befehlNr];
  const name = programm().namen[b.adresse];
  return {
    LADE: `Lade ${name} aus Zelle ${b.adresse} ins Rechenwerk.`,
    ADDIERE: `Addiere ${name} aus Zelle ${b.adresse}.`,
    SUBTRAHIERE: `Subtrahiere ${name} aus Zelle ${b.adresse}.`,
    SPEICHERE: `Speichere das Ergebnis als ${name} in Zelle ${b.adresse}.`,
    HALT: "Das Programm ist zu Ende.",
  }[b.op];
}

function erklaerung(s) {
  const p = programm();
  const n = lauf.takte.length;
  if (s === 0) return `Programm ${p.titel}: Befehle in den Zellen 0 bis ${p.befehle.length - 1}, Daten in den Zellen 8 bis 10. Beides liegt im selben Speicher. Drücke ▶.`;
  const z = lauf.takte[s - 1][0];
  let text;
  if (z.art === "befehl") text = `Zugriff ${s}: Das Steuerwerk holt den Befehl aus Zelle ${z.adresse}: ${z.wert}. ${bedeutung(z.befehl)}`;
  else if (z.art === "lesen") text = `Zugriff ${s}: Das Rechenwerk liest Daten aus Zelle ${z.adresse}: ${p.namen[z.adresse]} = ${z.wert}. Im Rechenwerk steht jetzt ${zt(z.rechenwerk)}.`;
  else text = `Zugriff ${s}: Das Ergebnis ${zt(z.wert)} kommt über den Bus in Zelle ${z.adresse} (${p.namen[z.adresse]}).`;
  if (s === n) {
    const befehle = lauf.takte.filter((t) => t[0].art === "befehl").length;
    text += ` Fertig: ${n} Buszugriffe, ${befehle} davon für Befehle.`;
  }
  return text;
}

/** Inhalt der Zelle nach s Zugriffen. */
function inhalt(adresse, s) {
  const p = programm();
  if (adresse < p.befehle.length) return Rechnen.befehlText(p.befehle[adresse]);
  if (!(adresse in p.daten)) return "";
  let wert = p.daten[adresse];
  for (const [z] of lauf.takte.slice(0, s)) if (z.art === "schreiben" && z.adresse === adresse) wert = z.wert;
  return `${p.namen[adresse]} = ${zt(wert)}`;
}

function draw() {
  background(FARBE.flaeche);
  const s = ablauf.schritt;
  const p = programm();
  const aktuell = s > 0 ? lauf.takte[s - 1][0] : null;
  const geholt = lauf.takte.slice(0, s).map((t) => t[0]).filter((z) => z.art === "befehl").pop();
  const istBefehl = aktuell && aktuell.art === "befehl";

  // Prozessor mit Steuerwerk und Rechenwerk
  kasten(CPU.x, CPU.y, CPU.b, CPU.h, "Prozessor", FARBE.rahmen);
  kasten(CPU.x + 14, CPU.y + 36, CPU.b - 28, 76, "Steuerwerk", istBefehl ? FARBE.steuerung : FARBE.rahmen);
  kasten(CPU.x + 14, CPU.y + 126, CPU.b - 28, 76, "Rechenwerk", aktuell && !istBefehl ? FARBE.daten : FARBE.rahmen);
  noStroke();
  fill(FARBE.text);
  textSize(15);
  textStyle(BOLD);
  text(geholt ? geholt.wert : "–", CPU.x + CPU.b / 2, CPU.y + 84);
  text(aktuell ? zt(aktuell.rechenwerk) : "0", CPU.x + CPU.b / 2, CPU.y + 174);
  textStyle(NORMAL);

  // Ein Bus für Befehle und Daten
  const farbe = !aktuell ? FARBE.aus : istBefehl ? FARBE.steuerung : FARBE.daten;
  push();
  stroke(farbe);
  strokeWeight(aktuell ? 8 : 5);
  line(CPU.x + CPU.b, BUS_Y, SP.x, BUS_Y);
  pop();
  noStroke();
  fill(FARBE.hell);
  textSize(13);
  text("ein Bus für Befehle und Daten", (CPU.x + CPU.b + SP.x) / 2, BUS_Y - 40);
  if (aktuell) {
    const art = istBefehl ? "Befehl" : aktuell.art === "lesen" ? "Daten lesen" : "Daten schreiben";
    const zumProzessor = aktuell.art !== "schreiben";
    pfeil(zumProzessor ? SP.x - 10 : CPU.x + CPU.b + 10, BUS_Y + 22, zumProzessor ? CPU.x + CPU.b + 10 : SP.x - 10, BUS_Y + 22, farbe, 3);
    fill(farbe);
    textStyle(BOLD);
    textSize(14);
    text(art, (CPU.x + CPU.b + SP.x) / 2, BUS_Y - 18);
    fill(FARBE.text);
    textStyle(NORMAL);
    textSize(13);
    text(`Zelle ${aktuell.adresse}: ${istBefehl ? aktuell.wert : zt(aktuell.wert)}`, (CPU.x + CPU.b + SP.x) / 2, BUS_Y + 42);
  }

  // Speicher
  kasten(SP.x, SP.y, SP.b, 34 + ZELLEN * SP.zeile, "Speicher", FARBE.rahmen);
  for (let i = 0; i < ZELLEN; i++) {
    const y = SP.y + 30 + i * SP.zeile;
    const befehlZelle = i < p.befehle.length;
    const gemeint = aktuell && aktuell.adresse === i;
    push();
    stroke(gemeint ? (befehlZelle ? FARBE.steuerung : FARBE.daten) : FARBE.rahmen);
    strokeWeight(gemeint ? 2.5 : 1);
    fill(255);
    rect(SP.x + 10, y, SP.b - 20, SP.zeile - 3, 3);
    noStroke();
    textSize(12);
    textAlign(LEFT, CENTER);
    fill(FARBE.hell);
    text(String(i), SP.x + 16, y + SP.zeile / 2 - 1);
    fill(befehlZelle ? FARBE.steuerung : FARBE.daten);
    textStyle(gemeint ? BOLD : NORMAL);
    text(inhalt(i, s), SP.x + 40, y + SP.zeile / 2 - 1);
    pop();
  }
  noStroke();
  textSize(12);
  textAlign(RIGHT, CENTER);
  fill(FARBE.steuerung);
  text("Befehle", SP.x - 6, SP.y + 30 + 1.5 * SP.zeile);
  fill(FARBE.daten);
  text("Daten", SP.x - 6, SP.y + 30 + 9 * SP.zeile);

  fill(FARBE.text);
  textSize(15);
  textAlign(LEFT, TOP);
  text(erklaerung(s), 16, 286, width - 32, 80);
  textAlign(CENTER, CENTER);

  beschreibe(`Programm ${p.titel}, Schritt ${s} von ${lauf.takte.length}. ${erklaerung(s)}`);
}
