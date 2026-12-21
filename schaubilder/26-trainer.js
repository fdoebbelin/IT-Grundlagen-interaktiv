// Modul 26: Trainer für Takte, SIMD, Matrix-Multiplikation und Rechenleistung pro Watt.

const zufall = (von, bis) => von + Math.floor(Math.random() * (bis - von + 1));
const aus = (liste) => liste[zufall(0, liste.length - 1)];
const zahl = (n) => Rechnen.deutsch(n);
const komma = (n) => String(n).replace(".", ",");

/** Rechenzeile für n : k, mit dem Hinweis auf das Aufrunden, wenn es nicht aufgeht. */
function geteilt(n, k) {
  const q = Math.ceil(n / k);
  if (n % k === 0) return `${n} : ${k} = ${q}`;
  return `${n} : ${k} = ${Math.floor(n / k)} Rest ${n % k}, aufgerundet ${q}`;
}

function takte() {
  const n = zufall(8, 1000), k = aus([2, 4, 6, 8, 16, 32, 64, 128]), t = zufall(1, 8);
  const loesung = Rechnen.takteFuer(n, k, t);
  return {
    frage: `<code>${n}</code> unabhängige Teilaufgaben laufen auf <code>${k}</code> Kernen. Jede Teilaufgabe dauert <code>${t}</code> ${t === 1 ? "Takt" : "Takte"}. Nach wie vielen Takten ist alles fertig?`,
    loesung: zahl(loesung),
    pruefe: (e) => Rechnen.liesGanzzahl(e) === loesung,
    rechenweg: [`Runden: ${geteilt(n, k)}`, `Takte: ${Math.ceil(n / k)} · ${t} = ${zahl(loesung)}`],
  };
}

function simd() {
  const n = zufall(8, 256), wert = aus([8, 16, 32]), register = aus([128, 256, 512]);
  const loesung = Rechnen.simdAnweisungen(n, wert, register);
  return {
    frage: `Ein SIMD-Register ist <code>${register}</code> Bit breit. Wie viele Anweisungen brauchst du, um <code>${n}</code> Werte zu je <code>${wert}</code> Bit zu bearbeiten?`,
    loesung: zahl(loesung),
    pruefe: (e) => Rechnen.liesGanzzahl(e) === loesung,
    rechenweg: [`Werte je Anweisung: ${register} : ${wert} = ${register / wert}`, `Anweisungen: ${geteilt(n, register / wert)}`],
  };
}

function matrix() {
  const z = zufall(2, 10), m = zufall(2, 10), s = zufall(2, 10);
  const loesung = z * m * s;
  return {
    frage: `Eine Matrix mit <code>${z}</code> Zeilen und <code>${m}</code> Spalten wird mit einer Matrix mit <code>${m}</code> Zeilen und <code>${s}</code> Spalten multipliziert. Wie viele Multiplizier-Additionen sind nötig?`,
    loesung: zahl(loesung),
    pruefe: (e) => Rechnen.liesGanzzahl(e) === loesung,
    rechenweg: [`Das Ergebnis hat ${z} · ${s} = ${z * s} Felder.`, `Jedes Feld braucht ${m} Multiplizier-Additionen.`, `${z * s} · ${m} = ${zahl(loesung)}`],
  };
}

function watt() {
  const w = 2 * zufall(2, 150), loesung = zufall(2, 20) / 2;
  const tops = w * loesung;
  return {
    frage: `Ein Beschleuniger schafft <code>${tops}</code> TOPS (Billionen Rechenoperationen je Sekunde) und nimmt dabei <code>${w}</code> Watt auf. Wie viele TOPS schafft er pro Watt?`,
    loesung: komma(loesung),
    pruefe: (e) => Rechnen.liesDezimal(e.replace(/\s*TOPS\s*\/\s*W\s*$/i, "")) === loesung,
    rechenweg: [`${tops} TOPS : ${w} W = ${komma(loesung)} TOPS/W`],
  };
}

function setup() {
  noCanvas();
  const aufgaben = { takte, simd, matrix, watt };
  new Trainer("Trainer: Rechenleistung", (stufe) => aufgaben[stufe === "mix" ? aus(Object.keys(aufgaben)) : stufe](), {
    stufen: [["takte", "Takte"], ["simd", "SIMD"], ["matrix", "Matrix"], ["watt", "pro Watt"], ["mix", "Mischung"]],
  });
}
