// Fehlerprotokoll für die Umsetzungssitzung (TDG, siehe tests/TDG.md).
//
// Nach einem roten Lauf darf die Umsetzungssitzung erfahren, WAS nicht stimmt,
// aber nicht, WIE geprüft wird. Die normale Ausgabe von Playwright zeigt
// Testnamen und Zeilen aus den Testdateien. Dieses Skript liest stattdessen den
// JSON-Bericht und gibt je Fehler nur aus: welches Schaubild, was erwartet war,
// was beobachtet wurde. Keine Testnamen, keine Dateinamen, kein Testcode.
//
// Aufruf aus tests/:
//   PLAYWRIGHT_JSON_OUTPUT_NAME=ergebnisse/bericht.json npx playwright test schaubilder/23.spec.js --reporter=json --retries=0
//   node hilfen/fehlerprotokoll.js ergebnisse/bericht.json
//
// Vor dem Weitergeben trotzdem lesen: Der beobachtete Text stammt vom Schaubild
// und darf weiter, aber ein erwarteter Text verrät genau, was geprüft wird. Das
// ist gewollt (er steht ja so im Fachvertrag). Passt er nicht zum Fachvertrag,
// liegt der Fehler beim Test, und das Protokoll geht nicht an die Umsetzung.

const fs = require("node:fs");

const datei = process.argv[2] ?? "ergebnisse/bericht.json";
if (!fs.existsSync(datei)) {
  console.error(`Kein Bericht in ${datei}. Erst die Tests mit --reporter=json laufen lassen (siehe Kopf dieser Datei).`);
  process.exit(2);
}
const bericht = JSON.parse(fs.readFileSync(datei, "utf-8"));

const ohneFarbe = (text) => text.replace(/\u001b\[[0-9;]*m/g, "");

/** Alle Tests mit dem Titel ihrer obersten Gruppe (dort steht der Name des Schaubilds). */
function* tests(suite, gruppe) {
  for (const spec of suite.specs ?? []) for (const t of spec.tests) yield { gruppe, t };
  for (const unter of suite.suites ?? []) yield* tests(unter, gruppe);
}

function* alleTests(bericht) {
  for (const datei of bericht.suites ?? []) {
    for (const spec of datei.specs ?? []) for (const t of spec.tests) yield { gruppe: null, t };
    for (const gruppe of datei.suites ?? []) yield* tests(gruppe, gruppe.title);
  }
}

/**
 * Aus einer Fehlermeldung nur Erwartung und Beobachtung, ohne Aufrufprotokoll und Code.
 * Playwright schreibt kurze Werte als „Expected: …“ / „Received: …“, längere Texte
 * als Diff: Zeilen mit „- “ erwartet, „+ “ beobachtet, „  “ beides.
 */
function kern(fehler) {
  const zeilen = ohneFarbe(fehler.message ?? "").split("\n");
  const kopf = zeilen.findIndex((z) => /^- Expected/.test(z));
  if (kopf >= 0 && /^\+ Received/.test(zeilen[kopf + 1] ?? "")) {
    const erwartet = [], beobachtet = [];
    for (const z of zeilen.slice(kopf + 2)) {
      if (/^Call log:/.test(z) || /^\s*>?\s*\d+ \|/.test(z)) break;
      if (z.startsWith("- ")) erwartet.push(z.slice(2));
      else if (z.startsWith("+")) beobachtet.push(z.slice(2));
      else if (z.startsWith("  ")) { erwartet.push(z.slice(2)); beobachtet.push(z.slice(2)); }
    }
    const fassen = (liste) => `"${liste.join(" ").replace(/\s+/g, " ").trim()}"`;
    return [`Expected: ${fassen(erwartet)}`, `Received: ${fassen(beobachtet)}`];
  }
  const behalten = zeilen.filter((z) => /^\s*(Expected|Received)[^:]*:/.test(z)).map((z) => z.trim());
  if (behalten.length) return behalten;
  // Andere Fehler (Zeitüberschreitung, Ausnahme im Schaubild): erste Zeile ohne Pfade
  return [zeilen[0].replace(/\/\S+/g, "…")];
}

const funde = new Map();
for (const { gruppe, t } of alleTests(bericht)) {
  if (t.status !== "unexpected") continue;
  const letzter = t.results.at(-1);
  // Gruppen heißen „12-zweierkomplement: …“, der Teil vor dem Doppelpunkt ist das Schaubild.
  const schaubild = gruppe ? gruppe.split(":")[0].trim() : "ohne Gruppe";
  const eintrag = (letzter.errors?.length ? letzter.errors : [letzter.error]).filter(Boolean).map(kern);
  if (!funde.has(schaubild)) funde.set(schaubild, []);
  funde.get(schaubild).push(...eintrag);
}

if (funde.size === 0) {
  console.log("Keine Fehler im Bericht.");
  process.exit(0);
}

const zeilen = ["# Fehlerprotokoll", "", "Diese Beobachtungen passen nicht zum Fachvertrag. Prüfe das Schaubild gegen den Fachvertrag und behebe die Ursache.", ""];
for (const [schaubild, liste] of funde) {
  zeilen.push(`## ${schaubild}`, "");
  liste.forEach((fall, i) => {
    zeilen.push(`${i + 1}.`);
    for (const z of fall) {
      const [art, ...rest] = z.split(":");
      const wert = rest.join(":").trim();
      const name = art.startsWith("Expected") ? "erwartet" : art.startsWith("Received") ? "beobachtet" : null;
      zeilen.push(name ? `   - ${name}: ${wert}` : `   - ${z}`);
    }
  });
  zeilen.push("");
}
console.log(zeilen.join("\n"));
