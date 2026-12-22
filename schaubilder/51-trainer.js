// Modul 51: Trainer für Befehle zählen, Takte im Modell, Fehlerzeitpunkt und Begriffe.

const zufall = (von, bis) => von + Math.floor(Math.random() * (bis - von + 1));
const aus = (liste) => liste[zufall(0, liste.length - 1)];
const NAMEN = ["a", "b", "c", "d", "e", "f", "g", "h", "x", "y", "z"];
const zahlGleich = (loesung) => (e) => Rechnen.liesGanzzahl(e) === loesung;

function befehle() {
  const zeilen = [];
  for (let i = zufall(1, 3); i > 0; i--) {
    const k = zufall(1, 4);
    const werte = Array.from({ length: k + 1 }, () => aus(NAMEN));
    let zeile = `${aus(NAMEN)} = ${werte[0]}`;
    for (let j = 1; j <= k; j++) zeile += ` ${aus(["+", "−"])} ${werte[j]}`;
    zeilen.push(zeile);
  }
  const loesung = Rechnen.befehlsanzahl(zeilen);
  const weg = zeilen.map((z, i) => {
    const k = Rechnen.zerlegeZeile(z).werte.length - 1;
    return `Zeile ${i + 1}: ${k} Rechenzeichen → 1 · LADE + ${k} · ADDIERE oder SUBTRAHIERE + 1 · SPEICHERE = ${k + 2} Befehle`;
  });
  return {
    frage: `Ein Compiler übersetzt dieses Programm nach der Regel des Kleinen Klaus: ${zeilen.map((z) => `<code>${z}</code>`).join(" ")}. Wie viele Befehle entstehen, HALT am Ende mitgezählt?`,
    loesung: String(loesung),
    pruefe: zahlGleich(loesung),
    rechenweg: [...weg, "Programmende: 1 · HALT", `zusammen: ${loesung}`],
  };
}

function takte() {
  const z = zufall(3, 12), a = zufall(z, 60), s = zufall(1, 5), art = aus(["compiler", "interpreter"]);
  const loesung = Rechnen.uebersetzerZeit(art, z, a, s);
  const name = art === "compiler" ? "Compiler" : "Interpreter";
  const weg = art === "compiler"
    ? [`einmal übersetzen: 4 · ${z} = ${4 * z} Takte`, `ausführen: ${s} · ${a} · 1 = ${s * a} Takte`, `zusammen: ${4 * z} + ${s * a} = ${Rechnen.deutsch(loesung)}`]
    : [`je ausgeführte Zeile: 4 + 1 = 5 Takte`, `ausgeführte Zeilen: ${s} · ${a} = ${s * a}`, `zusammen: ${s * a} · 5 = ${Rechnen.deutsch(loesung)}`];
  return {
    frage: `Im Modell dauert es 4 Takte, eine Zeile zu übersetzen, und 1 Takt, eine übersetzte Zeile auszuführen. Ein Programm hat <code>${z}</code> Zeilen. Bei jedem Start laufen <code>${a}</code> Zeilen. Es wird <code>${s}</code>-mal gestartet. Wie viele Takte braucht der <code>${name}</code> insgesamt?`,
    loesung: Rechnen.deutsch(loesung),
    pruefe: zahlGleich(loesung),
    rechenweg: weg,
  };
}

function fehler() {
  const l = zufall(4, 9), k = zufall(2, l), art = aus(["compiler", "interpreter"]);
  const loesung = art === "compiler" ? 0 : k - 1;
  const name = art === "compiler" ? "Compiler" : "Interpreter";
  return {
    frage: `Ein Programm hat <code>${l}</code> Zeilen. In Zeile <code>${k}</code> fehlt nach einem „+“ der Wert, ein formaler Fehler. Wie viele Zeilen führt der <code>${name}</code> aus, bevor er den Fehler meldet?`,
    loesung: String(loesung),
    pruefe: zahlGleich(loesung),
    rechenweg: art === "compiler"
      ? ["Der Compiler übersetzt das ganze Programm, bevor etwas läuft.", `Er findet den Fehler in Zeile ${k} schon beim Übersetzen.`, "Ausgeführt wird keine Zeile."]
      : ["Der Interpreter übersetzt und führt Zeile für Zeile aus.", `Die Zeilen 1 bis ${k - 1} laufen, in Zeile ${k} bricht er ab.`, `${k} − 1 = ${k - 1}`],
  };
}

const BEGRIFFE = [
  ["das ganze Programm übersetzt, bevor es zum ersten Mal läuft", "Compiler"],
  ["eine Datei mit Maschinencode erzeugt, die danach selbstständig läuft", "Compiler"],
  ["einen Schreibfehler in der letzten Zeile meldet, bevor irgendeine Zeile läuft", "Compiler"],
  ["das Programm bei jedem Start neu übersetzt, eine Zeile nach der anderen", "Interpreter"],
  ["beim Kunden installiert sein muss, wenn das Programm als Quelltext ausgeliefert wird", "Interpreter"],
  ["einen Schreibfehler in Zeile 5 erst meldet, nachdem die Zeilen 1 bis 4 gelaufen sind", "Interpreter"],
  ["Objektdateien und Bibliotheken zu einem ausführbaren Programm verbindet", "Linker"],
  ["beim dynamischen Binden einen Verweis auf eine DLL einträgt", "Linker"],
  ["Bytecode auf einem bestimmten Betriebssystem und Prozessor ausführt", "virtuelle Maschine"],
  ["dafür sorgt, dass dieselbe Bytecode-Datei unter Windows und unter Linux läuft", "virtuelle Maschine"],
];

const ERKLAERUNG = {
  Compiler: "Der Compiler übersetzt alles vorher und speichert das Ergebnis.",
  Interpreter: "Der Interpreter übersetzt während der Ausführung, Zeile für Zeile.",
  Linker: "Der Linker (Binder) fügt übersetzte Teile und Bibliotheken zusammen.",
  "virtuelle Maschine": "Die virtuelle Maschine ist ein Programm, das Bytecode auf der jeweiligen Plattform ausführt.",
};

/** Antwort auf einen Begriff zurückführen: Artikel weg, VM und Binder zulassen. */
function begriff(eingabe) {
  const e = eingabe.trim().toLowerCase().replace(/^(der|die|das|ein|eine)\s+/, "").replace(/\s+/g, " ");
  if (e === "vm" || e === "virtuelle maschine") return "virtuelle Maschine";
  if (e === "binder" || e === "linker") return "Linker";
  if (e === "compiler") return "Compiler";
  if (e === "interpreter") return "Interpreter";
  return null;
}

function begriffe() {
  const [aussage, loesung] = aus(BEGRIFFE);
  return {
    frage: `Welches Programm ist gemeint? Das Programm, das ${aussage}. Antworte mit <code>Compiler</code>, <code>Interpreter</code>, <code>Linker</code> oder <code>virtuelle Maschine</code>.`,
    loesung,
    pruefe: (e) => begriff(e) === loesung,
    rechenweg: [ERKLAERUNG[loesung]],
  };
}

function setup() {
  noCanvas();
  const aufgaben = { befehle, takte, fehler, begriffe };
  new Trainer("Trainer: Compiler und Interpreter", (stufe) => aufgaben[stufe === "mix" ? aus(Object.keys(aufgaben)) : stufe](), {
    stufen: [["befehle", "Befehle zählen"], ["takte", "Takte"], ["fehler", "Fehler"], ["begriffe", "Begriffe"], ["mix", "Mischung"]],
  });
}
