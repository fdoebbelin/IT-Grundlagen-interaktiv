// Gemeinsame Bausteine aller Schaubilder: Farben, Bedienelemente, Bitlampen,
// Ablaufsteuerung, Trainer. Wird von schaubild.py vor jedem Schaubild geladen.
// Bedienelemente sind HTML-Elemente unter der Leinwand, damit sie auch per
// Tastatur und Bildschirmleser bedienbar sind.

// Farbsprache des Kurses. Jede Farbe hat überall dieselbe Bedeutung, und
// keine Information steht nur in der Farbe.
const FARBE = {
  an: "#f2b705", //       1, Strom fließt, aktiv
  aus: "#d0d0d0", //      0, inaktiv
  daten: "#2f6fd6", //    Daten, Datenbus, Hostanteil
  adresse: "#2a9d5c", //  Adressen, Adressbus, Netzanteil
  steuerung: "#e0662b", // Steuersignale, Steuerbus, geborgte Bits
  ergebnis: "#8a4fbf", // Ergebnis
  text: "#222222",
  hell: "#6b6b6b", //     Nebentext, Beschriftungen
  flaeche: "#f6f6f4", //  Hintergrund der Leinwand
  rahmen: "#b8b8b8",
  richtig: "#1e7d4a",
  falsch: "#b3261e",
};

// ---------- Leinwand und Text ----------

/** Legt die Leinwand an und setzt die Grundeinstellungen für Text. */
function leinwand(breite, hoehe) {
  const l = createCanvas(breite, hoehe);
  textFont("sans-serif");
  textSize(15);
  textAlign(CENTER, CENTER);
  return l;
}

const _HOCH = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const _TIEF = "₀₁₂₃₄₅₆₇₈₉";
/** Hochgestellte Ziffern, etwa hoch(7) → "⁷" für 2⁷. */
const hoch = (n) => String(n).replace(/\d/g, (z) => _HOCH[z]).replace("-", "⁻");
/** Tiefgestellte Ziffern, etwa "1011" + tief(2) → "1011₂". */
const tief = (n) => String(n).replace(/\d/g, (z) => _TIEF[z]);

// ---------- Schnittstelle für Bildschirmleser und Tests ----------
// Was auf der Leinwand steht, sehen Bildschirmleser und Tests nicht. Deshalb
// beschreibt jedes Schaubild seinen Zustand zusätzlich als Text, und Stellen
// auf der Leinwand, die man anklicken kann, bekommen einen Namen.

let _zustand = null;
const KLICKZIELE = {};

/** Schreibt den Zustand als Text in #zustand (unsichtbar, für Bildschirmleser und Tests). */
function beschreibe(textInhalt) {
  if (!_zustand) {
    _zustand = createDiv("").id("zustand").addClass("zustand");
    _zustand.attribute("role", "status");
    _zustand.attribute("aria-live", "polite");
  }
  if (_zustand.elt.textContent !== textInhalt) _zustand.elt.textContent = textInhalt;
}

/** Meldet eine anklickbare Stelle der Leinwand unter einem Namen, etwa „Bit 128“. */
function klickziel(name, x, y) {
  KLICKZIELE[name] = { x, y };
}

/** Vergisst alle Klickziele. Am Anfang von draw(), wenn sich ihre Zahl ändern kann. */
function klickzieleNeu() {
  for (const name of Object.keys(KLICKZIELE)) delete KLICKZIELE[name];
}

// ---------- Bedienelemente (HTML) ----------

let _leiste = null;

/** Beginnt eine neue Zeile für Bedienelemente. Folgende Elemente landen darin. */
function leiste() {
  _leiste = createDiv("").addClass("leiste");
  return _leiste;
}

function _ziel() {
  return _leiste || leiste();
}

/** Knopf mit Beschriftung. aktion wird bei Klick, Eingabe- oder Leertaste aufgerufen. */
function knopf(beschriftung, aktion, titel = "") {
  const k = createButton(beschriftung).parent(_ziel());
  if (titel) k.attribute("title", titel);
  k.elt.addEventListener("click", () => aktion(k));
  return k;
}

