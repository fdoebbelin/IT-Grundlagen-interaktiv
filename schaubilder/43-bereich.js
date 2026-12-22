// Modul 43, Teil 4: vom Anfang bis zum Ende eines Netzes.
// Hostbits alle 0: Netzadresse. Hostbits alle 1: Broadcastadresse. Dazwischen die Hosts.

const LINKS = 40, RECHTS = 600, Y_BALKEN = 250;
let feld, praefix;

function setup() {
  leinwand(640, 410);
  leiste();
  feld = adressfeld("Adresse:", "192.168.10.77");
  praefix = regler("Präfixlänge:", 8, 30, 24, 1, () => {}, (w) => `/${w}`);
}

function draw() {
  background(FARBE.flaeche);
  const n = praefix.wert(), e = Rechnen.netzVon(feld.adresse, n), t = Rechnen.adresseText;
  zeichneAnteile(16, n);
  zeichneAdressreihe(50, "Netz", e.netz, { praefix: n });
  zeichneAdressreihe(112, "Adresse", e.adresse, { praefix: n });
  zeichneAdressreihe(174, "Broadcast", e.broadcast, { praefix: n });
  zeichneGrenze(n, 50, 112, 174);

  // Balken: links die Netzadresse, rechts die Broadcastadresse, dazwischen die Hosts
  noStroke();
  fill(FARBE.daten);
  rect(LINKS, Y_BALKEN, RECHTS - LINKS, 26);
  fill(FARBE.adresse);
  rect(LINKS - 10, Y_BALKEN, 14, 26);
  fill(FARBE.steuerung);
  rect(RECHTS - 4, Y_BALKEN, 14, 26);
  fill(255);
  textSize(14);
  textStyle(BOLD);
  text(`${Rechnen.deutsch(e.hosts)} Hostadressen`, 320, Y_BALKEN + 14);
  const anteil = (e.adresse - e.netz) / (e.broadcast - e.netz);
  const x = LINKS + anteil * (RECHTS - LINKS);
  pfeil(x, Y_BALKEN - 22, x, Y_BALKEN - 2, FARBE.text, 2);
  noStroke();
  fill(FARBE.text);
  textAlign(anteil > 0.5 ? RIGHT : LEFT, CENTER);
  text(t(e.adresse), x + (anteil > 0.5 ? -10 : 10), Y_BALKEN - 14);

  beschrifte(30, LEFT, "Netzadresse", e.netz, `alle ${e.hostbits} Hostbits (blau) sind 0`);
  beschrifte(320, CENTER, "Hosts", null, `${t(e.erster)}\nbis ${t(e.letzter)}`);
  beschrifte(610, RIGHT, "Broadcastadresse", e.broadcast, `alle ${e.hostbits} Hostbits (blau) sind 1`);

  const normal = e.rolle
    ? `${t(e.adresse)} ist die ${e.rolle}. Kein Gerät darf sie bekommen.`
    : `${t(e.adresse)} ist eine gewöhnliche Hostadresse in diesem Netz.`;
  zeichneHinweis(feld.hinweis, normal, 362);
  beschreibe(Rechnen.netzText(e) + (feld.hinweis ? ` Hinweis: ${feld.hinweis}` : ""));
}

function beschrifte(x, ausrichtung, name, adresse, zusatz) {
  textAlign(ausrichtung, TOP);
  fill(FARBE.text);
  textStyle(BOLD);
  textSize(14);
  text(name, x, Y_BALKEN + 34);
  textStyle(NORMAL);
  if (adresse !== null) text(Rechnen.adresseText(adresse), x, Y_BALKEN + 53);
  if (adresse !== null) fill(FARBE.hell);
  text(zusatz, x, Y_BALKEN + (adresse === null ? 53 : 72));
  textAlign(CENTER, CENTER);
}
