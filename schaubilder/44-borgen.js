// Modul 44, Teil 1: Hostbits werden zu Netzbits. Das Muster der geborgten Bits
// ist die Nummer des Subnetzes.

const Y_VORHER = 50, Y_NACHHER = 122, Y_BALKEN = 196;
let netzwahl, geborgteBits, muster = 0;

function setup() {
  leinwand(640, 350);
  leiste();
  netzwahl = ausgangsnetz(() => (muster = 0));
  geborgteBits = regler("Geborgte Bits:", 0, 6, 2, 1, () => (muster = 0));
}

function draw() {
  background(FARBE.flaeche);
  klickzieleNeu();
  const { netz, praefix: n, name } = netzwahl.wert(), b = geborgteBits.wert(), neu = n + b;
  const anzahl = 2 ** b, e = Rechnen.subnetz(netz, neu, muster + 1), t = Rechnen.adresseText;

  zeichneAnteile(16, n);
  zeichneAdressreihe(Y_VORHER, `vorher /${n}`, netz, { praefix: n });
  zeichneAdressreihe(Y_NACHHER, `Subnetz /${neu}`, e.netz, { praefix: n, geborgt: b, klickbar: b > 0 });
  zeichneGrenze(n, Y_VORHER, Y_NACHHER);
  if (b) {
    zeichneGrenze(neu, Y_NACHHER);
    noStroke();
    fill(FARBE.steuerung);
    textSize(14);
    textStyle(BOLD);
    text(`geborgt: ${b} Bit`, (adressgrenzeX(n) + adressgrenzeX(neu)) / 2, Y_NACHHER + 41);
    textStyle(NORMAL);
  }

  // Balken: das Ausgangsnetz in gleich große Stücke geteilt
  const stueck = 600 / anzahl;
  for (let k = 0; k < anzahl; k++) {
    const gewaehlt = k === muster;
    stroke(FARBE.text);
    strokeWeight(1);
    fill(gewaehlt ? FARBE.steuerung : 255);
    rect(20 + k * stueck, Y_BALKEN, stueck, 34);
    if (stueck < 26) continue;
    noStroke();
    fill(gewaehlt ? 255 : FARBE.text);
    textSize(14);
    text(k + 1, 20 + (k + 0.5) * stueck, Y_BALKEN + 18);
  }

  noStroke();
  fill(FARBE.text);
  textAlign(LEFT, CENTER);
  textSize(15);
  textStyle(BOLD);
  text(b ? `2${hoch(b)} = ${anzahl} Subnetze, je 2${hoch(e.hostbits)} − 2 = ${Rechnen.deutsch(e.hosts)} Hosts` : `Nichts geteilt: ein Netz mit ${Rechnen.deutsch(e.hosts)} Hosts`, 20, 254);
  textStyle(NORMAL);
  text(b ? `Gewählt: Muster ${Rechnen.zuBasis(muster, 2, b)} = ${muster}, also das ${muster + 1}. Subnetz: ${t(e.netz)}/${neu}` : `Gewählt: ${name}`, 20, 280);
  text(`von ${t(e.netz)} bis ${t(e.broadcast)}`, 20, 304);
  fill(FARBE.hell);
  textSize(14);
  text(b ? "Klicke auf ein geborgtes Bit, um ein anderes Subnetz zu wählen." : "Borge mit dem Regler Bits, um das Netz zu teilen.", 20, 330);
  textAlign(CENTER, CENTER);

  beschreibe(`${name}, ${b} geborgte Bits: ${anzahl} Subnetze /${neu} mit je ${Rechnen.deutsch(e.hosts)} Hosts. Gewählt: ${muster + 1}. Subnetz ${t(e.netz)}/${neu}.`);
}

function mousePressed() {
  const stelle = adressbitBei(mouseX, mouseY, Y_NACHHER), n = netzwahl.wert().praefix, b = geborgteBits.wert();
  if (stelle >= n && stelle < n + b) muster ^= 2 ** (n + b - 1 - stelle);
}
