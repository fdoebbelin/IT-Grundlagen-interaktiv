// Modul 44, Teil 5: vier verschieden große Subnetze, größtes zuerst oder wie in der Liste.

const NETZ = Rechnen.AUSGANGSNETZE[0], X0 = 20, EINHEIT = 600 / 256, Y_BALKEN = 34, H_BALKEN = 46;
const START = [["Verwaltung", 20], ["Büro", 100], ["Routerverbindung", 2], ["Werkstatt", 50]];
let felder, reihenfolge, ablauf;

const neu = () => ablauf.neu(4);

function setup() {
  leinwand(640, 366);
  ablauf = new Ablauf(4);
  leiste();
  felder = START.map(([name, hosts]) => ({ name, regler: regler(`${name}:`, 2, 126, hosts, 1, neu) }));
  leiste();
  reihenfolge = auswahl("Reihenfolge:", [["groesste", "größtes zuerst"], ["liste", "wie in der Liste"]], neu);
}

function draw() {
  background(FARBE.flaeche);
  const s = ablauf.schritt, t = Rechnen.adresseText;
  const plan = Rechnen.vlsm(NETZ.netz, NETZ.praefix, felder.map((f) => ({ name: f.name, hosts: f.regler.wert() })), reihenfolge.wert() === "groesste");
  const x = (z) => X0 + z * EINHEIT;

  noStroke();
  fill(FARBE.text);
  textAlign(LEFT, CENTER);
  textSize(15);
  textStyle(BOLD);
  text(`Ausgangsnetz ${NETZ.name}: 256 Adressen`, 16, 16);
  stroke(FARBE.text);
  strokeWeight(1);
  fill(255);
  rect(X0, Y_BALKEN, 600, H_BALKEN);
  plan.slice(0, s).forEach((e, i) => {
    if (e.netz === null) return;
    const [flaeche, schrift] = subnetzfarbe(e.praefix - NETZ.praefix);
    const breite = e.groesse * EINHEIT, mitte = x(e.start) + breite / 2;
    stroke(i === s - 1 ? FARBE.steuerung : FARBE.text);
    strokeWeight(i === s - 1 ? 3 : 1);
    fill(flaeche);
    rect(x(e.start), Y_BALKEN, breite, H_BALKEN);
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(13);
    fill(schrift);
    text(breite > 70 ? `${e.name}\n/${e.praefix}` : breite > 16 ? i + 1 : "", mitte, Y_BALKEN + H_BALKEN / 2);
    if (breite <= 16) {
      fill(FARBE.text);
      text(i + 1, mitte, Y_BALKEN - 9);
    }
  });
  textStyle(NORMAL);
  fill(FARBE.hell);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(12);
  for (let z = 0; z <= 256; z += 32) text(z === 256 ? 255 : z, x(z), Y_BALKEN + H_BALKEN + 12);

  // Tabelle in der Reihenfolge der Vergabe
  const spalten = [20, 48, 196, 284, 430];
  textAlign(LEFT, CENTER);
  textSize(14);
  ["Nr.", "Bereich", "Bedarf", "Größe", "Subnetz"].forEach((titel, i) => text(titel, spalten[i], 120));
  plan.forEach((e, i) => {
    const y = 146 + i * 28;
    stroke(FARBE.rahmen);
    strokeWeight(1);
    line(20, y - 14, 620, y - 14);
    noStroke();
    textStyle(i === s - 1 ? BOLD : NORMAL);
    fill(FARBE.text);
    text(i + 1, spalten[0], y);
    text(e.name, spalten[1], y);
    text(`${e.hosts} Hosts`, spalten[2], y);
    text(`${e.groesse} Adressen (/${e.praefix})`, spalten[3], y);
    if (i >= s) fill(FARBE.hell);
    else if (e.netz === null) fill(FARBE.falsch);
    text(i >= s ? "…" : e.netz === null ? "kein Platz" : `${t(e.netz)}/${e.praefix}`, spalten[4], y);
  });
  textStyle(NORMAL);

  const belegt = plan.slice(0, s).reduce((summe, e) => summe + (e.netz === null ? 0 : e.groesse), 0);
  const gebraucht = plan.reduce((summe, e) => summe + e.groesse, 0);
  fill(FARBE.text);
  textSize(15);
  text(`Gebraucht: ${gebraucht} Adressen. Vergeben: ${belegt} von 256.`, 16, 264);
  let hinweis = "Mit ▶ bekommt der nächste Bereich sein Subnetz.";
  if (s > 0) {
    const e = plan[s - 1];
    hinweis = `${e.name}: ${e.hosts} Hosts + 2 = ${e.hosts + 2}, aufgerundet ${e.groesse} Adressen. `;
    if (e.netz !== null) {
      hinweis += `Das erste Vielfache von ${e.groesse} ab ${e.ab} ist ${e.start}.`;
      if (e.start > e.ab) hinweis += ` Von ${e.ab} bis ${e.start - 1} bleibt eine Lücke.`;
    } else {
      hinweis += e.ab >= 256
        ? "Das letzte vergebene Subnetz reicht schon bis 255."
        : `Das nächste Vielfache von ${e.groesse} ab ${e.ab} ist ${e.start}, dort reicht der Platz nicht.`;
    }
  }
  zeichneHinweis("", hinweis, 288, 70);
  textAlign(CENTER, CENTER);

  beschreibe(`Schritt ${s} von 4.` + plan.slice(0, s).map((e) => (e.netz === null ? ` ${e.name}: kein Platz.` : ` ${e.name}: ${t(e.netz)}/${e.praefix}.`)).join(""));
}
