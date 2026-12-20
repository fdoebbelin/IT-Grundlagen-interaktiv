// Modul 10, Teil 2: Zählwerk mit wählbarer Basis.
// Jede Rolle hat so viele Ziffern, wie die Basis angibt. Läuft eine Rolle
// über, springt sie auf 0 und die nächste Rolle links zählt eins weiter.

const ROLLEN = 6;
const ROLLE_B = 74, ROLLE_H = 96, ABSTAND = 90, ROLLE_Y = 70;
const TAKTE = [1, 2, 4, 8, 16]; // Zählschritte pro Sekunde je Tempostufe

let basis = 10;
let zahl = 0;
let geaendert = [];
let ueberlauf = -9999;
let uhr = null;
let zaehlKnopf, tempo;

function setup() {
  leinwand(640, 300);
  geaendert = Array(ROLLEN).fill(-9999);
  leiste();
  auswahl("Basis:", [10, 9, 8, 7, 6, 5, 4, 3, 2].map((b) => [b, `${b}er-System`]), (w) => {
    basis = Number(w);
    zahl = 0;
    geaendert.fill(-9999);
  });
  knopf("+1", () => zaehle(1));
  knopf("−1", () => zaehle(-1));
  zaehlKnopf = knopf("▶▶ zählen", () => (uhr ? anhalten() : starten()));
  tempo = regler("Tempo", 1, 5, 2, 1, () => { if (uhr) { anhalten(); starten(); } });
  knopf("auf 0", () => { zahl = 0; geaendert.fill(-9999); });
}

function starten() {
  zaehlKnopf.html("⏸ anhalten").addClass("an");
  uhr = setInterval(() => zaehle(1), 1000 / TAKTE[tempo.wert() - 1]);
}

function anhalten() {
  clearInterval(uhr);
  uhr = null;
  zaehlKnopf.html("▶▶ zählen").removeClass("an");
}

function zaehle(d) {
  const grenze = basis ** ROLLEN;
  const neu = (zahl + d + grenze) % grenze;
  if (zahl + d >= grenze) ueberlauf = millis();
  const alt = Rechnen.ziffern(zahl, basis, ROLLEN);
  const jetzt = Rechnen.ziffern(neu, basis, ROLLEN);
  for (let i = 0; i < ROLLEN; i++) if (alt[i] !== jetzt[i]) geaendert[i] = millis();
  zahl = neu;
}

function draw() {
  background(FARBE.flaeche);
  const ziffern = Rechnen.ziffern(zahl, basis, ROLLEN);
  const links = width / 2 - ((ROLLEN - 1) * ABSTAND) / 2;

  for (let i = 0; i < ROLLEN; i++) {
    const x = links + i * ABSTAND;
    const stelle = ROLLEN - 1 - i;
    noStroke();
    fill(FARBE.hell);
    textSize(14);
    textStyle(NORMAL);
    text(`${basis}${hoch(stelle)}`, x, ROLLE_Y - 40);
    text(`= ${Rechnen.deutsch(basis ** stelle)}`, x, ROLLE_Y - 20);

    // Rolle mit kurzem Aufleuchten nach einer Änderung
    const glanz = constrain(1 - (millis() - geaendert[i]) / 400, 0, 1);
    stroke(FARBE.hell);
    strokeWeight(2);
    fill(lerpColor(color(255), color(FARBE.an), glanz));
    rect(x - ROLLE_B / 2, ROLLE_Y, ROLLE_B, ROLLE_H, 8);
    // angedeutete Nachbarziffern auf der Rolle
    noStroke();
    fill(FARBE.rahmen);
    textSize(16);
    text((ziffern[i] + basis - 1) % basis, x, ROLLE_Y + 14);
    text((ziffern[i] + 1) % basis, x, ROLLE_Y + ROLLE_H - 14);
    fill(FARBE.text);
    textSize(44);
    textStyle(BOLD);
    text(ziffern[i], x, ROLLE_Y + ROLLE_H / 2 + 2);
  }

  noStroke();
  textStyle(NORMAL);
  textSize(17);
  fill(FARBE.text);
  const stand = ziffern.join("");
  text(`Zählerstand ${stand}${basis === 10 ? "" : tief(basis)}` + (basis === 10 ? "" : `  =  ${Rechnen.deutsch(zahl)} im Zehnersystem`), width / 2, 210);
  fill(FARBE.hell);
  textSize(15);
  const groesster = String(basis - 1).repeat(ROLLEN) + (basis === 10 ? "" : `${tief(basis)} = ${Rechnen.deutsch(basis ** ROLLEN - 1)}`);
  text(`Ziffern auf jeder Rolle: 0 bis ${basis - 1}.  Größter Stand: ${groesster}`, width / 2, 240);

  const voll = millis() - ueberlauf < 2500;
  beschreibe(`Basis ${basis}, Zählerstand ${stand}, im Zehnersystem ${zahl}.` + (voll ? " Überlauf: Das Zählwerk beginnt wieder bei 0." : ""));
  if (voll) {
    fill(FARBE.falsch);
    textStyle(BOLD);
    text("Überlauf: Das Zählwerk ist voll und beginnt wieder bei 0.", width / 2, 272);
  }
}
