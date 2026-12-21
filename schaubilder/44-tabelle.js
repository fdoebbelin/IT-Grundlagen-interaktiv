// Modul 44, Teil 4: Zeile für Zeile von Subnetz zu Subnetz.

const OBEN = 96, SPALTEN = [["Nr.", 20], ["Netzadresse", 58], ["erster Host", 262], ["letzter Host", 386], ["Broadcast", 510]];
let netzwahl, bits, ablauf;

const neu = () => ablauf.neu(2 ** bits.wert());

function setup() {
  leinwand(640, 490);
  ablauf = new Ablauf(4);
  leiste();
  netzwahl = ausgangsnetz(neu);
  bits = regler("Geborgte Bits:", 1, 4, 2, 1, neu);
}

function draw() {
  background(FARBE.flaeche);
  const { netz, praefix: n, name } = netzwahl.wert(), m = n + bits.wert(), anzahl = 2 ** bits.wert();
  const s = ablauf.schritt, t = Rechnen.adresseText;
  const { index, schritt } = Rechnen.schrittweite(netz, m);

  noStroke();
  fill(FARBE.text);
  textAlign(LEFT, CENTER);
  textSize(15);
  textStyle(BOLD);
  text(`${name} in ${anzahl} Subnetze /${m}: Schrittweite ${schritt} im ${index + 1}. Oktett`, 20, 20);

  // Balken: schon eingetragene Subnetze sind farbig
  for (let k = 0; k < anzahl; k++) {
    stroke(FARBE.text);
    strokeWeight(1);
    fill(k === s - 1 ? FARBE.steuerung : k < s ? FARBE.daten : 255);
    rect(20 + (k * 600) / anzahl, 38, 600 / anzahl, 22);
    noStroke();
    fill(k < s ? 255 : FARBE.hell);
    textAlign(CENTER, CENTER);
    textSize(13);
    text(k + 1, 20 + ((k + 0.5) * 600) / anzahl, 50);
  }

  textAlign(LEFT, CENTER);
  textSize(14);
  fill(FARBE.hell);
  for (const [titel, x] of SPALTEN) text(titel, x, 80);
  const hoehe = Math.min(44, 352 / anzahl);
  for (let k = 1; k <= anzahl; k++) {
    const y = OBEN + (k - 0.5) * hoehe;
    stroke(FARBE.rahmen);
    strokeWeight(1);
    line(20, y - hoehe / 2, 620, y - hoehe / 2);
    noStroke();
    fill(k === s ? FARBE.text : FARBE.hell);
    textStyle(k === s ? BOLD : NORMAL);
    text(k, 20, y);
    if (k > s) continue;
    const e = Rechnen.subnetz(netz, m, k);
    fill(FARBE.text);
    [`${t(e.netz)}/${m}`, t(e.erster), t(e.letzter), t(e.broadcast)].forEach((wert, i) => text(wert, SPALTEN[i + 1][1], y));
    if (k === s && k > 1) {
      pfeil(196, y - hoehe + 4, 196, y + 2, FARBE.steuerung, 2);
      noStroke();
      fill(FARBE.steuerung);
      text(`+ ${schritt}`, 206, y - hoehe / 2);
    }
  }
  textStyle(NORMAL);

  let hinweis = "Mit ▶ füllst du die nächste Zeile. Überlege vorher selbst, was dort steht.";
  if (s === 1) hinweis = "Das 1. Subnetz beginnt mit der Netzadresse des Ausgangsnetzes.";
  if (s > 1) {
    const davor = Rechnen.oktette(Rechnen.subnetz(netz, m, s - 1).netz)[index];
    const danach = davor + schritt;
    hinweis = danach > 255
      ? `${davor} + ${schritt} = 256 passt nicht in ein Oktett. Übertrag: Das ${index}. Oktett wächst um 1, das ${index + 1}. beginnt wieder bei 0.`
      : `Netzadresse: ${davor} + ${schritt} = ${danach} im ${index + 1}. Oktett. Sie folgt direkt auf die Broadcastadresse darüber.`;
  }
  zeichneHinweis("", hinweis, OBEN + anzahl * hoehe + 7);
  textAlign(CENTER, CENTER);

  let zustand = `${name} in ${anzahl} Subnetze /${m}: Schritt ${s} von ${anzahl}.`;
  if (s > 0) {
    const e = Rechnen.subnetz(netz, m, s);
    zustand += ` Subnetz ${s}: Netz ${t(e.netz)}, Hosts ${t(e.erster)} bis ${t(e.letzter)}, Broadcast ${t(e.broadcast)}.`;
  }
  beschreibe(zustand);
}
