// Modul 43, Teil 6: private, besondere und öffentliche Adressen.

const BEISPIELE = ["10.1.2.3", "172.16.0.1", "172.32.0.1", "192.168.0.1", "127.0.0.1", "169.254.7.9", "8.8.8.8"];
const BEDEUTUNG = {
  privat: "Frei nutzbar in jedem Firmen- oder Heimnetz. Im Internet wird sie nicht weitergeleitet.",
  Loopback: "Der eigene Rechner. Pakete an diese Adresse verlassen ihn nicht.",
  "Link-Local (APIPA)": "Selbst vergeben, meist weil kein DHCP-Server geantwortet hat. Gilt nur im eigenen Netz.",
  Multicast: "Geht an eine Gruppe von Empfängern, nicht an ein einzelnes Gerät.",
  reserviert: "Für besondere Zwecke vorgesehen, etwa für Beispiele in Anleitungen oder für Netze von Anbietern.",
  öffentlich: "Weltweit eindeutig und im Internet erreichbar. Die Adressen werden zentral vergeben.",
};
let feld, naechstes = 0;

function setup() {
  leinwand(640, 330);
  leiste();
  feld = adressfeld("Adresse:", "192.168.10.77");
  knopf("nächstes Beispiel", () => {
    feld.setze(Rechnen.liesAdresse(BEISPIELE[naechstes]).adresse);
    naechstes = (naechstes + 1) % BEISPIELE.length;
  });
}

function draw() {
  background(FARBE.flaeche);
  const { art, bereich } = Rechnen.adressart(feld.adresse), t = Rechnen.adresseText;
  noStroke();
  fill(FARBE.text);
  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textSize(15);
  text("Die drei privaten Bereiche", 16, 20);
  Rechnen.ADRESSBEREICHE.filter((b) => b.art === "privat").forEach((b, i) => {
    const y = 38 + i * 42, passt = b === bereich, e = Rechnen.netzVon(b.netz, b.praefix);
    stroke(passt ? FARBE.adresse : FARBE.rahmen);
    strokeWeight(passt ? 4 : 1);
    fill(255);
    rect(16, y, 608, 34, 6);
    noStroke();
    fill(FARBE.text);
    textStyle(passt ? BOLD : NORMAL);
    text(b.name, 28, y + 18);
    text(`${t(e.netz)} bis ${t(e.broadcast)}`, 190, y + 18);
    if (passt) {
      fill(FARBE.adresse);
      textAlign(RIGHT, CENTER);
      text("✓ hier", 612, y + 18);
      textAlign(LEFT, CENTER);
    }
  });
  kasten(16, 176, 608, 84);
  noStroke();
  fill(FARBE.text);
  textStyle(BOLD);
  textSize(18);
  text(`${t(feld.adresse)}: ${art}`, 28, 198);
  textStyle(NORMAL);
  textSize(14);
  fill(FARBE.hell);
  textAlign(RIGHT, CENTER);
  text(bereich ? `Bereich ${bereich.name}` : "in keinem besonderen Bereich", 612, 198);
  fill(FARBE.text);
  textAlign(LEFT, TOP);
  text(BEDEUTUNG[art], 28, 216, 584, 40);
  textAlign(CENTER, CENTER);
  zeichneHinweis(feld.hinweis, "Tippe eine Adresse ein oder geh die Beispiele durch.", 276);
  beschreibe(`${t(feld.adresse)}: ${art}.` + (bereich ? ` Bereich ${bereich.name}.` : "") + (feld.hinweis ? ` Hinweis: ${feld.hinweis}` : ""));
}
