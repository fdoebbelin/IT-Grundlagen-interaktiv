// Modul 24: Trainer für Befehlsmuster, Akkumulator, Befehlszähler und Schleifen.

const zufall = (von, bis) => von + Math.floor(Math.random() * (bis - von + 1));
const ganzzahl = (e) => Rechnen.vonBasis(e.trim(), 10);
const code = (op) => Rechnen.musterText(Rechnen.kodiere({ op })).split(" ")[0];
/** Programm oder Speicherinhalt als Zeilen in der Frage. */
const zeilen = (liste) => liste.map((z) => `<code>${z}</code>`).join("<br>");
const befehlszeilen = (befehle) => befehle.map((b, i) => `${i}: ${Rechnen.befehlText(b)}`);

function muster() {
  const befehl = { op: Rechnen.BEFEHLE[zufall(1, 7)], adresse: zufall(0, 15) };
  const byte = Rechnen.kodiere(befehl);
  const [links, rechts] = Rechnen.musterText(byte).split(" ");
  return {
    frage: `Der Befehl ${befehl.op} hat den Befehlscode <code>${links}</code>. Wie sieht <code>${Rechnen.befehlText(befehl)}</code> als Bitmuster mit 8 Bit aus?`,
    loesung: `${links} ${rechts}`,
    pruefe: (e) => Rechnen.vonBasis(e.replace(/\s/g, ""), 2) === byte,
    rechenweg: [
      `Links steht der Befehlscode: ${links}`,
      `Rechts steht die Adresse ${befehl.adresse} mit 4 Bit: ${rechts}`,
    ],
  };
}

function akku() {
  // Subtrahiert wird nur, wenn es reicht: Zwischenergebnisse bleiben zwischen 0 und 255.
  const waehle = (stand, wert) => (stand >= wert && zufall(0, 1) ? "SUBTRAHIERE" : "ADDIERE");
  const x = zufall(20, 99), y = zufall(1, 60), w = zufall(1, 40);
  const op1 = waehle(x, y);
  const op2 = waehle(op1 === "ADDIERE" ? x + y : x - y, w);
  const befehle = [{ op: "LADE", adresse: 8 }, { op: op1, adresse: 9 }, { op: op2, adresse: 10 }, { op: "HALT" }];
  const { zustaende } = Rechnen.klausLauf({ befehle, daten: { 8: x, 9: y, 10: w } });
  const ende = zustaende.at(-1).akku;
  return {
    frage: `Im Speicher stehen <code>8: ${x}</code>, <code>9: ${y}</code> und <code>10: ${w}</code>. Was steht am Ende dieses Programms im Akkumulator?<br>${zeilen(befehlszeilen(befehle))}`,
    loesung: String(ende),
    pruefe: (e) => ganzzahl(e) === ende,
    rechenweg: zustaende.filter((z) => z.phase === "ausfuehren").map((z) => `${Rechnen.befehlText(z.befehl)}: ${z.ende ? "Ende" : `Akkumulator = ${z.akku}`}`),
  };
}

function zaehler() {
  const op = Rechnen.BEFEHLE[zufall(5, 7)];
  const von = zufall(1, 11);
  let ziel = zufall(0, 14);
  if (ziel === von || ziel === von + 1) ziel = 15;
  const nul = zufall(0, 1), uebertrag = zufall(0, 1);
  const springt = op === "SPRINGE" || (op === "SPRINGE WENN NULL" ? nul : uebertrag) === 1;
  const danach = springt ? ziel : von + 1;
  const grund = op === "SPRINGE"
    ? "SPRINGE springt immer."
    : `${op === "SPRINGE WENN NULL" ? `Null ist ${nul}` : `Übertrag ist ${uebertrag}`}, also ${springt ? "Sprung" : "kein Sprung"}.`;
  return {
    frage: `In Zelle <code>${von}</code> steht <code>${op} ${ziel}</code>. Die Flags sind <code>Null = ${nul}</code> und <code>Übertrag = ${uebertrag}</code>. Was steht im Befehlszähler, nachdem dieser Befehl ausgeführt ist?`,
    loesung: String(danach),
    pruefe: (e) => ganzzahl(e) === danach,
    rechenweg: [`Beim Holen rückt der Befehlszähler von ${von} auf ${von + 1} vor.`, grund, `Der Befehlszähler steht auf ${danach}.`],
  };
}

function schleife() {
  const minus = zufall(1, 9), runden = zufall(2, 9);
  const n = minus * runden;
  const befehle = Rechnen.KLAUS.herunterzaehlen.befehle;
  return {
    frage: `Im Speicher stehen <code>8: ${n}</code> und <code>9: ${minus}</code>. Wie oft führt der Prozessor den Befehl SUBTRAHIERE aus?<br>${zeilen(befehlszeilen(befehle))}`,
    loesung: String(runden),
    pruefe: (e) => ganzzahl(e) === runden,
    rechenweg: [
      `Jede Runde zieht ${minus} ab, bis der Akkumulator 0 ist:`,
      Array.from({ length: runden + 1 }, (_, i) => n - i * minus).join(" → "),
      `${n} : ${minus} = ${runden}`,
    ],
  };
}

function setup() {
  noCanvas();
  new Trainer("Trainer: Befehle und Register", (stufe) => {
    const aufgaben = { muster, akku, zaehler, schleife };
    if (stufe === "mix") stufe = Object.keys(aufgaben)[zufall(0, 3)];
    return aufgaben[stufe]();
  }, {
    stufen: [
      ["muster", "Befehl als Bitmuster"],
      ["akku", "Akkumulator verfolgen"],
      ["zaehler", "Befehlszähler nach einem Sprung"],
      ["schleife", "Durchläufe einer Schleife"],
      ["mix", "gemischt"],
    ],
  });
}
