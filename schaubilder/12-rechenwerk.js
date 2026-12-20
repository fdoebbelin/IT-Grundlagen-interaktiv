// Modul 12, Teil 6 (Gesamtbild): ein Rechenwerk für 8 Bit. Es kann addieren,
// subtrahieren (als Addition von −B) und schieben. Rechts steht, was das
// Ergebnis bedeutet: einmal ohne Vorzeichen gelesen, einmal mit Vorzeichen.
// Dasselbe Bitmuster kann in der einen Deutung stimmen und in der anderen nicht.

const BITS = 8;
const SPALTE = 32, RECHTS = 372, D = 24;
const Y_A_EIN = 30, Y_B_EIN = 66, Y_TRENN = 92;
const Y_UEB = 112, Y_A = 140, Y_OP = 174, Y_LINIE = 196, Y_ERG = 220;
const OPS = [["plus", "A + B"], ["minus", "A − B"], ["mal2", "A · 2 (links schieben)"], ["durch2", "A : 2 (rechts schieben)"]];

let a = 200, b = 100;
let op = "plus";
let hinweis = "";
let feldA, feldB;

const zt = (n) => String(n).replace("-", "−");
const xVon = (stelle) => RECHTS - stelle * SPALTE;
const bitVon = (m, stelle) => Math.floor(m / 2 ** stelle) % 2;
const vz = (m) => Rechnen.mitVorzeichen(m, BITS);

function setup() {
  leinwand(640, 340);
  leiste();
  auswahl("Rechnung:", OPS, (w) => { op = w; });
  leiste();
  feldA = eingabefeld("A:", { breite: 6, platzhalter: "200", beiEingabe: (t) => lies(t, "a") });
  feldB = eingabefeld("B:", { breite: 6, platzhalter: "100", beiEingabe: (t) => lies(t, "b") });
  createSpan("ganze Zahlen von −128 bis 255").addClass("schrittanzeige").parent(_ziel());
}

/** Dezimalzahl aus dem Eingabefeld: −128 bis −1 werden zum Zweierkomplement. */
function lies(t, welche) {
  const text = t.trim().replace("−", "-");
  if (text === "") { hinweis = ""; return; }
  const negativ = text.startsWith("-");
  const betrag = Rechnen.vonBasis(negativ ? text.slice(1) : text, 10);
  const zahl = negativ ? -betrag : betrag;
  if (Number.isNaN(betrag) || zahl < -128 || zahl > 255) {
    hinweis = `„${t.trim()}“ geht nicht: Erlaubt sind ganze Zahlen von −128 bis 255.`;
    return;
  }
  hinweis = "";
  if (welche === "a") a = Rechnen.begrenze(zahl, BITS);
  else b = Rechnen.begrenze(zahl, BITS);
}

/** Rechnet die gewählte Operation und bewertet beide Deutungen. */
function rechne() {
  const ua = a, ub = b, sa = vz(a), sb = vz(b);
  if (op === "plus" || op === "minus") {
    const r = op === "plus" ? Rechnen.addiere(a, b, BITS) : Rechnen.subtrahiere(a, b, BITS);
    const zeichen = op === "plus" ? "+" : "−";
    const uEcht = op === "plus" ? ua + ub : ua - ub;
    const sEcht = op === "plus" ? sa + sb : sa - sb;
    return {
      r, zweite: op === "plus" ? b : r.negB, ergebnis: r.ergebnis, neunte: r.uebertrag,
      ohne: { rechnung: `${ua} ${zeichen} ${ub} = ${zt(uEcht)}`, ok: uEcht >= 0 && uEcht <= 255 },
      mit: { rechnung: `${zt(sa)} ${zeichen} ${zt(sb)} = ${zt(sEcht)}`, ok: !r.ueberlauf },
    };
  }
  const s = Rechnen.schiebe(a, BITS, op === "mal2" ? "links" : "rechts");
  if (op === "mal2") {
    return {
      schieben: s, ergebnis: s.ergebnis,
      ohne: { rechnung: `${ua} · 2 = ${ua * 2}`, ok: ua * 2 <= 255 },
      mit: { rechnung: `${zt(sa)} · 2 = ${zt(sa * 2)}`, ok: sa * 2 >= -128 && sa * 2 <= 127 },
    };
  }
  return {
    schieben: s, ergebnis: s.ergebnis,
    ohne: { rechnung: `${ua} : 2 = ${Math.floor(ua / 2)} Rest ${ua % 2}`, ok: true },
    mit: { rechnung: sa >= 0 ? `${sa} : 2 = ${Math.floor(sa / 2)} Rest ${sa % 2}` : `Aus ${zt(sa)} wird ${vz(s.ergebnis)}`, ok: sa >= 0 },
  };
}

function reihe(y, titel, m, ohneLampen = false) {
  noStroke();
  fill(FARBE.text);
  textAlign(LEFT, CENTER);
  textSize(14);
  text(titel, 16, y);
  textAlign(CENTER, CENTER);
  if (ohneLampen) return;
  for (let stelle = 0; stelle < BITS; stelle++) zeichneBit(xVon(stelle), y, D, bitVon(m, stelle));
}

