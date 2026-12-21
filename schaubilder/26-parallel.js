// Modul 26, Teil 1: Zwölf Teilaufgaben auf 1 bis 16 Kernen. Mehr Kerne helfen nur,
// wenn die Teilaufgaben nicht aufeinander warten müssen.

const AUFGABEN = [
  ["unabhaengig", "12 unabhängige Teilaufgaben"],
  ["kette", "Kette aus 12 Schritten"],
  ["gemischt", "erst 4 Schritte Kette, dann 8 unabhängige"],
];
const X0 = 84, Y0 = 34, ZELLE = 44, ZEILE = 18;

let art = "unabhaengig", kerne = 4;
let plan, ablauf;

function neu() {
  plan = Rechnen.zeitplan(art, kerne);
  if (ablauf) ablauf.neu(plan.length);
}

function setup() {
  leinwand(640, 390);
  neu();
  ablauf = new Ablauf(plan.length);
  leiste();
  regler("Kerne:", 1, 16, kerne, 1, (w) => { kerne = w; neu(); });
  auswahl("Aufgabe:", AUFGABEN, (w) => { art = w; neu(); });
}

const inKette = (nummer) => art === "kette" || (art === "gemischt" && nummer <= 4);

function draw() {
  background(FARBE.flaeche);
  const s = ablauf.schritt, g = plan.length;

  noStroke();
  textSize(12);
  fill(FARBE.hell);
  for (let t = 1; t <= 12; t++) if (t <= g) text(`Takt ${t}`, X0 + (t - 0.5) * ZELLE, 20);

  for (let k = 0; k < kerne; k++) {
    const y = Y0 + k * ZEILE;
    noStroke();
    fill(FARBE.text);
    textAlign(LEFT, CENTER);
    textSize(13);
    text(`Kern ${k + 1}`, 16, y + ZEILE / 2 - 1);
    textAlign(CENTER, CENTER);
    for (let t = 0; t < g; t++) {
      const nummer = plan[t][k];
      const gelaufen = t < s;
      stroke(FARBE.rahmen);
      fill(gelaufen && nummer ? FARBE.daten : 255);
      rect(X0 + t * ZELLE, y, ZELLE - 3, ZEILE - 3, 3);
      if (!gelaufen) continue;
      noStroke();
      fill(nummer ? 255 : FARBE.hell);
      textStyle(nummer ? BOLD : NORMAL);
      textSize(nummer ? 13 : 10);
      text(nummer ? (inKette(nummer) && nummer > 1 ? `→ ${nummer}` : nummer) : "wartet", X0 + (t + 0.5) * ZELLE - 1.5, y + ZEILE / 2 - 1);
      textStyle(NORMAL);
    }
  }

  const fertig = plan.slice(0, s).flat().filter((n) => n !== null).length;
  const kernWort = kerne === 1 ? "Kern" : "Kerne";
  noStroke();
  fill(FARBE.text);
  textAlign(LEFT, TOP);
  textSize(15);
  textStyle(BOLD);
  text(`${kerne} ${kernWort}: ${g} ${g === 1 ? "Takt" : "Takte"}, 1 Kern allein: 12 Takte`, 16, 334);
  textStyle(NORMAL);
  text(`${fertig} von 12 Teilaufgaben fertig.${art === "unabhaengig" ? "" : " → heißt: braucht das vorige Ergebnis."}`, 16, 358);
  textAlign(CENTER, CENTER);

  const titel = AUFGABEN.find((a) => a[0] === art)[1];
  beschreibe(`${titel}, ${kerne} ${kernWort}: Takt ${s} von ${g}. ${fertig} von 12 Teilaufgaben fertig.`);
}
