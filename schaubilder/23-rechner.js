// Modul 23, Teil 5 (Gesamtbild): Von-Neumann- und Harvard-Architektur im Vergleich.
// Dasselbe Programm läuft Takt für Takt. Von Neumann hat einen Speicher und einen
// Bus, also einen Zugriff je Takt. Harvard hat getrennte Speicher und Busse für
// Befehle und Daten und kann beides im selben Takt.
// Vereinfachtes Modell: Jeder Speicherzugriff dauert einen Takt.

const CPU = { x: 16, y: 40, b: 176, h: 220 };
const SP_X = 410, SP_B = 214, ZEILE = 17;
const ARCH = [["neumann", "Von Neumann"], ["harvard", "Harvard"]];
const PROG = [["addieren", "c = a + b"], ["dreisumme", "d = a + b + c"]];

let architektur = "neumann", wahl = "addieren";
let lauf, ablauf;

const zt = (n) => String(n).replace("-", "−");
const programm = () => Rechnen.PROGRAMME[wahl];
const archName = () => ARCH.find((a) => a[0] === architektur)[1];
const takteVon = (arch) => Rechnen.fuehreAus(programm(), arch).takte.length;

function neu() {
  lauf = Rechnen.fuehreAus(programm(), architektur);
  if (ablauf) ablauf.neu(lauf.takte.length);
}

function setup() {
  leinwand(640, 420);
  neu();
  ablauf = new Ablauf(lauf.takte.length);
  leiste();
  auswahl("Architektur:", ARCH, (w) => { architektur = w; neu(); });
  auswahl("Programm:", PROG, (w) => { wahl = w; neu(); });
}

function zugriffText(z) {
  const p = programm();
  if (z.art === "befehl") return `Befehl aus Zelle ${z.adresse} holen (${z.wert})`;
  if (z.art === "lesen") return `Daten aus Zelle ${z.adresse} lesen (${p.namen[z.adresse]} = ${z.wert})`;
  return `Ergebnis ${zt(z.wert)} in Zelle ${z.adresse} schreiben (${p.namen[z.adresse]})`;
}

function erklaerung(s) {
  const n = lauf.takte.length;
  if (s === 0) {
    return architektur === "neumann"
      ? "Ein Speicher und ein Bus für Befehle und Daten. Drücke ▶."
      : "Getrennte Speicher und Busse für Befehle und Daten. Drücke ▶.";
  }
  const takt = lauf.takte[s - 1];
  const daten = takt.find((z) => z.art !== "befehl");
  const befehl = takt.find((z) => z.art === "befehl");
  let text = `Takt ${s}: `;
  if (daten && befehl) text += `${zugriffText(daten)}. Gleichzeitig: ${zugriffText(befehl)}.`;
  else text += `${zugriffText(takt[0])}.`;
  if (architektur === "neumann" && daten) text += " Der Bus ist belegt, der nächste Befehl muss warten.";
  if (s === n) {
    const ziel = Math.max(...Object.keys(programm().daten).map(Number));
    text += ` Fertig nach ${n} Takten: ${programm().namen[ziel]} = ${zt(lauf.speicher[ziel])}.`;
  }
  return text;
}

/** Zeichnet einen Speicher mit den Zellen von bis bis (einschließlich). */
function speicher(titel, y, von, bis, aktiv, s) {
  const p = programm();
  const zellen = [];
  for (let i = von; i <= bis; i++) if (i < p.befehle.length || i in p.daten) zellen.push(i);
  const h = 30 + zellen.length * ZEILE;
  kasten(SP_X, y, SP_B, h, titel, FARBE.rahmen);
  zellen.forEach((i, k) => {
    const yz = y + 28 + k * ZEILE;
    const befehlZelle = i < p.befehle.length;
    const gemeint = aktiv.includes(i);
    push();
    stroke(gemeint ? (befehlZelle ? FARBE.steuerung : FARBE.daten) : FARBE.rahmen);
    strokeWeight(gemeint ? 2.5 : 1);
    fill(255);
    rect(SP_X + 8, yz, SP_B - 16, ZEILE - 3, 3);
    noStroke();
    textSize(12);
    textAlign(LEFT, CENTER);
    fill(FARBE.hell);
    text(String(i), SP_X + 14, yz + ZEILE / 2 - 1);
    fill(befehlZelle ? FARBE.steuerung : FARBE.daten);
    textStyle(gemeint ? BOLD : NORMAL);
    let inhalt;
    if (befehlZelle) inhalt = Rechnen.befehlText(p.befehle[i]);
    else {
      let wert = p.daten[i];
      for (const t of lauf.takte.slice(0, s)) for (const z of t) if (z.art === "schreiben" && z.adresse === i) wert = z.wert;
      inhalt = `${p.namen[i]} = ${zt(wert)}`;
    }
    text(inhalt, SP_X + 38, yz + ZEILE / 2 - 1);
    pop();
  });
  return { y, h, mitte: y + h / 2 };
}

