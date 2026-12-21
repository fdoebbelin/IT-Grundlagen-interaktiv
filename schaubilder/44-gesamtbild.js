// Modul 44, Teil 6 (Gesamtbild): Subnetz-Planer. Ein Netz frei teilen und zusammenfassen.

const X0 = 20, BREITE = 600, Y_BALKEN = 36, H_BALKEN = 54, Y_TABELLE = 126, ZEILE = 19;
let netzwahl, plan;

const vonVorn = () => (plan = Rechnen.planNeu(netzwahl.wert()));
const waehle = (i) => (plan = { ...plan, gewaehlt: i, hinweis: "" });

function setup() {
  leinwand(640, 480);
  leiste();
  netzwahl = ausgangsnetz(vonVorn);
  knopf("Von vorn", vonVorn);
  leiste();
  knopf("Teilen", () => (plan = Rechnen.planTeilen(plan)));
  knopf("Zusammenfassen", () => (plan = Rechnen.planZusammen(plan)));
  knopf("nächstes Subnetz", () => waehle((plan.gewaehlt + 1) % plan.subnetze.length));
  vonVorn();
}

/** Linke Kante und Breite eines Subnetzes im Balken. */
function stueck(s) {
  const adressen = 2 ** (32 - plan.basis);
  return [X0 + ((s.netz - netzwahl.wert().netz) / adressen) * BREITE, (2 ** (32 - s.praefix) / adressen) * BREITE];
}

function draw() {
  background(FARBE.flaeche);
  klickzieleNeu();
  const t = Rechnen.adresseText, d = Rechnen.deutsch;
  const netze = plan.subnetze.map((s) => Rechnen.netzVon(s.netz, s.praefix));
  const summe = netze.reduce((z, e) => z + e.hosts, 0);

  noStroke();
  fill(FARBE.text);
  textAlign(LEFT, CENTER);
  textSize(15);
  textStyle(BOLD);
  text(`${netzwahl.wert().name}: ${netze.length === 1 ? "1 Netz" : `${netze.length} Subnetze`}, zusammen ${d(summe)} Hosts`, X0, 18);

  textAlign(CENTER, CENTER);
  netze.forEach((e) => {
    const [x, b] = stueck(e), [flaeche, schrift] = subnetzfarbe(e.praefix - plan.basis);
    stroke(FARBE.text);
    strokeWeight(1);
    fill(flaeche);
    rect(x, Y_BALKEN, b, H_BALKEN);
    klickziel(`Subnetz ${t(e.netz)}/${e.praefix}`, x + b / 2, Y_BALKEN + H_BALKEN / 2);
    if (b < 30) return;
    noStroke();
    fill(schrift);
    textSize(14);
    text(`/${e.praefix}`, x + b / 2, Y_BALKEN + H_BALKEN / 2);
  });
  const [xg, bg] = stueck(plan.subnetze[plan.gewaehlt]);
  noFill();
  stroke(FARBE.steuerung);
  strokeWeight(4);
  rect(xg, Y_BALKEN, bg, H_BALKEN);
  pfeil(xg + bg / 2, Y_BALKEN + H_BALKEN + 18, xg + bg / 2, Y_BALKEN + H_BALKEN + 4, FARBE.steuerung, 2);

  const spalten = [40, 200, 440, 620];
  noStroke();
  textSize(14);
  textStyle(NORMAL);
  fill(FARBE.hell);
  ["Subnetz", "Hosts von bis", "Broadcast", "Anzahl"].forEach((titel, i) => {
    textAlign(i === 3 ? RIGHT : LEFT, CENTER);
    text(titel, spalten[i], Y_TABELLE - 8);
  });
  netze.forEach((e, i) => {
    const y = Y_TABELLE + 14 + i * ZEILE, gewaehlt = i === plan.gewaehlt;
    fill(subnetzfarbe(e.praefix - plan.basis)[0]);
    rect(20, y - 7, 12, 14);
    fill(gewaehlt ? FARBE.steuerung : FARBE.text);
    textStyle(gewaehlt ? BOLD : NORMAL);
    textAlign(LEFT, CENTER);
    text((gewaehlt ? "▶ " : "") + `${t(e.netz)}/${e.praefix}`, spalten[0], y);
    text(`${t(e.erster)} – ${t(e.letzter)}`, spalten[1], y);
    text(t(e.broadcast), spalten[2], y);
    textAlign(RIGHT, CENTER);
    text(d(e.hosts), spalten[3], y);
  });
  textStyle(NORMAL);
  textAlign(CENTER, CENTER);
  zeichneHinweis(plan.hinweis, "Klicke im Balken auf ein Subnetz, dann teile es oder fasse es zusammen.", 452, 26);

  const g = netze[plan.gewaehlt];
  beschreibe(`${netze.length} Subnetze: ${netze.map((e) => `${t(e.netz)}/${e.praefix}`).join(", ")}. ` +
    `Gewählt: ${t(g.netz)}/${g.praefix}, Hosts ${t(g.erster)} bis ${t(g.letzter)}, Broadcast ${t(g.broadcast)}, ${d(g.hosts)} Hosts.` +
    (plan.hinweis ? ` Hinweis: ${plan.hinweis}` : ""));
}

function mousePressed() {
  if (mouseY < Y_BALKEN || mouseY > Y_BALKEN + H_BALKEN) return;
  const i = plan.subnetze.findIndex((s) => {
    const [x, b] = stueck(s);
    return mouseX >= x && mouseX < x + b;
  });
  if (i >= 0) waehle(i);
}
