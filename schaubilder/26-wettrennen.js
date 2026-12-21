// Modul 26, Teil 5 (Gesamtbild): CPU, GPU und NPU lösen dieselbe Aufgabe.
// Zeit und Energie im Taktmodell des Moduls (Modellwerte, keine Messwerte).

const BAHN = 104, KERN_X = 16, BALKEN_X = 250, BALKEN_B = 270;
const KERNTEXT = { CPU: "4 starke Kerne", GPU: "128 einfache Kerne", NPU: "16 Multiplizier-Addierer" };
// Raster der Kerne je Einheit: Spalten und Kantenlänge
const RASTER = { CPU: [4, 34], GPU: [32, 6], NPU: [8, 18] };

let aufgabe = "bild", anzahl = 1024;
let r, ablauf;

const zahl = (n) => Rechnen.deutsch(n);
const daten = () => Rechnen.RENNAUFGABEN[aufgabe];

function neu() {
  r = Rechnen.rennen(aufgabe, anzahl);
  if (ablauf) ablauf.neu(10);
}

function setup() {
  leinwand(640, 420);
  neu();
  ablauf = new Ablauf(10);
  knopf("ans Ende", () => { ablauf.anhalten(); ablauf.geheZu(10); });
  leiste();
  auswahl("Aufgabe:", Object.entries(Rechnen.RENNAUFGABEN).map(([w, a]) => [w, a.titel]), (w) => { aufgabe = w; neu(); });
  const n = auswahl("Teilaufgaben:", ["16", "64", "256", "1024"], (w) => { anzahl = Number(w); neu(); });
  n.element.selected("1024");
}

function bahn(name, i, takt) {
  const y = 12 + i * BAHN;
  const geeignet = daten().einheiten.includes(name);
  const stand = geeignet ? Rechnen.rennstand(name, anzahl, takt, daten().kette) : { fertig: 0, aktiv: 0, transport: false };
  const fertig = geeignet && stand.fertig === anzahl;
  kasten(8, y, 624, BAHN - 8);

  noStroke();
  fill(FARBE.text);
  textAlign(LEFT, CENTER);
  textSize(16);
  textStyle(BOLD);
  text(name, KERN_X, y + 16);
  textStyle(NORMAL);
  textSize(12);
  fill(FARBE.hell);
  text(KERNTEXT[name], KERN_X + 42, y + 17);

  const [spalten, d] = RASTER[name];
  for (let k = 0; k < Rechnen.EINHEIT26[name].kerne; k++) {
    stroke(k < stand.aktiv ? "#b88a00" : FARBE.rahmen);
    strokeWeight(1);
    fill(k < stand.aktiv ? FARBE.an : FARBE.aus);
    rect(KERN_X + (k % spalten) * (d + 1), y + 32 + Math.floor(k / spalten) * (d + 1), d - 1, d - 1, 1);
  }
  noStroke();
  fill(FARBE.text);
  textSize(12);
  if (geeignet) text(stand.transport ? "Daten werden transportiert" : `${stand.aktiv} ${name === "NPU" ? "Rechenwerke" : stand.aktiv === 1 ? "Kern" : "Kerne"} aktiv`, KERN_X, y + 82);

  if (!geeignet) {
    textSize(15);
    textStyle(BOLD);
    text("nicht geeignet", BALKEN_X, y + 36);
    textStyle(NORMAL);
    textSize(13);
    text(aufgabe === "kette" ? "Eine Kette lässt sich nicht aufteilen." : "Die NPU im Modell kann nicht vergleichen.", BALKEN_X, y + 58);
    return;
  }
  stroke(FARBE.rahmen);
  fill(255);
  rect(BALKEN_X, y + 14, BALKEN_B, 26, 3);
  noStroke();
  fill(FARBE.daten);
  rect(BALKEN_X, y + 14, (BALKEN_B * stand.fertig) / anzahl, 26, 3);
  fill(FARBE.text);
  textSize(14);
  text(`${stand.fertig} fertig`, BALKEN_X + BALKEN_B + 10, y + 27);
  if (fertig) {
    textStyle(BOLD);
    text(`Ziel nach ${zahl(r.zeit[name])} ${r.zeit[name] === 1 ? "Takt" : "Takten"}`, BALKEN_X, y + 58);
    textStyle(NORMAL);
    text(`${zahl(r.energie[name])} Energieeinheiten`, BALKEN_X, y + 78);
  } else {
    fill(FARBE.hell);
    text("rechnet noch", BALKEN_X, y + 58);
  }
}

function draw() {
  background(FARBE.flaeche);
  const s = ablauf.schritt;
  const takt = Math.ceil((s * r.laenge) / 10);
  Object.keys(KERNTEXT).forEach((name, i) => bahn(name, i, takt));

  noStroke();
  fill(FARBE.text);
  textAlign(LEFT, CENTER);
  textSize(16);
  textStyle(BOLD);
  text(`Takt ${zahl(takt)} von ${zahl(r.laenge)}`, 16, 340);
  textStyle(NORMAL);
  textSize(15);
  const schnell = r.schnellste.join(" und "), sparsam = r.sparsamste.join(" und ");
  text(s === 10 ? `Am schnellsten: ${schnell}. Am sparsamsten: ${sparsam}.` : `${daten().titel}, ${anzahl} Teilaufgaben. Wer ist zuerst fertig?`, 16, 366);
  fill(FARBE.hell);
  textSize(12);
  text("Modellwerte, keine Messwerte. GPU: 8 Takte Datentransport, dann 4 Takte je Teilaufgabe und Kern.", 16, 396);
  textAlign(CENTER, CENTER);

  const liste = (werte) => Object.entries(werte).map(([e, w]) => `${e} ${zahl(w)}`).join(", ");
  const fertig = Object.keys(KERNTEXT)
    .map((e) => `${e} ${daten().einheiten.includes(e) ? Rechnen.rennstand(e, anzahl, takt, daten().kette).fertig : "nicht geeignet"}`)
    .join(", ");
  let zustand = `${daten().titel}, ${anzahl} Teilaufgaben: Takt ${zahl(takt)} von ${zahl(r.laenge)}. Fertig: ${fertig}.`;
  if (s === 10) zustand += ` Zeit: ${liste(r.zeit)} Takte. Energie: ${liste(r.energie)} Einheiten. Am schnellsten: ${schnell}. Am sparsamsten: ${sparsam}.`;
  beschreibe(zustand);
}