/** Schieberegler. Liefert {wert(), setze(v), element}. aktion(wert) bei jeder Änderung. */
function regler(beschriftung, min, max, start, schritt = 1, aktion = () => {}, format = (w) => w) {
  const label = createElement("label", beschriftung).parent(_ziel());
  const r = createSlider(min, max, start, schritt).parent(label);
  r.attribute("aria-label", beschriftung);
  const anzeige = createSpan(format(start)).addClass("wert").parent(label);
  const melden = () => {
    anzeige.html(format(Number(r.value())));
    aktion(Number(r.value()));
  };
  r.elt.addEventListener("input", melden);
  return {
    element: r,
    wert: () => Number(r.value()),
    setze(v) {
      r.value(v);
      melden();
    },
  };
}

/**
 * Auswahlliste. optionen: Liste von Texten oder von [wert, text].
 * Liefert {wert(), setze(v), element}. aktion(wert) bei jeder Änderung.
 */
function auswahl(beschriftung, optionen, aktion = () => {}) {
  const label = createElement("label", beschriftung).parent(_ziel());
  const s = createSelect().parent(label);
  for (const o of optionen) {
    const [wert, text] = Array.isArray(o) ? o : [o, o];
    s.option(text, wert);
  }
  s.elt.addEventListener("change", () => aktion(s.value()));
  return {
    element: s,
    wert: () => s.value(),
    setze(v) {
      s.selected(String(v));
      aktion(s.value());
    },
  };
}

/** Eingabefeld. beiEingabe(text) bei jeder Änderung, beiEnter(text) bei Eingabetaste. */
function eingabefeld(beschriftung, { breite = 12, platzhalter = "", beiEingabe = () => {}, beiEnter = () => {} } = {}) {
  const label = createElement("label", beschriftung).parent(_ziel());
  const e = createInput("").parent(label);
  e.attribute("size", breite);
  e.attribute("spellcheck", "false");
  e.attribute("autocomplete", "off");
  if (platzhalter) e.attribute("placeholder", platzhalter);
  e.elt.addEventListener("input", () => beiEingabe(e.value()));
  e.elt.addEventListener("keydown", (ereignis) => {
    if (ereignis.key === "Enter") beiEnter(e.value());
  });
  return e;
}

// ---------- Zeichnen ----------

/** Eine Bitlampe: leuchtet gelb bei 1, grau bei 0, mit der Ziffer darin. */
function zeichneBit(x, y, d, wert) {
  push();
  if (wert) {
    noStroke();
    fill(242, 183, 5, 60);
    circle(x, y, d * 1.35);
  }
  stroke(wert ? "#b88a00" : "#9a9a9a");
  strokeWeight(2);
  fill(wert ? FARBE.an : FARBE.aus);
  circle(x, y, d);
  noStroke();
  fill(FARBE.text);
  textAlign(CENTER, CENTER);
  textSize(d * 0.45);
  textStyle(BOLD);
  text(wert ? "1" : "0", x, y + 1);
  pop();
}

/** Kasten mit Überschrift, etwa für Blockschaltbilder. */
function kasten(x, y, b, h, titel = "", farbe = FARBE.rahmen) {
  push();
  stroke(farbe);
  strokeWeight(2);
  fill(255);
  rect(x, y, b, h, 8);
  if (titel) {
    noStroke();
    fill(FARBE.text);
    textAlign(CENTER, TOP);
    textStyle(BOLD);
    textSize(14);
    text(titel, x + b / 2, y + 8);
  }
  pop();
}

/** Pfeil von (x1, y1) nach (x2, y2). */
function pfeil(x1, y1, x2, y2, farbe = FARBE.text, dicke = 2) {
  push();
  stroke(farbe);
  fill(farbe);
  strokeWeight(dicke);
  line(x1, y1, x2, y2);
  const winkel = atan2(y2 - y1, x2 - x1);
  translate(x2, y2);
  rotate(winkel);
  noStroke();
  triangle(0, 0, -10 - dicke, -5 - dicke / 2, -10 - dicke, 5 + dicke / 2);
  pop();
}

