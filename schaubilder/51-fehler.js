// Modul 51, Teil 4: Ein formaler und ein inhaltlicher Fehler in Zeile 3.
// Wann fällt er auf, beim Compiler und beim Interpreter?

const FAELLE = [["keiner", "kein Fehler"], ["formal", "formaler Fehler (Schreibfehler)"], ["inhaltlich", "inhaltlicher Fehler (Denkfehler)"]];
const HINWEIS = "Erwartet war e = 17. Kein Übersetzer meldet das, denn die Zeile ist gültig. Erst ein Test mit bekanntem Ergebnis zeigt den Fehler.";

let fall = "keiner";

function setup() {
  leinwand(640, 340);
  leiste();
  auswahl("Fehler:", FAELLE, (w) => { fall = w; });
}

function spalte(x, titel, ergebnis, farbe) {
  kasten(x, 8, 200, 220, titel, farbe);
  noStroke();
  fill(farbe === FARBE.rahmen ? FARBE.text : farbe);
  textSize(14);
  textAlign(LEFT, TOP);
  text(ergebnis.meldung, x + 12, 34, 176, 100);
  fill(FARBE.text);
  textFont("monospace");
  textSize(15);
  ["c", "d", "e"].forEach((n, i) => text(`${n} = ${ergebnis.werte[n] ?? "–"}`, x + 12, 146 + i * 24));
  textFont("sans-serif");
}

function draw() {
  background(FARBE.flaeche);
  const v = Rechnen.fehlerVergleich(fall);
  const farbe = fall === "keiner" ? FARBE.richtig : FARBE.falsch;
  zeichneQuelltext(8, 8, 208, v.zeilen, {
    markiert: v.fehlerzeile,
    farbe: FARBE.falsch,
    notiz: fall === "formal" ? "Schreibfehler" : fall === "inhaltlich" ? "Denkfehler" : "",
  });
  noStroke();
  fill(FARBE.hell);
  textSize(12);
  textAlign(LEFT, TOP);
  text("Startwerte: a = 7, b = 5", 16, 146);

  const rahmen = (art) => (fall === "keiner" ? FARBE.richtig : fall === "formal" && art === "compiler" ? FARBE.falsch : fall === "formal" ? FARBE.steuerung : FARBE.falsch);
  spalte(224, "Compiler", v.compiler, rahmen("compiler"));
  spalte(432, "Interpreter", v.interpreter, rahmen("interpreter"));

  noStroke();
  fill(fall === "inhaltlich" ? farbe : FARBE.text);
  textSize(15);
  textAlign(LEFT, TOP);
  const unten = {
    keiner: "Beide Übersetzer kommen zum selben Ergebnis. Wähle einen Fehler aus.",
    formal: "Der Compiler prüft alles, bevor etwas läuft. Der Interpreter merkt den Fehler erst, wenn er bei Zeile 3 ankommt.",
    inhaltlich: HINWEIS,
  }[fall];
  text(unten, 16, 246, 608, 90);
  textAlign(CENTER, CENTER);

  const werte = (e) => ["c", "d", "e"].map((n) => `${n} = ${e.werte[n] ?? "–"}`).join(", ");
  let zustand = `Fehler ${fall}, Zeile 3: ${v.zeilen[2]}. Compiler: ${v.compiler.meldung} ${werte(v.compiler)}. Interpreter: ${v.interpreter.meldung} ${werte(v.interpreter)}.`;
  if (fall === "inhaltlich") zustand += ` ${HINWEIS}`;
  beschreibe(zustand);
}
