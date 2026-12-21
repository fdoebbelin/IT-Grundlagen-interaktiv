// Modul 24, Teil 5: Gesamtbild. Der Kleine Klaus mit fünf Programmen,
// eigenen Zahlen und dem Speicher als Befehle oder als Bitmuster.

const NAMEN = ["addieren", "subtrahieren", "groesser", "deckel", "malnehmen"];
const einstellung = { programm: "addieren", a: 7, b: 5, schritte: "phasen", speicher: "text" };
let zustaende, ablauf;

const programm = () => Rechnen.KLAUS[einstellung.programm];

function rechne() {
  const p = programm();
  zustaende = Rechnen.klausLauf(p, { [p.a]: einstellung.a, [p.b]: einstellung.b }).zustaende;
  if (einstellung.schritte === "befehle") zustaende = zustaende.filter((z) => z.phase === "start" || z.phase === "ausfuehren");
  if (ablauf) ablauf.neu(zustaende.length - 1);
}

function setup() {
  leinwand(640, 400);
  rechne();
  ablauf = new Ablauf(zustaende.length - 1);
  const stelleEin = (name) => (w) => { einstellung[name] = w; rechne(); };
  leiste();
  auswahl("Programm:", NAMEN.map((n) => [n, Rechnen.KLAUS[n].titel]), stelleEin("programm"));
  knopf("ans Ende", () => { ablauf.anhalten(); ablauf.geheZu(ablauf.anzahl); });
  leiste();
  regler("a:", 0, 255, einstellung.a, 1, stelleEin("a"));
  regler("b:", 0, 255, einstellung.b, 1, stelleEin("b"));
  leiste();
  auswahl("Schritte:", [["phasen", "Phase für Phase"], ["befehle", "Befehl für Befehl"]], stelleEin("schritte"));
  auswahl("Speicher:", [["text", "als Befehle"], ["bits", "als Bitmuster"]], (w) => { einstellung.speicher = w; });
}

function erklaerung(z) {
  const p = programm();
  if (z.phase === "start") return "Das Programm liegt im Speicher, alle Register stehen auf 0. Drücke ▶.";
  const davor = einstellung.schritte === "befehle" ? (z.befehl.op ? Rechnen.befehlText(z.befehl) : "?") : Rechnen.PHASEN[z.phase];
  const ergebnis = z.ende ? ` Ergebnis: ${p.namen[p.ergebnis]} = ${z.speicher[p.ergebnis]}.` : "";
  return `${davor}: ${Rechnen.klausText(z, p.namen)}${ergebnis}`;
}

function draw() {
  background(FARBE.flaeche);
  const z = zustaende[ablauf.schritt];
  zeichneKlaus(z, programm(), einstellung.speicher === "bits");
  noStroke();
  fill(FARBE.text);
  textSize(15);
  textAlign(LEFT, TOP);
  text(erklaerung(z), 16, 324, 608, 66);
  textAlign(CENTER, CENTER);
  beschreibe(
    `${programm().titel}, a = ${einstellung.a}, b = ${einstellung.b}: ${einstellung.schritte === "befehle" ? "Befehl" : "Schritt"} ` +
      `${ablauf.schritt} von ${ablauf.anzahl}. ${erklaerung(z)}`,
  );
}
