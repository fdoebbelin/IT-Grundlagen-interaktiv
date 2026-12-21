// Modul 44, Teil 3: Subnetze beginnen bei Vielfachen der Schrittweite 256 − Maskenoktett.

const X0 = 34, EINHEIT = 572 / 256, Y_STRAHL = 214, H_STRAHL = 30;
let feld, praefix;

function setup() {
  leinwand(640, 390);
  leiste();
  feld = adressfeld("Adresse:", "192.168.10.77");
  praefix = regler("Präfixlänge:", 9, 30, 26, 1, () => {}, (w) => `/${w}`);
}

function draw() {
  background(FARBE.flaeche);
  const n = praefix.wert(), e = Rechnen.schrittweite(feld.adresse, n), netz = Rechnen.netzVon(feld.adresse, n);
  const { schritt, von, bis, oktett } = e, t = Rechnen.adresseText;
  const x = (z) => X0 + z * EINHEIT;

  zeichneAnteile(16, n);
  zeichneAdressreihe(50, "Adresse", feld.adresse, { praefix: n });
  zeichneAdressreihe(112, "Maske", netz.maske, { praefix: n });
  zeichneGrenze(n, 50, 112);
  noFill();
  stroke(FARBE.steuerung);
  strokeWeight(3);
  rect(adressbitX(e.index * 8) - 3, 27, 8 * 16 + 6, 118, 6);

  // Zahlenstrahl von 0 bis 255
  for (let z = 0; z < 256; z += schritt) {
    stroke(FARBE.rahmen);
    strokeWeight(schritt >= 4 ? 1 : 0);
    fill(255);
    if (schritt >= 4) rect(x(z), Y_STRAHL, schritt * EINHEIT, H_STRAHL);
  }
  if (schritt < 4) {
    stroke(FARBE.rahmen);
    strokeWeight(1);
    fill(255);
    rect(x(0), Y_STRAHL, 256 * EINHEIT, H_STRAHL);
  }
  noStroke();
  fill(FARBE.daten);
  rect(x(von), Y_STRAHL, Math.max(3, schritt * EINHEIT), H_STRAHL);
  fill(FARBE.hell);
  textSize(12);
  const abstand = Math.max(schritt, 16);
  for (let z = 0; z < 256; z += abstand) text(z, x(z) + (z ? 0 : 3), Y_STRAHL + H_STRAHL + 11);
  fill(FARBE.daten);
  textStyle(BOLD);
  textSize(15);
  const bereich = schritt === 1 ? `${von}` : `${von} bis ${bis}`;
  const mitte = constrain(x(von + schritt / 2), 60, 580);
  text(bereich, mitte, Y_STRAHL + H_STRAHL + 32);

  // die eigene Adresse
  const xa = x(oktett + 0.5);
  pfeil(xa, Y_STRAHL - 24, xa, Y_STRAHL - 2, FARBE.text, 2);
  noStroke();
  fill(FARBE.text);
  textStyle(NORMAL);
  const rechts = oktett > 128;
  textAlign(rechts ? RIGHT : LEFT, CENTER);
  text(`Adresse: ${oktett}`, xa + (rechts ? -10 : 10), Y_STRAHL - 16);

  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  text(`Schrittweite im ${e.index + 1}. Oktett: 256 − ${e.maskenoktett} = ${schritt}`, 16, 302);
  textStyle(NORMAL);
  const weiter = e.index < 3 ? ", die Oktette rechts davon werden 0" : "";
  text(`Größtes Vielfaches von ${schritt}, das nicht über ${oktett} liegt: ${von}${weiter}.`, 16, 326);
  textAlign(CENTER, CENTER);
  zeichneHinweis(feld.hinweis, `Netzadresse: ${t(netz.netz)}/${n}`, 342);

  beschreibe(`${t(feld.adresse)}/${n}: Oktett ${e.index + 1}, Schrittweite 256 − ${e.maskenoktett} = ${schritt}. ${oktett} liegt in ${von} bis ${bis}. Netz ${t(netz.netz)}.` + (feld.hinweis ? ` Hinweis: ${feld.hinweis}` : ""));
}
