// Modul 24, Teil 1: Was steht in welchem Register? Das Programm „c = a + b“
// läuft Befehl für Befehl, ein Klick auf ein Register erklärt es.

const PROGRAMM = Rechnen.KLAUS.addieren;
// nur die Zustände nach ganzen Befehlen
const ZUSTAENDE = Rechnen.klausLauf(PROGRAMM).zustaende.filter((z) => z.phase === "start" || z.phase === "ausfuehren");
const REGISTER = {
  "Befehlszähler": { x: 38, y: 86, b: 132, h: 38, farbe: "adresse", text: "Der Befehlszähler enthält die Adresse des nächsten Befehls." },
  "Befehlsregister": { x: 190, y: 86, b: 150, h: 38, farbe: "steuerung", text: "Das Befehlsregister enthält den Befehl, der gerade ausgeführt wird." },
  "Akkumulator": { x: 38, y: 192, b: 132, h: 38, farbe: "daten", text: "Der Akkumulator enthält die Zahl, mit der das Rechenwerk gerade arbeitet." },
  "Flags": { x: 190, y: 192, b: 150, h: 38, farbe: "ergebnis", text: "Die Flags sind einzelne Bits. Sie merken sich, wie die letzte Rechnung ausging." },
};

let ablauf;
let gewaehlt = null;

function setup() {
  leinwand(640, 360);
  ablauf = new Ablauf(ZUSTAENDE.length - 1);
}

const befehlVon = (z) => (z.befehl ? Rechnen.befehlText(z.befehl) : "leer");

function erklaerung(z) {
  if (z.phase === "start") return "Das Programm steht ab Zelle 0 im Speicher. Drücke ▶ für den ersten Befehl.";
  return `${befehlVon(z)}: ${Rechnen.klausText(z, PROGRAMM.namen)}`;
}

function inhalt(z, i) {
  if (i < PROGRAMM.befehle.length) return Rechnen.befehlText(PROGRAMM.befehle[i]);
  return i in PROGRAMM.namen ? `${PROGRAMM.namen[i]} = ${z.speicher[i]}` : "";
}

function draw() {
  background(FARBE.flaeche);
  const z = ZUSTAENDE[ablauf.schritt];
  const vorher = ablauf.schritt > 0 ? ZUSTAENDE[ablauf.schritt - 1] : z;

  kasten(16, 12, 346, 238, "Prozessor");
  kasten(26, 38, 326, 98, "Steuerwerk");
  kasten(26, 144, 326, 98, "Rechenwerk");
  const werte = {
    "Befehlszähler": String(z.bz),
    "Befehlsregister": befehlVon(z),
    "Akkumulator": String(z.akku),
    "Flags": `Null ${z.null}  Übertrag ${z.uebertrag}`,
  };
  for (const [name, r] of Object.entries(REGISTER)) {
    registerfeld(r.x, r.y, r.b, r.h, name, werte[name], { farbe: FARBE[r.farbe], aktiv: gewaehlt === name, schrift: name === "Flags" ? 13 : 16 });
    klickziel(name, r.x + r.b / 2, r.y + r.h / 2);
  }
  const zellen = [];
  for (let i = 0; i < 12; i++) {
    zellen.push({
      text: inhalt(z, i),
      farbe: i < PROGRAMM.befehle.length ? FARBE.steuerung : FARBE.daten,
      aktiv: z.von === i || (z.zugriff !== null && z.zugriff.adresse === i) || vorher.speicher[i] !== z.speicher[i],
    });
  }
  zellenliste(446, 12, 178, 17, zellen, { zeiger: z.bz, zeigerText: "nächster" });

  fill(FARBE.text);
  textSize(15);
  textAlign(LEFT, TOP);
  text(erklaerung(z), 16, 268, 608, 44);
  fill(gewaehlt ? FARBE.text : FARBE.hell);
  text(gewaehlt ? REGISTER[gewaehlt].text : "Klicke ein Register an, um mehr zu erfahren.", 16, 312, 608, 44);
  textAlign(CENTER, CENTER);

  beschreibe(
    `Programm ${PROGRAMM.titel}, Befehl ${ablauf.schritt} von ${ablauf.anzahl}. Befehlszähler ${z.bz}, Befehlsregister ${befehlVon(z)}, ` +
      `Akkumulator ${z.akku}, Null ${z.null}, Übertrag ${z.uebertrag}. ${erklaerung(z)} ` +
      (gewaehlt ? REGISTER[gewaehlt].text : "Klicke ein Register an, um mehr zu erfahren."),
  );
}

function mousePressed() {
  for (const [name, r] of Object.entries(REGISTER)) {
    if (mouseX >= r.x && mouseX <= r.x + r.b && mouseY >= r.y - 18 && mouseY <= r.y + r.h) gewaehlt = name;
  }
}
