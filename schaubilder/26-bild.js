// Modul 26, Teil 3: Ein Graustufenbild wird schwarz-weiß. Ab welcher Bildgröße
// lohnt sich die GPU, obwohl die Daten erst zu ihr transportiert werden müssen?

let pixelzahl = 16, transport = "mit";

function setup() {
  leinwand(640, 370);
  leiste();
  regler("Pixel:", 16, 1024, pixelzahl, 16, (w) => { pixelzahl = w; });
  auswahl("Datentransport:", [["mit", "mit"], ["ohne", "ohne"]], (w) => { transport = w; });
}

/** Graustufe des Motivs an der Stelle (u, v), beide von 0 bis 1: eine beleuchtete Kugel. */
function motiv(u, v) {
  const r = Math.hypot(u - 0.5, v - 0.5);
  if (r > 0.42) return Math.round(40 + 70 * v);
  return Math.round(constrain(255 - 420 * Math.hypot(u - 0.36, v - 0.34), 20, 255));
}

function bild(x, y, titel, wandle) {
  const spalten = Math.ceil(Math.sqrt(pixelzahl));
  const d = 160 / spalten;
  noStroke();
  for (let i = 0; i < pixelzahl; i++) {
    const sp = i % spalten, z = Math.floor(i / spalten);
    fill(wandle(motiv((sp + 0.5) / spalten, (z + 0.5) / spalten)));
    rect(x + sp * d, y + z * d, d + 0.3, d + 0.3);
  }
  noFill();
  stroke(FARBE.rahmen);
  strokeWeight(1);
  rect(x, y, 160, 160);
  noStroke();
  fill(FARBE.text);
  textSize(14);
  text(titel, x + 80, y - 12);
}

function draw() {
  background(FARBE.flaeche);
  const mit = transport === "mit";
  const cpu = Rechnen.gesamtzeit("CPU", pixelzahl);
  const gpu = Rechnen.gesamtzeit("GPU", pixelzahl, { transport: mit });
  const start = mit ? Rechnen.EINHEIT26.GPU.start : 0;

  bild(90, 32, "vorher: Graustufen", (g) => g);
  bild(390, 32, "nachher: schwarz-weiß", Rechnen.schwarzweiss);
  pfeil(266, 112, 374, 112, FARBE.daten, 3);
  noStroke();
  fill(FARBE.text);
  textSize(13);
  text("über 127?", 320, 94);
  text(`${pixelzahl}-mal`, 320, 130);

  const breite = 400 / Math.max(cpu, gpu);
  const zeilen = [["CPU, 4 Kerne", cpu, 0, 214], ["GPU, 128 Kerne", gpu, start, 262]];
  for (const [name, takte, vorlauf, y] of zeilen) {
    noStroke();
    fill(FARBE.text);
    textAlign(LEFT, CENTER);
    textSize(14);
    textStyle(BOLD);
    text(name, 16, y + 13);
    textStyle(NORMAL);
    fill(FARBE.steuerung);
    if (vorlauf) rect(134, y, vorlauf * breite, 26);
    fill(FARBE.daten);
    rect(134 + vorlauf * breite, y, (takte - vorlauf) * breite, 26);
    fill(FARBE.text);
    text(`${takte} Takte`, 142 + takte * breite, y + 13);
  }
  textSize(13);
  if (mit) {
    fill(FARBE.text);
    text(`orange: ${start} Takte Datentransport, blau: ${gpu - start} Takte rechnen`, 134, 302);
  }
  const urteil = cpu === gpu ? "Gleichstand." : `Schneller: ${cpu < gpu ? "CPU" : "GPU"}.`;
  fill(FARBE.text);
  textSize(17);
  textStyle(BOLD);
  text(`${pixelzahl} Pixel. ${urteil}`, 16, 340);
  textStyle(NORMAL);
  textAlign(CENTER, CENTER);

  beschreibe(`${pixelzahl} Pixel, ${transport} Datentransport: CPU ${cpu} Takte, GPU ${gpu} Takte. ${urteil}`);
}
