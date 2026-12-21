// Modul 43, Teil 7 (Gesamtbild): Adresse UND Maske = Netzadresse, alles live.

const Y_ADRESSE = 50;
let feld, praefix;

function setup() {
  leinwand(640, 420);
  leiste();
  feld = adressfeld("Adresse:", "172.16.45.200");
  praefix = regler("Präfixlänge:", 8, 30, 20, 1, () => {}, (w) => `/${w}`);
}

function draw() {
  background(FARBE.flaeche);
  const n = praefix.wert(), e = Rechnen.netzVon(feld.adresse, n), t = Rechnen.adresseText;
  const { art } = Rechnen.adressart(feld.adresse);
  zeichneAnteile(16, n);
  zeichneAdressreihe(Y_ADRESSE, "Adresse", e.adresse, { praefix: n, klickbar: true });
  zeichneAdressreihe(112, "UND Maske", e.maske, { praefix: n });
  zeichneAdressreihe(174, "= Netz", e.netz, { praefix: n });
  zeichneGrenze(n, Y_ADRESSE, 112, 174);

  const zeilen = [
    ["Netzadresse", `${t(e.netz)}/${n}`], ["Subnetzmaske", t(e.maske)],
    ["Hosts", `${t(e.erster)} bis ${t(e.letzter)}`], ["Broadcastadresse", t(e.broadcast)],
    ["Zahl der Hosts", `2${hoch(e.hostbits)} − 2 = ${Rechnen.deutsch(e.hosts)}`], ["Art der Adresse", art],
  ];
  kasten(16, 220, 608, 142, "", FARBE.ergebnis);
  noStroke();
  textAlign(LEFT, CENTER);
  textSize(15);
  zeilen.forEach(([name, wert], i) => {
    fill(FARBE.hell);
    text(name, 30, 236 + i * 22);
    fill(FARBE.text);
    textStyle(BOLD);
    text(wert, 190, 236 + i * 22);
    textStyle(NORMAL);
  });
  textAlign(CENTER, CENTER);
  const normal = e.rolle
    ? `${t(e.adresse)} ist die ${e.rolle}. Kein Gerät darf sie bekommen.`
    : "Klicke auf ein Bit der Adresse, um es umzuschalten.";
  zeichneHinweis(feld.hinweis, normal, 374);
  beschreibe(`${Rechnen.netzText(e)} Maske ${t(e.maske)}. Art: ${art}.` + (feld.hinweis ? ` Hinweis: ${feld.hinweis}` : ""));
}

function mousePressed() {
  const stelle = adressbitBei(mouseX, mouseY, Y_ADRESSE);
  if (stelle >= 0) feld.kippe(stelle);
}
