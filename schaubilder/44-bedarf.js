// Modul 44, Teil 2: Subnetze und Hosts teilen sich die Hostbits des Ausgangsnetzes.

let netzwahl, subnetze, hosts;

/** Zahlenfeld, das den letzten gültigen Wert behält. */
function zahlenfeld(beschriftung, start, hoechstens) {
  const f = { wert: start, hinweis: "" };
  eingabefeld(beschriftung, {
    breite: 7,
    platzhalter: String(start),
    beiEingabe: (text) => {
      const z = Rechnen.liesGanzzahl(text), gueltig = z >= 1 && z <= hoechstens;
      f.hinweis = gueltig || text.trim() === "" ? "" : `${beschriftung} Bitte eine ganze Zahl von 1 bis ${Rechnen.deutsch(hoechstens)} eingeben.`;
      if (gueltig) f.wert = z;
    },
  }).value(String(start));
  return f;
}

function setup() {
  leinwand(640, 330);
  leiste();
  netzwahl = ausgangsnetz();
  subnetze = zahlenfeld("Subnetze:", 5, 65536);
  hosts = zahlenfeld("Hosts je Subnetz:", 25, 65534);
}

function draw() {
  background(FARBE.flaeche);
  const { praefix: n, name } = netzwahl.wert(), d = Rechnen.deutsch;
  const e = Rechnen.bedarf(n, subnetze.wert, hosts.wert), { b, h, vorhanden, frei } = e;

  noStroke();
  fill(FARBE.text);
  textAlign(LEFT, CENTER);
  textSize(15);
  textStyle(BOLD);
  text(`${name} hat 32 − ${n} = ${vorhanden} Hostbits zu vergeben.`, 16, 20);
  textStyle(NORMAL);
  textAlign(CENTER, CENTER);

  // Kästchen: links die Bits für die Subnetze, rechts die für die Hosts
  const plaetze = Math.max(vorhanden, b + h), breite = Math.min(48, 600 / plaetze);
  const x0 = 320 - (plaetze * breite) / 2, y = 84, hoehe = 40;
  for (let i = 0; i < plaetze; i++) {
    const art = i < b ? "S" : i >= plaetze - h ? "H" : "";
    const fehlt = i >= vorhanden;
    stroke(fehlt ? FARBE.falsch : FARBE.rahmen);
    strokeWeight(fehlt ? 3 : 1);
    fill(art === "S" ? FARBE.steuerung : art === "H" ? FARBE.daten : 255);
    rect(x0 + i * breite + 2, y, breite - 4, hoehe, 4);
    noStroke();
    fill(art ? 255 : FARBE.hell);
    textStyle(BOLD);
    textSize(breite > 24 ? 16 : 12);
    text(art || "–", x0 + (i + 0.5) * breite, y + hoehe / 2 + 1);
  }
  textSize(14);
  const klammer = (von, bis, oben, farbe, beschriftung) => {
    if (bis <= von) return;
    const links = x0 + von * breite + 2, rechts = x0 + bis * breite - 2, yk = oben ? y - 8 : y + hoehe + 8;
    stroke(farbe);
    strokeWeight(3);
    line(links, yk, rechts, yk);
    noStroke();
    fill(farbe);
    const halb = textWidth(beschriftung) / 2;
    text(beschriftung, constrain((links + rechts) / 2, 12 + halb, 628 - halb), yk + (oben ? -14 : 14));
  };
  klammer(0, b, true, FARBE.steuerung, `Subnetze: ${b} Bit`);
  klammer(plaetze - h, plaetze, true, FARBE.daten, `Hosts: ${h} Bit`);
  if (frei > 0) klammer(b, plaetze - h, false, FARBE.hell, `frei: ${frei} Bit`);
  if (frei < 0) klammer(vorhanden, plaetze, false, FARBE.falsch, `fehlt: ${-frei} Bit`);
  textStyle(NORMAL);

  textAlign(LEFT, CENTER);
  textSize(15);
  fill(FARBE.text);
  const kleiner = b ? `, denn 2${hoch(b - 1)} = ${d(2 ** (b - 1))} reicht nicht` : "";
  text(`${d(subnetze.wert)} ${subnetze.wert === 1 ? "Subnetz" : "Subnetze"}: 2${hoch(b)} = ${d(2 ** b)}, also ${b} Bit${kleiner}.`, 16, 180);
  const zuKlein = h > 2 ? `, denn 2${hoch(h - 1)} − 2 = ${d(2 ** (h - 1) - 2)} reicht nicht` : "";
  text(`${d(hosts.wert)} ${hosts.wert === 1 ? "Host" : "Hosts"}: 2${hoch(h)} − 2 = ${d(2 ** h - 2)}, also ${h} Bit${zuKlein}.`, 16, 206);
  textStyle(BOLD);
  fill(frei < 0 ? FARBE.falsch : FARBE.richtig);
  const summe = `${b} + ${h} = ${b + h} von ${vorhanden} Bit`;
  text(
    frei < 0 ? `Passt nicht: ${summe}, ${-frei === 1 ? "1 Bit fehlt" : `${-frei} Bits fehlen`}.`
      : frei === 0 ? `Passt genau: ${summe}. Neue Präfixlänge /${e.von}.`
        : `Passt: ${summe}. Möglich ist /${e.von} (mehr Hosts) bis /${e.bis} (mehr Subnetze).`, 16, 238);
  textStyle(NORMAL);
  textAlign(CENTER, CENTER);

  const hinweis = [subnetze.hinweis, hosts.hinweis].filter(Boolean).join(" ");
  zeichneHinweis(hinweis, "Die Zahl der Hosts enthält den Router schon.", 268);
  beschreibe(`${name}: ${d(subnetze.wert)} Subnetze brauchen ${b} Bits, ${d(hosts.wert)} Hosts brauchen ${h} Bits, vorhanden ${vorhanden}. ${e.urteil}` + (hinweis ? ` Hinweis: ${hinweis}` : ""));
}