/** Register oder anderer kleiner Speicherplatz: Name darüber, Wert im Feld. */
function registerfeld(x, y, b, h, name, wert, { farbe = FARBE.rahmen, aktiv = false, schrift = 16 } = {}) {
  push();
  textAlign(LEFT, BOTTOM);
  textSize(13);
  textStyle(NORMAL);
  noStroke();
  fill(FARBE.hell);
  text(name, x, y - 3);
  stroke(aktiv ? farbe : FARBE.rahmen);
  strokeWeight(aktiv ? 3 : 1.5);
  fill(255);
  rect(x, y, b, h, 4);
  noStroke();
  fill(FARBE.text);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(schrift);
  text(wert, x + b / 2, y + h / 2 + 1);
  pop();
}

/**
 * Speicher als Liste von Zellen mit Adresse. zellen: Liste von
 * { text, farbe, aktiv }, ab Adresse 0. zeiger: Adresse, auf die ein
 * beschrifteter Pfeil von links zeigt (Befehlszähler), oder null.
 */
function zellenliste(x, y, b, zeile, zellen, { titel = "Speicher", zeiger = null, zeigerText = "" } = {}) {
  kasten(x, y, b, 34 + zellen.length * zeile, titel);
  push();
  zellen.forEach((z, i) => {
    const oben = y + 29 + i * zeile;
    stroke(z.aktiv ? z.farbe : FARBE.rahmen);
    strokeWeight(z.aktiv ? 2.5 : 1);
    fill(255);
    rect(x + 8, oben, b - 16, zeile - 3, 3);
    noStroke();
    textSize(12);
    textAlign(LEFT, CENTER);
    fill(FARBE.hell);
    textStyle(NORMAL);
    text(String(i), x + 13, oben + zeile / 2 - 1);
    fill(z.farbe);
    textStyle(z.aktiv ? BOLD : NORMAL);
    text(z.text, x + 34, oben + zeile / 2 - 1);
  });
  if (zeiger !== null) {
    const mitte = y + 29 + zeiger * zeile + zeile / 2 - 1;
    pfeil(x - 26, mitte, x + 4, mitte, FARBE.adresse, 2);
    noStroke();
    fill(FARBE.adresse);
    textAlign(RIGHT, CENTER);
    textStyle(BOLD);
    textSize(12);
    text(zeigerText, x - 29, mitte);
  }
  pop();
}

/**
 * Quelltext mit Zeilennummern (Modul 51). markiert: Zeilennummer (ab 1) oder 0,
 * farbe: Farbe der Markierung, notiz: kurzer Text rechts an der markierten Zeile.
 */
function zeichneQuelltext(x, y, b, zeilen, { titel = "Quelltext", markiert = 0, farbe = FARBE.steuerung, notiz = "" } = {}) {
  const zeile = 30;
  kasten(x, y, b, 38 + zeilen.length * zeile, titel);
  push();
  zeilen.forEach((inhalt, i) => {
    const oben = y + 32 + i * zeile;
    const aktiv = markiert === i + 1;
    stroke(aktiv ? farbe : FARBE.rahmen);
    strokeWeight(aktiv ? 2.5 : 1);
    fill(255);
    rect(x + 8, oben, b - 16, zeile - 4, 3);
    noStroke();
    textAlign(LEFT, CENTER);
    textSize(12);
    fill(FARBE.hell);
    textStyle(NORMAL);
    text(String(i + 1), x + 14, oben + zeile / 2 - 2);
    textFont("monospace");
    textSize(16);
    fill(FARBE.text);
    textStyle(aktiv ? BOLD : NORMAL);
    text(inhalt, x + 34, oben + zeile / 2 - 2);
    textFont("sans-serif");
    if (aktiv && notiz) {
      textAlign(RIGHT, CENTER);
      textSize(11);
      textStyle(BOLD);
      fill(farbe);
      text(notiz, x + b - 14, oben + zeile / 2 - 2);
    }
  });
  pop();
}

