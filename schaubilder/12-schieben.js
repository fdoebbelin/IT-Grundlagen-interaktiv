// Modul 12, Teil 5: Bits schieben. Links schieben verdoppelt, rechts schieben
// halbiert (ganzzahlig). Das Bit, das hinausfällt, ist beim Linksschieben der
// Überlauf und beim Rechtsschieben der Rest.

const BITS = 8;
const LINKS = 108, ABSTAND = 60, Y = 96, D = 42;
const DAUER = 650;

let wert = 13;
let alt = 13, richtung = null, heraus = 0, seit = -99999;
let verlauf = [13];

const xVon = (stelle) => LINKS + (BITS - 1 - stelle) * ABSTAND;
const bitVon = (m, stelle) => Math.floor(m / 2 ** stelle) % 2;

function setup() {
  leinwand(640, 300);
  leiste();
  knopf("« links schieben (· 2)", () => schiebe("links"));
  knopf("rechts schieben » (: 2)", () => schiebe("rechts"));
  knopf("auf 1", () => setze(1));
  knopf("Zufallszahl", () => setze(Math.floor(Math.random() * 256)));
}

function setze(m) {
  wert = alt = m;
  richtung = null;
  verlauf = [m];
}

function schiebe(r) {
  const ergebnis = Rechnen.schiebe(wert, BITS, r);
  alt = wert;
  wert = ergebnis.ergebnis;
  heraus = ergebnis.heraus;
  richtung = r;
  seit = millis();
  verlauf.push(wert);
  if (verlauf.length > 7) verlauf.shift();
}

function draw() {
  background(FARBE.flaeche);
  const t = richtung ? constrain((millis() - seit) / DAUER, 0, 1) : 1;
  const weich = t * t * (3 - 2 * t);

  noStroke();
  fill(FARBE.text);
  textStyle(BOLD);
  textSize(15);
  text("Speicher mit 8 Bit", width / 2, 34);
  textStyle(NORMAL);

  // Rahmen des Speichers
  stroke(FARBE.text);
  strokeWeight(2);
  noFill();
  rect(xVon(BITS - 1) - 36, Y - 34, (BITS - 1) * ABSTAND + 72, 68, 10);
  noStroke();
  fill(FARBE.hell);
  textSize(12);
  for (let stelle = 0; stelle < BITS; stelle++) text(2 ** stelle, xVon(stelle), Y + 50);

  if (!richtung || t >= 1) {
    for (let stelle = 0; stelle < BITS; stelle++) zeichneBit(xVon(stelle), Y, D, bitVon(wert, stelle));
  } else {
    const d = richtung === "links" ? 1 : -1;
    // Bits des alten Werts wandern eine Stelle weiter
    for (let stelle = 0; stelle < BITS; stelle++) {
      const ziel = stelle + d;
      const x = lerp(xVon(stelle), xVon(ziel), weich);
      const faellt = ziel < 0 || ziel >= BITS;
      const y = faellt ? Y + 70 * weich * weich : Y;
      push();
      if (faellt) drawingContext.globalAlpha = 1 - 0.6 * weich;
      zeichneBit(x, y, D, bitVon(alt, stelle));
      pop();
    }
    // von der anderen Seite rückt eine 0 nach
    const neu = richtung === "links" ? 0 : BITS - 1;
    push();
    drawingContext.globalAlpha = weich;
    zeichneBit(lerp(xVon(neu - d), xVon(neu), weich), Y, D, 0);
    pop();
  }

  // Herausgefallenes Bit nach der Bewegung
  if (richtung && t >= 1) {
    const x = richtung === "links" ? xVon(BITS) - 10 : xVon(-1) + 10;
    zeichneBit(x, Y + 70, 30, heraus);
    noStroke();
    fill(heraus ? FARBE.falsch : FARBE.hell);
    textSize(12);
    text("hinaus", x, Y + 98);
  }

  // Verlauf und Erklärung
  noStroke();
  fill(FARBE.text);
  textSize(20);
  textStyle(BOLD);
  text(verlauf.join("  →  "), width / 2, 196);
  textStyle(NORMAL);
  textSize(16);
  text(erklaerung(t), 20, 220, width - 40, 72);
  for (let stelle = 0; stelle < BITS; stelle++) klickziel(`Bit ${2 ** stelle}`, xVon(stelle), Y);
  if (t >= 1) beschreibe(`Speicher ${Rechnen.gruppiere(Rechnen.zuBasis(wert, 2, BITS))} = ${wert}. Verlauf: ${verlauf.join(", ")}. ${erklaerung(t)}`);
}

function erklaerung(t) {
  const m = Rechnen.gruppiere(Rechnen.zuBasis(wert, 2, BITS));
  if (!richtung) return `${m}₂ = ${wert}. Schiebe nach links oder rechts und beobachte die Zahl. Klicke Lampen an, um sie zu ändern.`;
  if (t < 1) return "";
  if (richtung === "links") {
    return heraus
      ? `${alt} · 2 = ${alt * 2}, das passt nicht in 8 Bit. Hinausgefallen ist eine 1, übrig bleibt ${wert}: ein Überlauf.`
      : `${alt} · 2 = ${wert}. Jedes Bit ist eine Stelle nach links gerückt und doppelt so viel wert.`;
  }
  return heraus
    ? `${alt} : 2 = ${wert} Rest 1. Die hinausgefallene 1 ist der Rest.`
    : `${alt} : 2 = ${wert}, ohne Rest. Hinausgefallen ist eine 0.`;
}

function mousePressed() {
  for (let stelle = 0; stelle < BITS; stelle++) {
    if (dist(mouseX, mouseY, xVon(stelle), Y) <= D * 0.6) return setze(wert ^ (2 ** stelle));
  }
}
