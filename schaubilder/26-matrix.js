// Modul 26, Teil 4: Matrix-Multiplikation als Folge von Multiplizier-Additionen,
// mit einem Rechenwerk nacheinander oder mit vier gleichzeitig.

const A = [[1, 2], [3, 4]], B = [[5, 6], [7, 8]];
const D = 56, Y0 = 50;

let parallel = false, schritte, ablauf;

function neu() {
  schritte = Rechnen.matrixSchritte(A, B, parallel);
  if (ablauf) ablauf.neu(schritte.length);
}

function setup() {
  leinwand(640, 330);
  neu();
  ablauf = new Ablauf(schritte.length);
  leiste();
  auswahl("Rechenwerke:", [["einzeln", "1 Rechenwerk"], ["parallel", "4 Rechenwerke"]], (w) => { parallel = w === "parallel"; neu(); });
}

/** Zeichnet eine 2 × 2-Matrix. betont(zeile, spalte) hebt Felder hervor. */
function matrix(x, name, werte, farbe, betont) {
  noStroke();
  fill(farbe);
  textStyle(BOLD);
  textSize(18);
  text(name, x + D, Y0 - 20);
  werte.forEach((zeile, i) => zeile.forEach((w, j) => {
    const an = betont(i, j);
    stroke(an ? farbe : FARBE.rahmen);
    strokeWeight(an ? 4 : 1);
    fill(255);
    rect(x + j * D, Y0 + i * D, D - 6, D - 6, 4);
    noStroke();
    fill(FARBE.text);
    text(w, x + j * D + D / 2 - 3, Y0 + i * D + D / 2 - 2);
  }));
  textStyle(NORMAL);
}

const rechnung = (r) => `C${r.zeile + 1}${r.spalte + 1}: ${r.vorher} + ${r.a} · ${r.b} = ${r.nachher}.`;

function draw() {
  background(FARBE.flaeche);
  const s = ablauf.schritt, g = schritte.length;
  const jetzt = s > 0 ? schritte[s - 1] : [];
  const C = [["–", "–"], ["–", "–"]];
  for (const r of schritte.slice(0, s).flat()) C[r.zeile][r.spalte] = String(r.nachher);

  matrix(60, "A", A, FARBE.daten, (i, j) => jetzt.some((r) => r.zeile === i && r.k === j));
  matrix(260, "B", B, FARBE.daten, (i, j) => jetzt.some((r) => r.k === i && r.spalte === j));
  matrix(460, "C", C, FARBE.ergebnis, (i, j) => jetzt.some((r) => r.zeile === i && r.spalte === j));
  noStroke();
  fill(FARBE.text);
  textSize(24);
  text("·", 213, Y0 + D - 3);
  text("=", 413, Y0 + D - 3);

  textAlign(LEFT, TOP);
  textSize(16);
  if (s === 0) text("Jedes Feld von C: Zeile von A mal Spalte von B. Drücke ▶.", 16, 184);
  jetzt.forEach((r, i) => text(`Rechenwerk ${i + 1}:  ${rechnung(r)}`, 16 + (i % 2) * 310, 184 + Math.floor(i / 2) * 28));

  const erledigt = schritte.slice(0, s).flat().length;
  textStyle(BOLD);
  text(`${erledigt} von 8 Multiplizier-Additionen in ${s} ${s === 1 ? "Schritt" : "Schritten"}`, 16, 258);
  textStyle(NORMAL);
  textSize(14);
  fill(FARBE.hell);
  text("C12 heißt: Zeile 1, Spalte 2.", 16, 290);
  textAlign(CENTER, CENTER);

  const teile = [`${parallel ? "4 Rechenwerke" : "1 Rechenwerk"}: Schritt ${s} von ${g}.`, ...jetzt.map(rechnung), `C = (${C[0].join(" ")}; ${C[1].join(" ")}).`];
  beschreibe(teile.join(" "));
}