/** Bus vom Prozessor zum Speicher. Zeigt, was gerade darüber läuft. */
function bus(yCpu, ySp, titel, zugriff) {
  const farbe = !zugriff ? FARBE.aus : zugriff.art === "befehl" ? FARBE.steuerung : FARBE.daten;
  push();
  stroke(farbe);
  strokeWeight(zugriff ? 8 : 5);
  noFill();
  const x1 = CPU.x + CPU.b, x2 = SP_X;
  line(x1, yCpu, (x1 + x2) / 2, yCpu);
  line((x1 + x2) / 2, yCpu, (x1 + x2) / 2, ySp);
  line((x1 + x2) / 2, ySp, x2, ySp);
  noStroke();
  fill(FARBE.hell);
  textSize(12);
  textAlign(CENTER, BOTTOM);
  text(titel, (x1 + x2) / 2, Math.min(yCpu, ySp) - 8);
  if (zugriff) {
    fill(farbe);
    textStyle(BOLD);
    textAlign(CENTER, TOP);
    const was = zugriff.art === "befehl" ? "Befehl" : zugriff.art === "lesen" ? "Daten lesen" : "Daten schreiben";
    text(`${was}: Zelle ${zugriff.adresse}`, (x1 + x2) / 2, Math.max(yCpu, ySp) + 10);
  }
  pop();
}

function draw() {
  background(FARBE.flaeche);
  const s = ablauf.schritt;
  const takt = s > 0 ? lauf.takte[s - 1] : [];
  const befehl = takt.find((z) => z.art === "befehl");
  const daten = takt.find((z) => z.art !== "befehl");
  const geholt = lauf.takte.slice(0, s).flat().filter((z) => z.art === "befehl").pop();
  const letzterDaten = lauf.takte.slice(0, s).flat().filter((z) => z.art !== "befehl").pop();

  // Prozessor
  kasten(CPU.x, CPU.y, CPU.b, CPU.h, "Prozessor", FARBE.rahmen);
  kasten(CPU.x + 12, CPU.y + 34, CPU.b - 24, 80, "Steuerwerk", befehl ? FARBE.steuerung : FARBE.rahmen);
  kasten(CPU.x + 12, CPU.y + 126, CPU.b - 24, 80, "Rechenwerk", daten ? FARBE.daten : FARBE.rahmen);
  noStroke();
  fill(FARBE.text);
  textSize(15);
  textStyle(BOLD);
  text(geholt ? geholt.wert : "–", CPU.x + CPU.b / 2, CPU.y + 84);
  text(letzterDaten ? zt(letzterDaten.rechenwerk) : "0", CPU.x + CPU.b / 2, CPU.y + 176);
  textStyle(NORMAL);

  const aktiv = takt.map((z) => z.adresse);
  if (architektur === "neumann") {
    const sp = speicher("Speicher (Befehle und Daten)", 30, 0, 11, aktiv, s);
    bus(CPU.y + CPU.h / 2, sp.mitte, "ein Bus", takt[0]);
  } else {
    const n = programm().befehle.length;
    const bs = speicher("Befehlsspeicher", 14, 0, n - 1, aktiv, s);
    const ds = speicher("Datenspeicher", bs.y + bs.h + 34, 8, 11, aktiv, s);
    bus(CPU.y + 74, bs.mitte, "Befehlsbus", befehl);
    bus(CPU.y + 166, ds.mitte, "Datenbus", daten);
  }

  // Vergleich der Takte
  const vn = takteVon("neumann"), hv = takteVon("harvard");
  const y0 = 286;
  noStroke();
  textSize(13);
  textAlign(LEFT, CENTER);
  for (const [i, [arch, name, anzahl]] of [["neumann", "Von Neumann", vn], ["harvard", "Harvard", hv]].entries()) {
    const y = y0 + i * 24;
    const gewaehlt = arch === architektur;
    fill(FARBE.text);
    textStyle(gewaehlt ? BOLD : NORMAL);
    text(name, 16, y);
    for (let t = 0; t < anzahl; t++) {
      const fertig = gewaehlt && t < s;
      stroke(FARBE.rahmen);
      fill(fertig ? FARBE.ergebnis : 255);
      rect(120 + t * 30, y - 9, 26, 18, 3);
    }
    noStroke();
    fill(FARBE.text);
    text(`${anzahl} Takte`, 130 + anzahl * 30, y);
  }
  textStyle(NORMAL);

  fill(FARBE.text);
  textSize(15);
  textAlign(LEFT, TOP);
  text(erklaerung(s), 16, 346, width - 32, 100);
  textAlign(CENTER, CENTER);

  beschreibe(`${archName()}, ${programm().titel}: Takt ${s} von ${lauf.takte.length}. ${erklaerung(s)}`);
}
