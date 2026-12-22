// Modul 51, Teil 7 (Gesamtbild): Compiler und Interpreter im Wettrennen.
// Taktmodell: Zeile übersetzen 4 Takte, übersetzte Zeile ausführen 1 Takt (Modellwerte).

const T = Rechnen.TAKTE51, Z = Rechnen.ZEILEN51;
const BAHN_H = 100, BALKEN_X = 180, BALKEN_B = 300;

let n = 10, starts = 1, r, ablauf;

const mehrzahl = (zahl, eins, viele) => `${Rechnen.deutsch(zahl)} ${zahl === 1 ? eins : viele}`;

function neu() {
  r = Rechnen.uebersetzerRennen(n, starts);
  if (ablauf) ablauf.neu(10);
}

function setup() {
  leinwand(640, 400);
  neu();
  ablauf = new Ablauf(10);
  knopf("ans Ende", () => { ablauf.anhalten(); ablauf.geheZu(10); });
  leiste();
  regler("Wiederholungen n:", 0, 20, n, 1, (w) => { n = w; neu(); });
  regler("Starts:", 1, 5, starts, 1, (w) => { starts = w; neu(); });
}

function bahn(art, y, takt) {
  const gesamt = r[art];
  const stand = Rechnen.uebersetzerStand(art, Z, r.a, starts, takt);
  const fertig = takt >= gesamt;
  const name = art === "compiler" ? "Compiler" : "Interpreter";
  kasten(8, y, 624, BAHN_H - 8);
  noStroke();
  fill(FARBE.text);
  textAlign(LEFT, CENTER);
  textSize(16);
  textStyle(BOLD);
  text(name, 20, y + 22);
  textStyle(NORMAL);
  textSize(12);
  fill(FARBE.hell);
  text(art === "compiler" ? "einmal alles übersetzen," : "jede Zeile bei jedem", 20, y + 44);
  text(art === "compiler" ? "dann nur noch ausführen" : "Durchlauf übersetzen", 20, y + 60);

  // Balken: Übersetzen orange, Ausführen blau, maßstäblich zur längeren Gesamtzeit
  const skala = BALKEN_B / r.laenge;
  stroke(FARBE.rahmen);
  fill(255);
  rect(BALKEN_X, y + 12, gesamt * skala, 26, 3);
  noStroke();
  const bis = Math.min(takt, gesamt);
  if (art === "compiler") {
    const u = Math.min(bis, T.uebersetzen * Z);
    fill(FARBE.steuerung);
    rect(BALKEN_X, y + 12, u * skala, 26);
    fill(FARBE.daten);
    rect(BALKEN_X + u * skala, y + 12, (bis - u) * skala, 26);
  } else {
    // abwechselnd 4 Takte übersetzen, 1 Takt ausführen
    for (let t = 0; t < bis; t++) {
      fill(t % (T.uebersetzen + T.ausfuehren) < T.uebersetzen ? FARBE.steuerung : FARBE.daten);
      rect(BALKEN_X + t * skala, y + 12, skala + 0.5, 26);
    }
  }
  fill(FARBE.text);
  textSize(13);
  const was = art === "compiler"
    ? `${stand.uebersetzt} von ${Z} Zeilen übersetzt, ${mehrzahl(stand.ausgefuehrt, "Zeile", "Zeilen")} ausgeführt`
    : `${mehrzahl(stand.ausgefuehrt, "Zeile", "Zeilen")} ausgeführt`;
  text(was, BALKEN_X, y + 56);
  if (fertig) {
    textStyle(BOLD);
    text(`Ziel nach ${mehrzahl(gesamt, "Takt", "Takten")}`, BALKEN_X, y + 76);
    textStyle(NORMAL);
  } else {
    fill(FARBE.hell);
    text(takt === 0 ? "wartet auf den Start" : stand.ausgefuehrt === 0 ? "übersetzt noch" : "arbeitet", BALKEN_X, y + 76);
  }
  return { stand, was };
}

function draw() {
  background(FARBE.flaeche);
  const s = ablauf.schritt;
  const takt = Math.ceil((s * r.laenge) / 10);
  const c = bahn("compiler", 8, takt);
  const i = bahn("interpreter", 8 + BAHN_H, takt);

  // Das Programm
  kasten(432, 216, 200, 112, `Programm (${Z} Zeilen)`);
  noStroke();
  fill(FARBE.text);
  textFont("monospace");
  textSize(12);
  textAlign(LEFT, CENTER);
  ["summe = 0", `wiederhole ${n} mal:`, "  summe = summe + a", "zeige summe"].forEach((z, k) => text(z, 442, 246 + k * 19));
  textFont("sans-serif");

  fill(FARBE.text);
  textAlign(LEFT, CENTER);
  textSize(16);
  textStyle(BOLD);
  text(`Takt ${Rechnen.deutsch(takt)} von ${Rechnen.deutsch(r.laenge)}`, 16, 228);
  textStyle(NORMAL);
  textSize(14);
  text(`Je Start laufen ${r.a} Zeilen: 2 + 2 · ${n}.`, 16, 254);
  if (s === 10) {
    textStyle(BOLD);
    text(r.schneller === "Gleichstand" ? "Gleichstand." : `Schneller: ${r.schneller}.`, 16, 280);
    textStyle(NORMAL);
    text(`Erste Zeile läuft nach: Compiler ${r.ersteZeile.compiler}, Interpreter ${r.ersteZeile.interpreter} Takten.`, 16, 304, 410);
  } else {
    text("Wer ist zuerst fertig?", 16, 280);
  }
  fill(FARBE.hell);
  textSize(12);
  text("Modellwerte: eine Zeile übersetzen 4 Takte, ausführen 1 Takt.", 16, 344);
  fill(FARBE.steuerung);
  rect(16, 362, 14, 12);
  fill(FARBE.daten);
  rect(110, 362, 14, 12);
  fill(FARBE.text);
  text("übersetzen", 36, 368);
  text("ausführen", 130, 368);
  textAlign(CENTER, CENTER);

  let zustand = `${mehrzahl(n, "Wiederholung", "Wiederholungen")}, ${mehrzahl(starts, "Start", "Starts")}: Takt ${Rechnen.deutsch(takt)} von ${Rechnen.deutsch(r.laenge)}. Compiler: ${c.was}. Interpreter: ${i.was}.`;
  if (s === 10) zustand += ` Zeit: Compiler ${Rechnen.deutsch(r.compiler)}, Interpreter ${Rechnen.deutsch(r.interpreter)} Takte. Schneller: ${r.schneller}.`;
  beschreibe(zustand);
}
