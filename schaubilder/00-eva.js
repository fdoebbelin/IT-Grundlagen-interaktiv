// Modul 00: Eingabe – Verarbeitung – Ausgabe als Ablauf zum Durchklicken.

const STATIONEN = [
  { titel: "Eingabe", unter: "Taste", x: 30 },
  { titel: "Verarbeitung", unter: "Prozessor", x: 240 },
  { titel: "Ausgabe", unter: "Lampe", x: 450 },
];
const KASTEN_B = 160, KASTEN_H = 100, KASTEN_Y = 40;
const ERKLAERUNG = [
  "Alles ruht. Drücke ▶, um den Ablauf Schritt für Schritt zu sehen.",
  "Eingabe: Jemand drückt die Taste. Ein Signal entsteht.",
  "Verarbeitung: Der Prozessor prüft das Signal und entscheidet: Lampe an.",
  "Ausgabe: Die Lampe leuchtet. Mit ⏮ beginnt der Ablauf von vorn.",
];

let ablauf;

function setup() {
  leinwand(640, 230);
  ablauf = new Ablauf(3);
}

function draw() {
  background(FARBE.flaeche);
  const s = ablauf.schritt;

  for (let i = 0; i < STATIONEN.length; i++) {
    const st = STATIONEN[i];
    kasten(st.x, KASTEN_Y, KASTEN_B, KASTEN_H, st.titel, s === i + 1 ? FARBE.daten : FARBE.rahmen);
    noStroke();
    fill(FARBE.hell);
    textSize(14);
    textStyle(NORMAL);
    text(st.unter, st.x + KASTEN_B / 2, KASTEN_Y + 40);
    if (i < STATIONEN.length - 1) {
      const y = KASTEN_Y + KASTEN_H / 2;
      pfeil(st.x + KASTEN_B + 6, y, STATIONEN[i + 1].x - 6, y, FARBE.hell);
    }
  }

  // Die Taste ist ab Schritt 1 gedrückt.
  const taste = STATIONEN[0];
  const gedrueckt = s >= 1 ? 3 : 0;
  push();
  stroke(FARBE.hell);
  fill(s >= 1 ? FARBE.daten : 255);
  rect(taste.x + KASTEN_B / 2 - 22, KASTEN_Y + 58 + gedrueckt, 44, 26 - gedrueckt, 5);
  pop();

  // Die Lampe leuchtet ab Schritt 3.
  zeichneBit(STATIONEN[2].x + KASTEN_B / 2, KASTEN_Y + 72, 30, s >= 3 ? 1 : 0);

  // Das Signal wandert als Punkt unter den Kästen von Station zu Station.
  if (s >= 1) {
    const von = STATIONEN[constrain(ablauf.vorher, 1, 3) - 1].x;
    const nach = STATIONEN[s - 1].x;
    const x = lerp(von, nach, ablauf.fortschritt()) + KASTEN_B / 2;
    noStroke();
    fill(FARBE.daten);
    circle(x, KASTEN_Y + KASTEN_H + 20, 16);
  }

  noStroke();
  fill(FARBE.text);
  textSize(16);
  text(ERKLAERUNG[s], width / 2, height - 28);
  beschreibe(`Schritt ${s} von 3. ${ERKLAERUNG[s]}`);
}