function draw() {
  background(FARBE.flaeche);
  const e = rechne();

  // Eingabe
  reihe(Y_A_EIN, "A (anklicken)", a);
  reihe(Y_B_EIN, "B (anklicken)", b);
  stroke(FARBE.rahmen);
  strokeWeight(1);
  drawingContext.setLineDash([4, 4]);
  line(16, Y_TRENN, RECHTS + 20, Y_TRENN);
  drawingContext.setLineDash([]);

  // Rechnung
  reihe(Y_UEB, "Übertrag", 0, true);
  if (e.r) {
    e.r.spalten.forEach((sp, i) => {
      if (!sp.aus) return;
      noStroke();
      fill(FARBE.steuerung);
      textStyle(BOLD);
      textSize(13);
      text("1", xVon(i + 1), Y_UEB);
      textStyle(NORMAL);
    });
    reihe(Y_A, "A", a);
    reihe(Y_OP, op === "plus" ? "+ B" : "+ (−B)", e.zweite);
  } else {
    reihe(Y_A, "A", a);
    reihe(Y_OP, op === "mal2" ? "nach links" : "nach rechts", 0, true);
    pfeil(op === "mal2" ? xVon(2) : xVon(5), Y_OP, op === "mal2" ? xVon(5) : xVon(2), Y_OP, FARBE.hell, 2);
  }
  stroke(FARBE.text);
  strokeWeight(2);
  line(xVon(BITS) - SPALTE / 2, Y_LINIE, xVon(0) + SPALTE / 2, Y_LINIE);
  reihe(Y_ERG, "Ergebnis", e.ergebnis);

  // Was über den Rand fällt: 9. Bit bei Addition, hinausgeschobenes Bit beim Schieben
  let rand = null, randX = 0;
  if (e.r && e.neunte) { rand = 1; randX = xVon(BITS); }
  if (e.schieben) { rand = e.schieben.heraus; randX = op === "mal2" ? xVon(BITS) : xVon(-1); }
  if (rand !== null) {
    zeichneBit(randX, Y_ERG, D, rand);
    stroke(FARBE.falsch);
    strokeWeight(2.5);
    line(randX - 14, Y_ERG - 14, randX + 14, Y_ERG + 14);
    line(randX - 14, Y_ERG + 14, randX + 14, Y_ERG - 14);
  }

  deutung(424, 14, "ohne Vorzeichen", "0 bis 255", [a, b, e.ergebnis], e.ohne);
  deutung(424, 124, "mit Vorzeichen", "−128 bis 127", [vz(a), vz(b), vz(e.ergebnis)], e.mit);

  noStroke();
  fill(hinweis ? FARBE.falsch : FARBE.text);
  textSize(15);
  textAlign(LEFT, TOP);
  text(hinweis || unten(e), 16, 262, width - 32, 72);
  textAlign(CENTER, CENTER);
  for (let stelle = 0; stelle < BITS; stelle++) {
    klickziel(`A ${2 ** stelle}`, xVon(stelle), Y_A_EIN);
    klickziel(`B ${2 ** stelle}`, xVon(stelle), Y_B_EIN);
  }
  const urteil = (b) => (b.ok ? "stimmt" : op === "durch2" ? "falsch" : "Überlauf");
  beschreibe(
    `${OPS.find((o) => o[0] === op)[1]}: Ergebnis ${Rechnen.gruppiere(Rechnen.zuBasis(e.ergebnis, 2, BITS))}. ` +
    `Ohne Vorzeichen: ${e.ohne.rechnung}, ${urteil(e.ohne)}. Mit Vorzeichen: ${e.mit.rechnung}, ${urteil(e.mit)}.` +
    (hinweis ? ` Hinweis: ${hinweis}` : ""),
  );
}

function deutung(x, y, titel, bereich, [wa, wb, we], bewertung) {
  const b = width - x - 12, h = 102;
  stroke(FARBE.rahmen);
  strokeWeight(1);
  fill(255);
  rect(x, y, b, h, 8);
  noStroke();
  fill(FARBE.text);
  textAlign(LEFT, TOP);
  textStyle(BOLD);
  textSize(14);
  text(titel, x + 10, y + 8);
  textStyle(NORMAL);
  fill(FARBE.hell);
  textSize(12);
  text(bereich, x + 130, y + 10);
  fill(FARBE.text);
  textSize(14);
  const zeigeB = op === "plus" || op === "minus";
  text(`A = ${zt(wa)}${zeigeB ? `,  B = ${zt(wb)}` : ""}`, x + 10, y + 30);
  text(`Ergebnis-Muster = ${zt(we)}`, x + 10, y + 50);
  textStyle(BOLD);
  fill(bewertung.ok ? FARBE.richtig : FARBE.falsch);
  const status = bewertung.ok ? "✓ stimmt" : op === "durch2" ? "✗ falsch" : "✗ passt nicht: Überlauf";
  text(status, x + 10, y + 74);
  textStyle(NORMAL);
  textAlign(CENTER, CENTER);
}

function unten(e) {
  const zeilen = [];
  if (op === "minus") zeilen.push("Das Rechenwerk rechnet A + (−B). Die zweite Zeile zeigt −B: B umgedreht und 1 addiert.");
  if (op === "durch2" && !e.mit.ok) zeilen.push("Für negative Zahlen stimmt das Rechtsschieben nicht: Von links rückt eine 0 nach, und die Zahl wird positiv.");
  zeilen.push(`Ohne Vorzeichen: ${e.ohne.rechnung}.  Mit Vorzeichen: ${e.mit.rechnung}.`);
  return zeilen.join("\n");
}

function mousePressed() {
  for (let stelle = 0; stelle < BITS; stelle++) {
    const x = xVon(stelle);
    if (dist(mouseX, mouseY, x, Y_A_EIN) <= D * 0.6) { a ^= 2 ** stelle; feldA.value(""); hinweis = ""; return; }
    if (dist(mouseX, mouseY, x, Y_B_EIN) <= D * 0.6) { b ^= 2 ** stelle; feldB.value(""); hinweis = ""; return; }
  }
}