/** Variablen als Liste „a = 7“, ohne Wert „–“. hervor: Name, der gerade einen Wert bekommen hat. */
function zeichneVariablen(x, y, b, namen, werte, { titel = "Variablen", hervor = "" } = {}) {
  const zeile = 24;
  kasten(x, y, b, 34 + namen.length * zeile, titel);
  push();
  textAlign(LEFT, CENTER);
  namen.forEach((name, i) => {
    const mitte = y + 40 + i * zeile;
    noStroke();
    textFont("monospace");
    textSize(15);
    textStyle(name === hervor ? BOLD : NORMAL);
    fill(name === hervor ? FARBE.ergebnis : FARBE.text);
    text(`${name} = ${werte[name] ?? "–"}`, x + 16, mitte);
  });
  textFont("sans-serif");
  pop();
}

/**
 * Der Kleine Klaus (Modul 24): Phasen, Register, Speicher und der Zugriff dazwischen.
 * z: Zustand aus Rechnen.klausLauf, programm: Eintrag aus Rechnen.KLAUS,
 * alsBits: Speicher und Befehlsregister als Bitmuster statt als Text zeigen.
 */
function zeichneKlaus(z, programm, alsBits = false) {
  // Phasen
  Object.entries(Rechnen.PHASEN).forEach(([phase, name], i) => {
    const aktiv = z.phase === phase;
    const x = 16 + i * 114;
    push();
    stroke(aktiv ? FARBE.steuerung : FARBE.rahmen);
    strokeWeight(aktiv ? 3 : 1);
    fill(255);
    rect(x, 12, 104, 28, 14);
    noStroke();
    fill(aktiv ? FARBE.text : FARBE.hell);
    textStyle(aktiv ? BOLD : NORMAL);
    textSize(14);
    text(`${i + 1} ${name}`, x + 52, 27);
    pop();
  });

  // Prozessor mit Registern
  kasten(16, 52, 332, 250, "Prozessor: Der Kleine Klaus");
  kasten(28, 80, 308, 100, "Steuerwerk", z.phase === "holen" || z.phase === "dekodieren" ? FARBE.steuerung : FARBE.rahmen);
  kasten(28, 190, 308, 100, "Rechenwerk", z.rechnung ? FARBE.daten : FARBE.rahmen);
  const sprung = z.phase === "ausfuehren" && z.befehl.op && z.befehl.op.startsWith("SPRINGE") && z.bz === z.befehl.adresse;
  registerfeld(40, 130, 92, 36, "Befehlszähler", String(z.bz), { farbe: FARBE.adresse, aktiv: z.phase === "holen" || sprung });
  const befehl = z.br === null ? "leer" : z.befehl && !alsBits ? (z.befehl.op ? Rechnen.befehlText(z.befehl) : "unbekannt") : Rechnen.musterText(z.br);
  registerfeld(144, 130, 182, 36, "Befehlsregister", befehl, { farbe: FARBE.steuerung, aktiv: z.phase === "holen" || z.phase === "dekodieren", schrift: befehl.length > 14 ? 11 : 16 });
  registerfeld(40, 240, 92, 36, "Akkumulator", String(z.akku), { farbe: FARBE.daten, aktiv: z.zugriff !== null && z.phase === "ausfuehren" });
  registerfeld(156, 240, 74, 36, "Null", String(z.null), { farbe: FARBE.ergebnis, aktiv: z.rechnung !== null });
  registerfeld(250, 240, 74, 36, "Übertrag", String(z.uebertrag), { farbe: FARBE.ergebnis, aktiv: z.rechnung !== null });

  // Speicher
  const zellen = z.speicher.map((byte, i) => {
    const istBefehl = i < programm.befehle.length;
    const name = programm.namen[i];
    let inhalt = "";
    if (alsBits) inhalt = Rechnen.musterText(byte) + (name ? `  (${name})` : "");
    else if (istBefehl) inhalt = Rechnen.befehlText(programm.befehle[i]);
    else if (name) inhalt = `${name} = ${byte}`;
    return { text: inhalt, farbe: istBefehl ? FARBE.steuerung : FARBE.daten, aktiv: z.zugriff !== null && z.zugriff.adresse === i };
  });
  zellenliste(400, 12, 226, 16, zellen, { zeiger: z.bz, zeigerText: "" });

  // Zugriff auf den Speicher
  if (z.zugriff) {
    const farbe = z.zugriff.art === "befehl" ? FARBE.steuerung : FARBE.daten;
    const y = 29 + 12 + z.zugriff.adresse * 16 + 7;
    const ziel = z.zugriff.art === "befehl" ? 148 : 258;
    if (z.zugriff.art === "schreiben") pfeil(336, ziel, 402, y, farbe, 3);
    else pfeil(400, y, 340, ziel, farbe, 3);
  }
}

