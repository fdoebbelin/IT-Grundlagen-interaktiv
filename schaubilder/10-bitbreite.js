// Modul 10, Teil 5: Wie viele verschiedene Werte passen in n Bit?

const BEISPIELE = [
  { n: 1, wofuer: "an oder aus, ja oder nein" },
  { n: 4, wofuer: "eine Hexadezimalziffer (Modul 11)" },
  { n: 8, wofuer: "ein Byte, ein Farbkanal (0 bis 255)" },
  { n: 10, wofuer: "1024: wie ein Kibibyte (Modul 13)" },
  { n: 16, wofuer: "Portnummern (Modul 47)" },
  { n: 24, wofuer: "Farben aus Rot, Grün und Blau" },
  { n: 32, wofuer: "IPv4-Adressen (Modul 43)" },
];

let n = 3;

function setup() {
  leinwand(640, 420);
  leiste();
  const r = regler("Anzahl Bit n:", 1, 32, n, 1, (w) => (n = w));
  knopf("−", () => r.setze(Math.max(1, n - 1)));
  knopf("+", () => r.setze(Math.min(32, n + 1)));
}

function draw() {
  background(FARBE.flaeche);

  // n Bitkästchen
  const g = Math.min(26, (width - 60) / n - 2);
  const links = width / 2 - (n * (g + 2)) / 2;
  stroke(FARBE.hell);
  fill(255);
  for (let i = 0; i < n; i++) rect(links + i * (g + 2), 18, g, g, 3);

  noStroke();
  fill(FARBE.text);
  textStyle(BOLD);
  textSize(24);
  const anzahl = 2 ** n;
  text(`2${hoch(n)} = ${Rechnen.deutsch(anzahl)} verschiedene Bitmuster`, width / 2, 76);
  textStyle(NORMAL);
  textSize(17);
  text(`Damit lassen sich die Zahlen 0 bis 2${hoch(n)} − 1 = ${Rechnen.deutsch(anzahl - 1)} darstellen.`, width / 2, 108);

  // Links: alle Muster, solange sie hineinpassen
  const top = 142;
  kasten(14, top, 300, 264, n <= 5 ? "Alle Bitmuster" : "Zu viele, um alle zu zeigen");
  if (n <= 5) {
    const spalten = n <= 3 ? 1 : n === 4 ? 2 : 4;
    const proSpalte = anzahl / spalten;
    const zeilenH = Math.min(28, 214 / proSpalte);
    textSize(n === 5 ? 15 : 16);
    for (let z = 0; z < anzahl; z++) {
      const sp = Math.floor(z / proSpalte), zeile = z % proSpalte;
      const x = 14 + (300 / spalten) * (sp + 0.5);
      const y = top + 46 + zeile * zeilenH;
      fill(FARBE.text);
      const muster = Rechnen.zuBasis(z, 2, n);
      text(n <= 4 ? `${muster}  =  ${z}` : muster, x, y);
    }
  } else {
    fill(FARBE.text);
    textSize(15);
    text(
      `Jedes weitere Bit verdoppelt die Anzahl: Jedes bisherige Muster gibt es einmal mit 0 und einmal mit 1 davor.\n\n` +
        `${n - 1} Bit: ${Rechnen.deutsch(2 ** (n - 1))} Muster\n${n} Bit: ${Rechnen.deutsch(2 ** (n - 1))} · 2 = ${Rechnen.deutsch(anzahl)} Muster`,
      30, top + 40, 268, 210,
    );
  }

  // Rechts: wofür man so viele Bit braucht
  kasten(326, top, 300, 264, "Wo kommt das vor?");
  textAlign(LEFT, CENTER);
  for (let i = 0; i < BEISPIELE.length; i++) {
    const b = BEISPIELE[i];
    const y = top + 50 + i * 31;
    noStroke();
    if (b.n === n) {
      fill(242, 183, 5, 110);
      rect(332, y - 14, 288, 28, 5);
    }
    fill(FARBE.text);
    textStyle(BOLD);
    textSize(14);
    text(`${b.n} Bit`, 340, y);
    textStyle(NORMAL);
    textSize(13);
    text(b.wofuer, 392, y);
  }
  textAlign(CENTER, CENTER);
  beschreibe(`${n} Bit: ${Rechnen.deutsch(anzahl)} Bitmuster, Zahlen 0 bis ${Rechnen.deutsch(anzahl - 1)}.`);
}
