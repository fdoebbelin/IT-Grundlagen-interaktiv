// Modul 24, Teil 4: Eine Schleife aus zwei Sprüngen. Das Programm zählt von n
// bis 0 herunter, das Null-Flag beendet die Schleife.

const PROGRAMM = Rechnen.KLAUS.herunterzaehlen;
const ZEILEN = 6; // so viele Runden zeigt das Protokoll
let start = 3;
let zustaende, ablauf;

function rechne() {
  zustaende = Rechnen.klausLauf(PROGRAMM, { [PROGRAMM.a]: start }).zustaende.filter((z) => z.phase === "start" || z.phase === "ausfuehren");
  if (ablauf) ablauf.neu(zustaende.length - 1);
}

function setup() {
  leinwand(640, 330);
  rechne();
  ablauf = new Ablauf(zustaende.length - 1);
  leiste();
  regler("Start n:", 0, 6, start, 1, (n) => { start = n; rechne(); });
  knopf("ans Ende", () => { ablauf.anhalten(); ablauf.geheZu(ablauf.anzahl); });
}

function erklaerung(z) {
  if (z.phase === "start") return `In Zelle 8 steht n = ${start}. Drücke ▶ für den ersten Befehl.`;
  return `${Rechnen.befehlText(z.befehl)}: ${Rechnen.klausText(z, PROGRAMM.namen)}`;
}

function draw() {
  background(FARBE.flaeche);
  const s = ablauf.schritt;
  const z = zustaende[s];
  const runden = zustaende.slice(1, s + 1).filter((r) => r.rechnung);

  // Programm mit Befehlszähler
  const zellen = [];
  for (let i = 0; i < 10; i++) {
    const istBefehl = i < PROGRAMM.befehle.length;
    zellen.push({
      text: istBefehl ? Rechnen.befehlText(PROGRAMM.befehle[i]) : PROGRAMM.namen[i] ? `${PROGRAMM.namen[i]} = ${z.speicher[i]}` : "",
      farbe: istBefehl ? FARBE.steuerung : FARBE.daten,
      aktiv: z.von === i,
    });
  }
  zellenliste(84, 14, 206, 20, zellen, { zeiger: z.ende ? null : z.bz, zeigerText: "nächster" });

  registerfeld(320, 40, 92, 34, "Akkumulator", String(z.akku), { farbe: FARBE.daten, aktiv: z.zugriff !== null });
  registerfeld(430, 40, 74, 34, "Null", String(z.null), { farbe: FARBE.ergebnis, aktiv: z.rechnung !== null });
  registerfeld(522, 40, 74, 34, "Übertrag", String(z.uebertrag), { farbe: FARBE.ergebnis, aktiv: z.rechnung !== null });

  // Protokoll der Runden
  kasten(312, 92, 312, 156, "Protokoll der Runden");
  noStroke();
  textAlign(LEFT, CENTER);
  textSize(14);
  const erste = Math.max(0, runden.length - ZEILEN);
  runden.slice(erste).forEach((r, i) => {
    const y = 126 + i * 20;
    fill(FARBE.text);
    text(`Runde ${erste + i + 1}:  ${r.rechnung.x} − ${r.rechnung.y} = ${r.akku}`, 324, y);
    text(`Null ${r.null}: ${r.null ? "Ende" : "weiter"}`, 516, y);
  });
  if (!runden.length) {
    fill(FARBE.hell);
    text("Noch keine Runde.", 324, 126);
  }

  fill(FARBE.text);
  textSize(15);
  textAlign(LEFT, TOP);
  text(erklaerung(z), 16, 274, 608, 60);
  textAlign(CENTER, CENTER);
  beschreibe(`Herunterzählen ab ${start}, Befehl ${s} von ${ablauf.anzahl}, Runden ${runden.length}. ${erklaerung(z)}`);
}