// ---------- Bitreihe ----------

/**
 * Eine Reihe anklickbarer Bitlampen mit Stellenwerten darunter.
 * Das höchstwertige Bit steht links. wert ist die dargestellte Zahl.
 */
class Bitreihe {
  constructor({ x, y, anzahl = 8, abstand = 64, groesse = 44, wert = 0, stellenwerte = true, potenzen = true, schrift = 15, name = "Bit", beiAenderung = () => {} }) {
    Object.assign(this, { x, y, anzahl, abstand, groesse, stellenwerte, potenzen, schrift, name, beiAenderung });
    for (let stelle = 0; stelle < anzahl; stelle++) klickziel(`${name} ${2 ** stelle}`, this.xVon(stelle), y);
    this.wert = wert;
  }

  get breite() {
    return (this.anzahl - 1) * this.abstand;
  }

  /** x-Position der Lampe für die Stelle (0 = rechts). */
  xVon(stelle) {
    return this.x + (this.anzahl - 1 - stelle) * this.abstand;
  }

  bit(stelle) {
    return Math.floor(this.wert / 2 ** stelle) % 2;
  }

  setze(wert) {
    const grenze = 2 ** this.anzahl;
    this.wert = ((wert % grenze) + grenze) % grenze;
    this.beiAenderung(this.wert);
  }

  zeichne() {
    push();
    for (let stelle = 0; stelle < this.anzahl; stelle++) {
      const x = this.xVon(stelle);
      zeichneBit(x, this.y, this.groesse, this.bit(stelle));
      noStroke();
      textAlign(CENTER, CENTER);
      if (this.potenzen) {
        fill(FARBE.hell);
        textSize(this.schrift - 1);
        textStyle(NORMAL);
        text("2" + hoch(stelle), x, this.y - this.groesse * 0.5 - this.schrift);
      }
      if (this.stellenwerte) {
        fill(this.bit(stelle) ? FARBE.text : FARBE.hell);
        textSize(this.schrift);
        textStyle(this.bit(stelle) ? BOLD : NORMAL);
        // ohne Tausenderpunkt, damit alle Stellenwerte gleich aussehen und Platz haben
        text(String(2 ** stelle), x, this.y + this.groesse * 0.5 + this.schrift);
      }
    }
    pop();
  }

  /** Schaltet das Bit unter der Maus um. Liefert true, wenn eines getroffen wurde. */
  klick(mx, my) {
    for (let stelle = 0; stelle < this.anzahl; stelle++) {
      if (dist(mx, my, this.xVon(stelle), this.y) <= this.groesse * 0.6) {
        this.setze(this.wert ^ (2 ** stelle));
        return true;
      }
    }
    return false;
  }
}

// ---------- IPv4-Adressen (Block D) ----------

/**
 * Eingabefeld für eine IPv4-Adresse. adresse behält den letzten gültigen Wert,
 * hinweis ist die Meldung zu einer Fehleingabe, sonst leer.
 */
function adressfeld(beschriftung, start) {
  const f = { adresse: Rechnen.liesAdresse(start).adresse, hinweis: "" };
  const feld = eingabefeld(beschriftung, {
    breite: 16,
    platzhalter: start,
    beiEingabe: (t) => {
      const e = t.trim() === "" ? {} : Rechnen.liesAdresse(t);
      f.hinweis = e.fehler || "";
      if (e.adresse !== undefined) f.adresse = e.adresse;
    },
  });
  feld.value(start);
  f.setze = (adresse) => {
    f.adresse = adresse;
    f.hinweis = "";
    feld.value(Rechnen.adresseText(adresse));
  };
  /** Schaltet ein Bit um, stelle 0 ist ganz links. */
  f.kippe = (stelle) => f.setze((f.adresse ^ (2 ** (31 - stelle))) >>> 0);
  return f;
}

const ADRESSREIHE = { x: 98, schritt: 16, luecke: 8, hoehe: 22 };

