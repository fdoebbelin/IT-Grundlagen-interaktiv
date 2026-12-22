// Modul 51, Teil 3: Der Interpreter übersetzt eine Zeile, führt sie aus, dann die nächste.
// Er behält nichts: Beim nächsten Start übersetzt er alles wieder.

const ZEILEN = Rechnen.QUELLTEXT51;
const UEBERSETZT = Rechnen.zeilenUebersetzt(ZEILEN);
const SCHRITTE = Rechnen.interpreterSchritte(ZEILEN);
const NAMEN = ["a", "b", "c", "d", "e"];

let zweiter = false, ablauf;

function setup() {
  leinwand(640, 400);
  ablauf = new Ablauf(SCHRITTE.length - 1);
  leiste();
  auswahl("Start:", [["erster", "erster Start"], ["zweiter", "zweiter Start"]], (w) => { zweiter = w === "zweiter"; ablauf.neu(SCHRITTE.length - 1); });
}

function erklaerung(s) {
  if (s.art === "start") {
    return zweiter
      ? "Zweiter Start: Vom ersten Mal ist nichts Übersetztes übrig. Der Interpreter beginnt wieder mit Zeile 1. Drücke ▶."
      : "Der Interpreter beginnt mit Zeile 1. Drücke ▶, um sie zu übersetzen.";
  }
  const z = UEBERSETZT[s.zeile - 1];
  if (s.art === "uebersetzen") return `Der Interpreter übersetzt Zeile ${s.zeile}: ${z.quelltext} wird zu ${Rechnen.befehleText(z.befehle)}.`;
  const ziel = Rechnen.zerlegeZeile(z.quelltext).ziel;
  const ende = s.zeile === ZEILEN.length ? " Das Programm ist zu Ende. Beim nächsten Start übersetzt der Interpreter alles noch einmal." : "";
  return `Der Prozessor führt Zeile ${s.zeile} aus: ${ziel} = ${s.werte[ziel]}.${ende}`;
}

function draw() {
  background(FARBE.flaeche);
  const s = SCHRITTE[ablauf.schritt];
  const uebersetzt = s.art === "uebersetzen", aus = s.art === "ausfuehren";
  zeichneQuelltext(8, 8, 210, ZEILEN, {
    markiert: s.zeile,
    farbe: uebersetzt ? FARBE.steuerung : FARBE.daten,
    notiz: uebersetzt ? "übersetzen" : aus ? "ausführen" : "",
  });
  const ziel = aus ? Rechnen.zerlegeZeile(ZEILEN[s.zeile - 1]).ziel : "";
  zeichneVariablen(432, 8, 200, NAMEN, s.werte, { hervor: ziel });

  // Der Interpreter zeigt nur die Befehle der aktuellen Zeile
  kasten(230, 8, 186, 150, "Interpreter", uebersetzt ? FARBE.steuerung : aus ? FARBE.daten : FARBE.rahmen);
  noStroke();
  textAlign(LEFT, CENTER);
  if (s.zeile) {
    fill(FARBE.hell);
    textSize(12);
    text(`Befehle für Zeile ${s.zeile}:`, 242, 44);
    UEBERSETZT[s.zeile - 1].befehle.forEach((b, i) => {
      fill(aus ? FARBE.daten : FARBE.text);
      textStyle(aus ? BOLD : NORMAL);
      textSize(14);
      text(Rechnen.befehlText(b), 242, 70 + i * 24);
    });
    textStyle(NORMAL);
    fill(aus ? FARBE.daten : FARBE.steuerung);
    textSize(12);
    textStyle(BOLD);
    text(aus ? "Prozessor führt aus" : "gerade übersetzt", 242, 142);
    textStyle(NORMAL);
    pfeil(219, 8 + 32 + (s.zeile - 1) * 30 + 13, 228, 8 + 32 + (s.zeile - 1) * 30 + 13, uebersetzt ? FARBE.steuerung : FARBE.daten);
  } else {
    fill(FARBE.hell);
    textSize(13);
    text("wartet", 242, 70);
  }

  kasten(226, 176, 406, 70, "Datei mit Maschinenprogramm");
  noStroke();
  fill(FARBE.text);
  textSize(14);
  textAlign(CENTER, CENTER);
  text("keine Datei: Der Quelltext wird bei jedem Start neu übersetzt.", 429, 222);

  fill(FARBE.text);
  textSize(14);
  textAlign(LEFT, CENTER);
  text(`Übersetzte Zeilen in diesem Start: ${s.uebersetzt}    Ausgeführte Zeilen: ${s.ausgefuehrt}`, 16, 296);
  textSize(15);
  textAlign(LEFT, TOP);
  text(erklaerung(s), 16, 316, 608, 80);
  textAlign(CENTER, CENTER);

  const werte = ["c", "d", "e"].map((n) => `${n} = ${s.werte[n] ?? "–"}`).join(", ");
  beschreibe(
    `Interpreter, ${zweiter ? "zweiter" : "erster"} Start: Schritt ${ablauf.schritt} von ${ablauf.anzahl}. ` +
      `Übersetzte Zeilen: ${s.uebersetzt}. Ausgeführte Zeilen: ${s.ausgefuehrt}. ${werte}. ${erklaerung(s)}`,
  );
}
