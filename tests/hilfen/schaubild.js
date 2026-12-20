// Hilfsfunktionen für die Browsertests der Schaubilder.
//
// Wichtig für alle Hilfen, die etwas bedienen: p5 zeichnet nicht sofort, sondern
// beim nächsten Bildwechsel. Erst dann stehen neuer Zustand und neue Klickziele
// fest. Jede Bedienhilfe wartet deshalb am Ende mit naechstesBild() darauf.
//
// Ein Schaubild zeichnet auf eine Leinwand (canvas). Was dort steht, kann ein
// Test nicht lesen. Deshalb hat jedes Schaubild eine kleine Schnittstelle:
//   - #zustand: der aktuelle Zustand als Text (gemeinsam.js: beschreibe())
//   - Klickziele: benannte Stellen der Leinwand (gemeinsam.js: klickziel())
//   - Knöpfe, Regler, Auswahllisten und Eingabefelder mit Beschriftung
// Die Namen gehören zum Fachvertrag des Moduls (tests/fachvertraege/).

const { expect } = require("@playwright/test");

/** Öffnet ein Schaubild und wartet, bis es gezeichnet ist. Merkt sich JavaScript-Fehler. */
async function oeffne(page, name) {
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e)));
  await page.goto(`/schaubild/${name}.html`);
  await expect(page.locator("canvas, .trainer").first()).toBeVisible();
  page.fehler = fehler;
  return page;
}

/** Der Zustand des Schaubilds als Text (unsichtbares Element #zustand). */
function zustand(page) {
  return page.locator("#zustand");
}

/**
 * Wartet, bis p5 mindestens ein neues Bild gezeichnet hat. p5 zeichnet in
 * requestAnimationFrame. Nach zwei Bildwechseln ist draw() sicher gelaufen.
 * Nötig, weil die Klickziele erst in draw() an ihren neuen Platz rücken,
 * etwa wenn ein Regler die Zahl der Lampen geändert hat.
 */
async function naechstesBild(page) {
  await page.evaluate(() => new Promise((fertig) => requestAnimationFrame(() => requestAnimationFrame(fertig))));
}

/** Klickt auf eine benannte Stelle der Leinwand, etwa „Bit 128“. */
async function klicke(page, ziel) {
  await naechstesBild(page);
  const punkt = await page.evaluate((n) => KLICKZIELE[n] ?? null, ziel);
  if (!punkt) {
    const bekannt = await page.evaluate(() => Object.keys(KLICKZIELE).join(", "));
    throw new Error(`Kein Klickziel „${ziel}“. Bekannt: ${bekannt}`);
  }
  const box = await page.locator("canvas").boundingBox();
  await page.mouse.click(box.x + punkt.x, box.y + punkt.y);
  await naechstesBild(page);
}

/** Drückt n-mal den Knopf mit genau dieser Beschriftung. */
async function druecke(page, beschriftung, n = 1) {
  const knopf = page.getByRole("button", { name: beschriftung, exact: true });
  for (let i = 0; i < n; i++) await knopf.click();
  await naechstesBild(page);
}

/**
 * Stellt einen Schieberegler oder eine Auswahlliste mit Beschriftung auf einen Wert.
 * Ein Schieberegler (input type=range) lässt sich nicht mit fill() füllen. Der Test
 * setzt den Wert deshalb direkt und meldet ihn wie eine echte Bewegung mit „input“.
 */
async function stelle(page, beschriftung, wert) {
  const feld = page.getByRole("slider", { name: beschriftung, exact: true })
    .or(page.getByRole("combobox", { name: beschriftung, exact: true }));
  const art = await feld.evaluate((e) => e.tagName);
  if (art === "SELECT") await feld.selectOption(String(wert));
  else {
    await feld.evaluate((e, w) => {
      e.value = w;
      e.dispatchEvent(new Event("input", { bubbles: true }));
    }, String(wert));
  }
  await naechstesBild(page);
}

/** Tippt Text in ein Eingabefeld mit Beschriftung, wie eine Person es täte. */
async function tippe(page, beschriftung, text) {
  const feld = page.getByRole("textbox", { name: beschriftung, exact: true });
  await feld.fill("");
  await feld.pressSequentially(String(text));
  await naechstesBild(page);
}

/** Am Ende jedes Tests: keine Meldung in der roten Fehlerzeile, kein JavaScript-Fehler. */
async function ohneFehler(page) {
  await expect(page.locator("#fehler .fehler")).toHaveCount(0);
  expect(page.fehler ?? []).toEqual([]);
}

/**
 * Löst die aktuelle Trainer-Aufgabe: Rechenweg zeigen, Lösung ablesen.
 * Liefert den Text nach „Lösung:“.
 */
async function trainerLoesung(page) {
  await druecke(page, "Rechenweg zeigen");
  const text = await page.locator(".rechenweg").textContent();
  return text.split("Lösung:").pop().trim();
}

/**
 * Stellt eine Stufe ein und löst `anzahl` neue Aufgaben mit der gezeigten Lösung.
 * Steht hinter der Lösung eine zweite Schreibweise in Klammern, etwa
 * „0010 1101 (oder 101101)“, wird der Teil vor der Klammer eingetippt.
 * Jede Aufgabe muss als richtig erkannt werden: Lösung und Prüfung passen zusammen.
 */
async function loeseAufgaben(page, stufe, anzahl = 10) {
  if (stufe) await stelle(page, "Stufe:", stufe);
  for (let i = 0; i < anzahl; i++) {
    await druecke(page, "Neue Aufgabe");
    const loesung = (await trainerLoesung(page)).split(" (")[0];
    await tippe(page, "Deine Antwort:", loesung);
    await druecke(page, "Prüfen");
    await expect(page.locator(".rueckmeldung"), `Stufe ${stufe}, Lösung „${loesung}“`).toHaveText("Richtig!");
  }
}

module.exports = { naechstesBild, oeffne, zustand, klicke, druecke, stelle, tippe, ohneFehler, trainerLoesung, loeseAufgaben };
