// Modul 51, Teil 6: Maschinencode, Bytecode oder Quelltext ausliefern.
// Auf welchem Zielrechner läuft das Programm?

const PLATTFORM = Rechnen.PLATTFORMEN51;
const KENNUNGEN = Object.keys(PLATTFORM);
const RECHNER_Y = 130, RECHNER_B = 200, RECHNER_H = 130;
const rechnerX = (i) => 8 + i * 212;

let weg = "nativ", fuer = "windows-x86";
const laufzeit = Object.fromEntries(KENNUNGEN.map((k) => [k, true]));

function setup() {
  leinwand(640, 360);
  leiste();
  auswahl("Weg:", Object.entries(Rechnen.WEGE51), (w) => { weg = w; });
  auswahl("Übersetzt für:", KENNUNGEN.map((k) => [k, PLATTFORM[k].name]), (w) => { fuer = w; });
}

function draw() {
  background(FARBE.flaeche);

  kasten(80, 8, 480, 76, "Ausgeliefert wird");
  noStroke();
  fill(FARBE.text);
  textSize(15);
  textStyle(BOLD);
  textAlign(CENTER, CENTER);
  const was = Rechnen.auslieferung(weg, fuer);
  text(was.charAt(0).toUpperCase() + was.slice(1), 320, 44);
  textStyle(NORMAL);
  textSize(12);
  fill(FARBE.hell);
  text(Rechnen.WEGE51[weg] + (weg === "nativ" ? "" : " („Übersetzt für“ wirkt hier nicht)"), 320, 66);

  const ergebnisse = KENNUNGEN.map((k) => Rechnen.laeuftAuf(weg, fuer, k, laufzeit[k]));
  KENNUNGEN.forEach((k, i) => {
    const x = rechnerX(i), e = ergebnisse[i];
    pfeil(320, 86, x + RECHNER_B / 2, RECHNER_Y - 4, FARBE.rahmen, 1.5);
    kasten(x, RECHNER_Y, RECHNER_B, RECHNER_H, PLATTFORM[k].name, e.laeuft ? FARBE.richtig : FARBE.falsch);
    noStroke();
    textAlign(LEFT, CENTER);
    textSize(12);
    fill(FARBE.text);
    const name = weg === "bytecode" ? "virtuelle Maschine" : weg === "interpreter" ? "Interpreter" : "Laufzeitumgebung";
    text(weg === "nativ" ? "braucht nichts weiter" : `${name}: ${laufzeit[k] ? "installiert" : "fehlt"}`, x + 12, RECHNER_Y + 40);
    fill(FARBE.hell);
    if (weg !== "nativ") text(laufzeit[k] ? "Klick: entfernen" : "Klick: installieren", x + 12, RECHNER_Y + 58);
    fill(e.laeuft ? FARBE.richtig : FARBE.falsch);
    textStyle(BOLD);
    textSize(14);
    text(e.laeuft ? "✓ läuft" : "✗ läuft nicht", x + 12, RECHNER_Y + 84);
    textStyle(NORMAL);
    textSize(11);
    if (!e.laeuft) text(e.text.replace("läuft nicht: ", ""), x + 12, RECHNER_Y + 96, RECHNER_B - 20, 30);
    textAlign(CENTER, CENTER);
    klickziel(PLATTFORM[k].name, x + RECHNER_B / 2, RECHNER_Y + RECHNER_H / 2);
  });

  noStroke();
  fill(FARBE.text);
  textSize(14);
  textAlign(LEFT, TOP);
  const hinweis = {
    nativ: "Maschinencode passt nur zu einer Plattform: Betriebssystem und Prozessor müssen stimmen.",
    bytecode: "Eine Datei für alle. Auf jedem Rechner muss eine virtuelle Maschine laufen, die den Bytecode ausführt.",
    interpreter: "Auf jedem Rechner muss ein Interpreter installiert sein. Der Quelltext ist beim Kunden lesbar.",
  }[weg];
  text(hinweis, 16, 282, 608, 44);
  fill(FARBE.hell);
  textSize(12);
  text("Klick auf einen Rechner: Laufzeitumgebung (virtuelle Maschine und Interpreter) entfernen oder installieren.", 16, 330, 608, 24);
  textAlign(CENTER, CENTER);

  const liste = KENNUNGEN.map((k, i) => `${PLATTFORM[k].name}: ${ergebnisse[i].text}.`).join(" ");
  let zustand = `Weg ${weg}: ausgeliefert wird ${was}. ${liste}`;
  if (weg === "interpreter") zustand += " Der Quelltext ist beim Kunden lesbar.";
  beschreibe(zustand);
}

function mousePressed() {
  KENNUNGEN.forEach((k, i) => {
    const x = rechnerX(i);
    if (mouseX >= x && mouseX <= x + RECHNER_B && mouseY >= RECHNER_Y && mouseY <= RECHNER_Y + RECHNER_H) laufzeit[k] = !laufzeit[k];
  });
}
