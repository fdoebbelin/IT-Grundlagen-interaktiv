// Modul 43, Teil 2: Die Maske zieht die Grenze zwischen Netz- und Hostanteil.
// /n zählt ihre Einsen.

const ADRESSE = Rechnen.liesAdresse("192.168.10.77").adresse;
let praefix;

function setup() {
  leinwand(640, 270);
  leiste();
  praefix = regler("Präfixlänge:", 8, 30, 24, 1, () => {}, (w) => `/${w}`);
}

function draw() {
  background(FARBE.flaeche);
  const n = praefix.wert(), h = 32 - n;
  const maske = Rechnen.subnetzmaske(n);
  const adresse = Rechnen.adresseText(ADRESSE), maskeText = Rechnen.adresseText(maske);
  zeichneAnteile(18, n);
  zeichneAdressreihe(56, "Adresse", ADRESSE, { praefix: n });
  zeichneAdressreihe(122, "Maske", maske, { praefix: n });
  zeichneGrenze(n, 56, 122);

  const lage = n % 8 === 0
    ? `Die Grenze liegt zwischen dem ${n / 8}. und dem ${n / 8 + 1}. Oktett.`
    : `Die Grenze liegt mitten im ${Math.floor(n / 8) + 1}. Oktett: ${n % 8} Netzbits, ${8 - (n % 8)} Hostbits.`;
  noStroke();
  fill(FARBE.text);
  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textSize(18);
  text(`${adresse}/${n}`, 16, 186);
  text(`Maske ${maskeText}`, 250, 186);
  textStyle(NORMAL);
  textSize(15);
  text(`Die Maske beginnt mit ${n} Einsen, danach kommen ${h} Nullen.`, 16, 216);
  text(lage, 16, 242);
  beschreibe(`${adresse}/${n}: Maske ${maskeText} = ${Rechnen.adresseMuster(maske)}. ${n} Netzbits, ${h} Hostbits.`);
}
