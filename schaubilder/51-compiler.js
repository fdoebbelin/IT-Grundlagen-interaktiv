// Modul 51, Teil 2: Der Compiler übersetzt erst das ganze Programm und speichert es.
// Ausgeführt wird danach, beim zweiten Start ohne neue Übersetzung.

const ZEILEN = Rechnen.QUELLTEXT51;
const UEBERSETZT = Rechnen.zeilenUebersetzt(ZEILEN);
const PROGRAMM = Rechnen.kompiliere(ZEILEN);
const NAMEN = ["a", "b", "c", "d", "e"];

let zweiter = false, schritte, ablauf;

function neu() {
  schritte = Rechnen.compilerSchritte(ZEILEN, zweiter);
  if (ablauf) ablauf.neu(schritte.length - 1);
}

function setup() {
  leinwand(640, 400);
  neu();
  ablauf = new Ablauf(schritte.length - 1);
  leiste();
  auswahl("Start:", [["erster", "erster Start"], ["zweiter", "zweiter Start"]], (w) => { zweiter = w === "zweiter"; neu(); });
}

function erklaerung(s) {
  if (s.art === "start") {
    return zweiter
      ? "Das Maschinenprogramm liegt schon als Datei vor. Der Compiler wird nicht gebraucht. Drücke ▶, um es auszuführen."
      : "Der Compiler bekommt den ganzen Quelltext. Drücke ▶, um die erste Zeile zu übersetzen.";
  }
  const z = UEBERSETZT[s.zeile - 1];
  if (s.art === "uebersetzen") return `Der Compiler übersetzt Zeile ${s.zeile}: ${z.quelltext} wird zu ${Rechnen.befehleText(z.befehle)}.`;
  if (s.art === "speichern") return `Der Compiler hängt HALT an und speichert das Maschinenprogramm als Datei: ${PROGRAMM.befehle.length} Befehle, ${PROGRAMM.befehle.length} Byte.`;
  const ziel = Rechnen.zerlegeZeile(z.quelltext).ziel;
  const ende = s.zeile === ZEILEN.length ? " Das Programm ist zu Ende. Die Datei bleibt für den nächsten Start." : "";
  return `Der Prozessor führt die Befehle von Zeile ${s.zeile} aus: ${ziel} = ${s.werte[ziel]}.${ende}`;
}

function draw() {
  background(FARBE.flaeche);
  const s = schritte[ablauf.schritt];
  const uebersetzt = s.art === "uebersetzen", aus = s.art === "ausfuehren";
  zeichneQuelltext(8, 8, 210, ZEILEN, {
    markiert: uebersetzt || aus ? s.zeile : 0,
    farbe: uebersetzt ? FARBE.steuerung : FARBE.daten,
    notiz: uebersetzt ? "übersetzen" : aus ? "ausführen" : "",
  });
  const ziel = aus ? Rechnen.zerlegeZeile(ZEILEN[s.zeile - 1]).ziel : "";
  zeichneVariablen(8, 146, 210, NAMEN, s.werte, { hervor: ziel });

  // Compiler zwischen Quelltext und Maschinenprogramm
  const aktiv = uebersetzt || s.art === "speichern";
  kasten(230, 40, 108, 70, "Compiler", aktiv ? FARBE.steuerung : FARBE.rahmen);
  noStroke();
  fill(aktiv ? FARBE.steuerung : FARBE.hell);
  textSize(12);
  textAlign(CENTER, CENTER);
  text(zweiter ? "nicht gebraucht" : aktiv ? "übersetzt" : s.art === "start" ? "wartet" : "fertig", 282, 86);
  if (aktiv) pfeil(219, 75, 228, 75, FARBE.steuerung);
  if (aktiv) pfeil(340, 75, 352, 75, FARBE.steuerung);

  // Maschinenprogramm
  const titel = s.gespeichert ? "Maschinenprogramm (Datei)" : "Maschinenprogramm";
  kasten(356, 8, 276, 40 + 11 * 20, titel, s.gespeichert ? FARBE.ergebnis : FARBE.rahmen);
  let nummer = 0;
  textAlign(LEFT, CENTER);
  for (let z = 0; z <= ZEILEN.length; z++) {
    const befehle = z < ZEILEN.length ? UEBERSETZT[z].befehle : [{ op: "HALT" }];
    for (const b of befehle) {
      if (nummer < s.befehle) {
        const y = 42 + nummer * 20;
        const laeuft = aus && z + 1 === s.zeile;
        noStroke();
        fill(FARBE.hell);
        textSize(12);
        textStyle(NORMAL);
        text(String(nummer), 366, y);
        fill(laeuft ? FARBE.daten : FARBE.text);
        textStyle(laeuft ? BOLD : NORMAL);
        textSize(13);
        text(Rechnen.befehlText(b), 386, y);
        textFont("monospace");
        text(Rechnen.musterText(Rechnen.kodiere(b)), 548, y);
        textFont("sans-serif");
        textSize(11);
        fill(FARBE.hell);
        textStyle(NORMAL);
        text(z < ZEILEN.length ? `Z. ${z + 1}` : "", 508, y);
      }
      nummer++;
    }
  }
  if (s.befehle === 0) {
    fill(FARBE.hell);
    textSize(13);
    text("noch leer", 372, 46);
  }
  if (aus) {
    noStroke();
    fill(FARBE.daten);
    textSize(13);
    textStyle(BOLD);
    textAlign(RIGHT, CENTER);
    text("Prozessor führt aus", 624, 286);
  }

  noStroke();
  textStyle(NORMAL);
  fill(FARBE.text);
  textSize(14);
  textAlign(LEFT, CENTER);
  text(`Übersetzte Zeilen in diesem Start: ${s.uebersetzt}    Ausgeführte Zeilen: ${s.ausgefuehrt}`, 16, 316);
  textSize(15);
  textAlign(LEFT, TOP);
  text(erklaerung(s), 16, 334, 608, 64);
  textAlign(CENTER, CENTER);

  const werte = ["c", "d", "e"].map((n) => `${n} = ${s.werte[n] ?? "–"}`).join(", ");
  beschreibe(
    `Compiler, ${zweiter ? "zweiter" : "erster"} Start: Schritt ${ablauf.schritt} von ${ablauf.anzahl}. ` +
      `Übersetzte Zeilen: ${s.uebersetzt}. Ausgeführte Zeilen: ${s.ausgefuehrt}. ` +
      `Maschinenprogramm: ${s.befehle} Befehle${s.gespeichert ? ", gespeichert" : ""}. ${werte}. ${erklaerung(s)}`,
  );
}
