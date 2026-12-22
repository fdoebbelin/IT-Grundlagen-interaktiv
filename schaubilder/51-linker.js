// Modul 51, Teil 5: Compiler und Linker machen aus Quelltext und Bibliothek ein Programm.
// Statisch oder dynamisch gebunden. Größen sind Modellwerte in KiB.

const G = Rechnen.LINKER51;
let binden = "statisch", vorhanden = true, ablauf;

function setup() {
  leinwand(640, 380);
  ablauf = new Ablauf(4);
  leiste();
  auswahl("Binden:", [["statisch", "statisch"], ["dynamisch", "dynamisch"]], (w) => { binden = w; ablauf.neu(4); });
  auswahl("Bibliothek auf dem Zielrechner:", [["vorhanden", "vorhanden"], ["fehlt", "fehlt"]], (w) => { vorhanden = w === "vorhanden"; ablauf.neu(4); });
}

function erklaerung(s) {
  const e = Rechnen.linkerErgebnis(binden, vorhanden);
  if (s === 0) return "Dein Programm ruft die Funktion zeige aus der Bibliothek anzeige auf. Drücke ▶.";
  if (s === 1) return `Der Compiler übersetzt deinen Quelltext in eine Objektdatei (${G.eigen} KiB). Die Stelle für zeige ist noch offen. Starten lässt sich die Objektdatei nicht.`;
  if (s === 2) return "Der Linker sucht zeige in der fertig übersetzten Bibliothek anzeige und findet sie.";
  if (s === 3) {
    return binden === "statisch"
      ? `Der Linker kopiert den Code von zeige (${G.funktion} KiB) in die ausführbare Datei.`
      : "Der Linker trägt nur einen Verweis auf die Bibliothek anzeige ein.";
  }
  if (binden === "statisch") return "Start auf dem Zielrechner: Alles Nötige steckt in der Datei. Die Bibliothek wird nicht gebraucht.";
  return e.laeuft
    ? `Start auf dem Zielrechner: Die Bibliothek anzeige (${G.bibliothek} KiB) wird beim Start dazugeladen.`
    : "Programm startet nicht: Bibliothek anzeige nicht gefunden.";
}

function draw() {
  background(FARBE.flaeche);
  const s = ablauf.schritt;
  const e = Rechnen.linkerErgebnis(binden, vorhanden);

  kasten(8, 20, 112, 84, "Quelltext");
  noStroke();
  fill(FARBE.text);
  textFont("monospace");
  textSize(14);
  textAlign(LEFT, CENTER);
  text("e = d − a", 20, 56);
  text("zeige(e)", 20, 80);
  textFont("sans-serif");

  if (s >= 1) {
    pfeil(122, 62, 172, 62, FARBE.steuerung);
    noStroke();
    fill(FARBE.steuerung);
    textSize(11);
    textAlign(CENTER, CENTER);
    text("Compiler", 147, 50);
    kasten(176, 20, 130, 84, "Objektdatei", s === 1 ? FARBE.steuerung : FARBE.rahmen);
    noStroke();
    fill(FARBE.daten);
    rect(186, 54, 40, 18, 2);
    fill(FARBE.text);
    textSize(12);
    textAlign(LEFT, CENTER);
    text(`${G.eigen} KiB`, 232, 63);
    fill(s >= 3 ? FARBE.hell : FARBE.falsch);
    textStyle(BOLD);
    text(s >= 3 ? "zeige: verbunden" : "zeige: ?", 186, 88);
    textStyle(NORMAL);
  }

  // Bibliothek
  kasten(176, 140, 130, 96, "Bibliothek");
  noStroke();
  fill(FARBE.text);
  textSize(12);
  textAlign(LEFT, CENTER);
  text(`anzeige, ${G.bibliothek} KiB`, 186, 172);
  fill(s >= 2 ? FARBE.adresse : FARBE.aus);
  rect(186, 190, 60, 18, 2);
  fill(s >= 2 ? 255 : FARBE.text);
  text("zeige", 192, 199);
  fill(FARBE.text);
  text(`${G.funktion} KiB`, 252, 199);

  if (s >= 2) {
    kasten(324, 60, 90, 54, "Linker", s === 2 || s === 3 ? FARBE.steuerung : FARBE.rahmen);
    pfeil(306, 62, 322, 74, FARBE.steuerung);
    pfeil(306, 190, 330, 116, FARBE.steuerung);
    noStroke();
    fill(FARBE.hell);
    textSize(11);
    textAlign(CENTER, CENTER);
    text("sucht zeige", 369, 98);
  }

  if (s >= 3) {
    pfeil(416, 87, 436, 87, FARBE.steuerung);
    kasten(440, 20, 192, 120, "Ausführbare Datei", FARBE.ergebnis);
    noStroke();
    const skala = 160 / (G.eigen + G.funktion);
    fill(FARBE.daten);
    rect(456, 54, G.eigen * skala, 18, 2);
    if (binden === "statisch") {
      fill(FARBE.adresse);
      rect(456 + G.eigen * skala, 54, G.funktion * skala, 18, 2);
    }
    fill(FARBE.text);
    textSize(12);
    textAlign(LEFT, CENTER);
    text(binden === "statisch" ? `eigener Code + zeige` : "eigener Code", 456, 86);
    if (binden === "dynamisch") text("Verweis: zeige aus anzeige", 456, 104);
    textStyle(BOLD);
    textSize(14);
    text(`${e.groesse} KiB`, 456, 124);
    textStyle(NORMAL);
  }

  if (s >= 4) {
    pfeil(536, 142, 536, 164, FARBE.text);
    const farbe = e.laeuft ? FARBE.richtig : FARBE.falsch;
    kasten(440, 168, 192, 100, "Zielrechner", farbe);
    noStroke();
    fill(FARBE.text);
    textSize(12);
    textAlign(LEFT, CENTER);
    text(`Bibliothek anzeige: ${vorhanden ? "vorhanden" : "fehlt"}`, 452, 200);
    fill(farbe);
    textStyle(BOLD);
    textSize(15);
    text(e.laeuft ? "✓ Programm läuft" : "✗ startet nicht", 452, 236);
    textStyle(NORMAL);
  }

  noStroke();
  fill(FARBE.hell);
  textSize(12);
  textAlign(LEFT, CENTER);
  text("Größen sind Modellwerte.", 16, 262);
  fill(FARBE.text);
  textSize(15);
  textAlign(LEFT, TOP);
  text(erklaerung(s), 16, 290, 608, 84);
  textAlign(CENTER, CENTER);

  let zustand = `Binden ${binden}, Bibliothek ${vorhanden ? "vorhanden" : "fehlt"}: Schritt ${s} von 4. ${erklaerung(s)}`;
  if (s >= 3) zustand += ` Ausführbare Datei: ${e.groesse} KiB.`;
  if (s === 4) zustand += ` Programm ${e.laeuft ? "läuft" : "startet nicht"}.`;
  beschreibe(zustand);
}