/** Linke Kante der Bitzelle, stelle 0 ist ganz links, 31 ganz rechts. */
const adressbitX = (stelle) => ADRESSREIHE.x + stelle * ADRESSREIHE.schritt + Math.floor(stelle / 8) * ADRESSREIHE.luecke;

/** Grenze zwischen Netz- und Hostanteil, bei /8, /16, /24 mitten in der Lücke. */
const adressgrenzeX = (praefix) => adressbitX(praefix) - (praefix % 8 === 0 ? ADRESSREIHE.luecke / 2 : 0);

/**
 * 32 Bitzellen in einer Reihe, darüber die Oktette dezimal. praefix färbt den
 * Strich darunter: Netzanteil grün, Hostanteil blau. markiert: Stellen mit
 * rotem Rahmen. klickbar: meldet die Klickziele „Oktett 1 Bit 128“ usw.
 * geborgt: so viele Bits nach dem Netzanteil sind geborgt (orange, Modul 44),
 * dann sind nur sie anklickbar.
 */
function zeichneAdressreihe(y, titel, adresse, { praefix = null, dezimal = true, klickbar = false, markiert = [], geborgt = 0 } = {}) {
  const { schritt, hoehe } = ADRESSREIHE;
  push();
  noStroke();
  fill(FARBE.text);
  textAlign(LEFT, CENTER);
  textSize(14);
  text(titel, 12, y + hoehe / 2);
  textAlign(CENTER, CENTER);
  Rechnen.oktette(adresse).forEach((oktett, i) => {
    if (dezimal) {
      noStroke();
      fill(FARBE.text);
      textStyle(BOLD);
      textSize(15);
      text(oktett, adressbitX(i * 8) + 4 * schritt, y - 11);
    }
    for (let k = 0; k < 8; k++) {
      const stelle = i * 8 + k, x = adressbitX(stelle), bit = (oktett >> (7 - k)) & 1;
      const rot = markiert.includes(stelle);
      stroke(rot ? FARBE.falsch : "#9a9a9a");
      strokeWeight(rot ? 3 : 1);
      fill(bit ? FARBE.an : FARBE.aus);
      rect(x + 1, y, schritt - 2, hoehe, 3);
      noStroke();
      fill(FARBE.text);
      textStyle(BOLD);
      textSize(13);
      text(bit, x + schritt / 2, y + hoehe / 2 + 1);
      if (praefix !== null) {
        fill(stelle < praefix ? FARBE.adresse : stelle < praefix + geborgt ? FARBE.steuerung : FARBE.daten);
        rect(x, y + hoehe + 3, schritt, 4);
      }
      const erreichbar = !geborgt || (stelle >= praefix && stelle < praefix + geborgt);
      if (klickbar && erreichbar) klickziel(`Oktett ${i + 1} Bit ${2 ** (7 - k)}`, x + schritt / 2, y + hoehe / 2);
    }
  });
  pop();
}

/** Beschriftung „Netzanteil: 24 Bit“ und „Hostanteil: 8 Bit“ über oder unter einer Reihe. */
function zeichneAnteile(y, praefix) {
  push();
  noStroke();
  textStyle(BOLD);
  textSize(14);
  fill(FARBE.adresse);
  textAlign(LEFT, CENTER);
  text(`Netzanteil: ${praefix} Bit`, adressbitX(0), y);
  fill(FARBE.daten);
  textAlign(RIGHT, CENTER);
  text(`Hostanteil: ${32 - praefix} Bit`, adressbitX(31) + ADRESSREIHE.schritt, y);
  pop();
}

/** Gestrichelte Grenze zwischen Netz- und Hostanteil, durch jede Reihe bei y. */
function zeichneGrenze(praefix, ...reihen) {
  push();
  stroke(FARBE.text);
  strokeWeight(2);
  drawingContext.setLineDash([5, 3]);
  for (const y of reihen) line(adressgrenzeX(praefix), y - 3, adressgrenzeX(praefix), y + ADRESSREIHE.hoehe + 12);
  pop();
}

