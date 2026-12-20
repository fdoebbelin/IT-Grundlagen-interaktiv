// Modul 10, Teil 6: Umrechner dezimal ↔ binär mit 16 Bitlampen.
// Alle drei Wege führen zum selben Wert: Lampen anklicken, Dezimalzahl
// eintippen oder Bitmuster eintippen.

const BITS = 16;
const MAX = 2 ** BITS - 1;

let reihe, feldDez, feldBin;
let hinweis = "";

function setup() {
  leinwand(640, 300);
  reihe = new Bitreihe({ x: 28, y: 70, anzahl: BITS, abstand: 39, groesse: 28, schrift: 11, wert: 2026, beiAenderung: () => felderNachziehen() });
  leiste();
  feldDez = eingabefeld("Dezimal:", { breite: 7, beiEingabe: (t) => {
    const z = Rechnen.vonBasis(t.replace(/\./g, ""), 10);
    hinweis = Number.isNaN(z) || z > MAX ? `Bitte eine ganze Zahl von 0 bis ${Rechnen.deutsch(MAX)} eingeben.` : "";
    if (!hinweis) { reihe.wert = z; feldBin.value(Rechnen.gruppiere(Rechnen.zuBasis(z, 2))); }
  } });
  feldBin = eingabefeld("Binär:", { breite: 22, beiEingabe: (t) => {
    const z = Rechnen.vonBasis(t, 2);
    const ziffern = t.replace(/[\s_.]/g, "").length;
    hinweis = Number.isNaN(z) ? "Ein Bitmuster besteht nur aus 0 und 1." : ziffern > BITS && z > MAX ? `Höchstens ${BITS} Bit.` : "";
    if (!hinweis) { reihe.wert = z; feldDez.value(String(z)); }
  } });
  leiste();
  knopf("Zufallszahl", () => reihe.setze(Math.floor(Math.random() * (MAX + 1))));
  knopf("Alle aus", () => reihe.setze(0));
  felderNachziehen();
}

function felderNachziehen() {
  if (!feldDez) return;
  hinweis = "";
  feldDez.value(String(reihe.wert));
  feldBin.value(Rechnen.gruppiere(Rechnen.zuBasis(reihe.wert, 2)));
}

function draw() {
  background(FARBE.flaeche);
  reihe.zeichne();

  const z = reihe.wert;
  noStroke();
  fill(FARBE.text);
  textStyle(BOLD);
  textSize(19);
  text(`${Rechnen.gruppiere(Rechnen.zuBasis(z, 2, BITS))}${tief(2)}  =  ${Rechnen.deutsch(z)}${tief(10)}`, width / 2, 140);

  textStyle(NORMAL);
  textSize(15);
  const summanden = Rechnen.zerlegung(z, 2).filter((t) => t.ziffer).map((t) => Rechnen.deutsch(t.stellenwert));
  const zeile = summanden.length > 1 ? `${summanden.join(" + ")} = ${Rechnen.deutsch(z)}` : `Nur ein Bit leuchtet: ${Rechnen.deutsch(z)}`;
  text(z === 0 ? "Kein Bit leuchtet: 0" : zeile, 20, 160, width - 40, 56);

  fill(FARBE.hell);
  text(`Ohne führende Nullen sind es ${Rechnen.zuBasis(z, 2).length} Bit. ${BITS} Bit reichen bis ${Rechnen.deutsch(MAX)}.`, width / 2, 236);

  if (hinweis) {
    fill(FARBE.falsch);
    textStyle(BOLD);
    text(hinweis, width / 2, 270);
  }
  beschreibe(`Bitmuster ${Rechnen.gruppiere(Rechnen.zuBasis(z, 2, BITS))} = ${z}.` + (hinweis ? ` Hinweis: ${hinweis}` : ""));
}

function mousePressed() {
  reihe.klick(mouseX, mouseY);
}