/** Stelle der angeklickten Bitzelle in der Reihe bei y, sonst −1. */
function adressbitBei(mx, my, y) {
  if (my < y || my > y + ADRESSREIHE.hoehe) return -1;
  for (let stelle = 0; stelle < 32; stelle++) {
    if (mx >= adressbitX(stelle) && mx < adressbitX(stelle) + ADRESSREIHE.schritt) return stelle;
  }
  return -1;
}

/** Auswahl „Ausgangsnetz:“ (Modul 44). wert() liefert {netz, praefix, name}. */
function ausgangsnetz(aktion = () => {}) {
  const a = auswahl("Ausgangsnetz:", Rechnen.AUSGANGSNETZE.map((n) => n.name), aktion);
  return { wert: () => Rechnen.AUSGANGSNETZE.find((n) => n.name === a.wert()) };
}

/**
 * Farbe eines Subnetzes nach seiner Größe: tiefe 0 (ganzes Netz) kräftig blau,
 * tiefe 6 sehr hell. Liefert [Füllfarbe, Textfarbe].
 */
function subnetzfarbe(tiefe) {
  return [lerpColor(color(FARBE.daten), color("#eef4fd"), constrain(tiefe / 6, 0, 1)), tiefe < 2 ? "#ffffff" : FARBE.text];
}

/** Rote Meldung zu einer Fehleingabe, sonst der normale Text. */
function zeichneHinweis(hinweis, normal, y, hoehe = 44) {
  push();
  noStroke();
  fill(hinweis ? FARBE.falsch : FARBE.text);
  textAlign(LEFT, TOP);
  textSize(15);
  text(hinweis || normal, 16, y, width - 32, hoehe);
  pop();
}

// ---------- Ablauf: Schritt für Schritt ----------

/**
 * Steuerleiste für Abläufe: Anfang, zurück, weiter, abspielen, Tempo.
 * schritt läuft von 0 (Anfangszustand) bis anzahl. beiSchritt(schritt) wird
 * nach jeder Änderung aufgerufen. Das Schaubild zeichnet in draw() einfach
 * den Zustand zu ablauf.schritt. Für Übergänge merkt sich der Ablauf den
 * vorigen Schritt (vorher), und fortschritt() läuft nach jeder Änderung
 * gleichmäßig von 0 bis 1.
 */
class Ablauf {
  constructor(anzahl, { beiSchritt = () => {}, tempo = 1 } = {}) {
    this.anzahl = anzahl;
    this.schritt = 0;
    this.vorher = 0;
    this.seit = 0;
    this.beiSchritt = beiSchritt;
    this._uhr = null;
    leiste();
    knopf("⏮", () => this.geheZu(0), "zum Anfang");
    knopf("◀", () => this.geheZu(this.schritt - 1), "einen Schritt zurück");
    knopf("▶", () => this.geheZu(this.schritt + 1), "einen Schritt weiter");
    this._spielen = knopf("▶▶ abspielen", () => (this.laeuft ? this.anhalten() : this.abspielen()));
    this._tempo = regler("Tempo", 1, 5, tempo, 1);
    this._anzeige = createSpan("").addClass("schrittanzeige").parent(_ziel());
    this._melden();
  }

  get laeuft() {
    return this._uhr !== null;
  }

  get fertig() {
    return this.schritt >= this.anzahl;
  }

  geheZu(schritt) {
    this.vorher = this.schritt;
    this.schritt = constrain(schritt, 0, this.anzahl);
    this.seit = millis();
    this._melden();
  }

  /** Läuft nach jedem Schritt in dauer Millisekunden von 0 bis 1 (für Übergänge). */
  fortschritt(dauer = 500) {
    return constrain((millis() - this.seit) / dauer, 0, 1);
  }

  /** Neue Schrittzahl, etwa wenn sich die Eingabe geändert hat. Beginnt von vorn. */
  neu(anzahl) {
    this.anhalten();
    this.anzahl = anzahl;
    this.geheZu(0);
  }

  abspielen() {
    if (this.fertig) this.geheZu(0);
    this._spielen.html("⏸ anhalten").addClass("an");
    const takt = () => {
      if (this.fertig) return this.anhalten();
      this.geheZu(this.schritt + 1);
      this._uhr = setTimeout(takt, 1600 / this._tempo.wert());
    };
    this._uhr = setTimeout(takt, 1600 / this._tempo.wert());
  }

  anhalten() {
    clearTimeout(this._uhr);
    this._uhr = null;
    this._spielen.html("▶▶ abspielen").removeClass("an");
  }

  _melden() {
    this._anzeige.html(`Schritt ${this.schritt} von ${this.anzahl}`);
    this.beiSchritt(this.schritt);
  }
}

// ---------- Trainer ----------

/**
 * Übungsaufgaben mit Prüfung. erzeuge(stufe) liefert eine Aufgabe:
 *   { frage: "HTML-Text", loesung: "Text der Lösung",
 *     pruefe: (eingabe) => true/false,   // optional, sonst Textvergleich
 *     hinweis: (eingabe) => "Text",      // optional: Eingabe zurückweisen, ohne zu werten
 *     rechenweg: ["Zeile", ...] }
 * stufen: Liste von [wert, text] für die Auswahl des Schwierigkeitsgrads.
 */
class Trainer {
  constructor(titel, erzeuge, { stufen = null, platzhalter = "" } = {}) {
    this.erzeuge = erzeuge;
    this.richtig = 0;
    this.gesamt = 0;
    this.box = createDiv("").addClass("trainer");
    createElement("strong", titel).parent(this.box);
    _leiste = createDiv("").addClass("leiste").parent(this.box);
    if (stufen) this.stufe = auswahl("Stufe:", stufen, () => this.neu());
    knopf("Neue Aufgabe", () => this.neu());
    this.frage = createP("").addClass("frage").parent(this.box);
    _leiste = createDiv("").addClass("leiste").parent(this.box);
    this.eingabe = eingabefeld("Deine Antwort:", { breite: 18, platzhalter, beiEnter: () => this.pruefen() });
    knopf("Prüfen", () => this.pruefen());
    knopf("Rechenweg zeigen", () => this.zeigeRechenweg());
    this.rueckmeldung = createP("").addClass("rueckmeldung").parent(this.box);
    this.rechenweg = createElement("pre", "").addClass("rechenweg").parent(this.box);
    this.stand = createSpan("").addClass("stand").parent(this.box);
    _leiste = null;
    this.neu();
  }

  neu() {
    this.aufgabe = this.erzeuge(this.stufe ? this.stufe.wert() : undefined);
    this.gewertet = false;
    this.frage.html(this.aufgabe.frage);
    this.eingabe.value("");
    this.rueckmeldung.html("").removeClass("richtig").removeClass("falsch");
    this.rechenweg.html("");
    this._stand();
  }

  pruefen() {
    const eingabe = this.eingabe.value().trim();
    if (eingabe === "") {
      this.rueckmeldung.html("Gib zuerst eine Antwort ein.").removeClass("richtig").removeClass("falsch");
      return;
    }
    const hinweis = this.aufgabe.hinweis?.(eingabe);
    if (hinweis) {
      this.rueckmeldung.html(hinweis).removeClass("richtig").removeClass("falsch");
      return;
    }
    const pruefe = this.aufgabe.pruefe || ((e) => e.replace(/\s/g, "").toLowerCase() === String(this.aufgabe.loesung).replace(/\s/g, "").toLowerCase());
    const ok = pruefe(eingabe);
    if (!this.gewertet) {
      this.gesamt++;
      if (ok) this.richtig++;
      this.gewertet = true;
    }
    this.rueckmeldung
      .html(ok ? "Richtig!" : "Noch nicht. Versuch es noch einmal oder lass dir den Rechenweg zeigen.")
      .removeClass(ok ? "falsch" : "richtig")
      .addClass(ok ? "richtig" : "falsch");
    this._stand();
  }

  zeigeRechenweg() {
    if (!this.gewertet) {
      this.gesamt++;
      this.gewertet = true;
    }
    const zeilen = [...(this.aufgabe.rechenweg || []), "", `Lösung: ${this.aufgabe.loesung}`];
    this.rechenweg.elt.textContent = zeilen.join("\n");
    this._stand();
  }

  _stand() {
    this.stand.html(this.gesamt ? `${this.richtig} von ${this.gesamt} Aufgaben richtig` : "");
  }
}
