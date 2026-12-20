// Gemeinsame Bausteine aller Schaubilder: Farben, Bedienelemente, Bitlampen,
// Ablaufsteuerung, Trainer. Wird von schaubild.py vor jedem Schaubild geladen.
// Bedienelemente sind HTML-Elemente unter der Leinwand, damit sie auch per
// Tastatur und Bildschirmleser bedienbar sind.

// Farbsprache des Kurses. Jede Farbe hat überall dieselbe Bedeutung, und
// keine Information steht nur in der Farbe.
const FARBE = {
  an: "#f2b705", //       1, Strom fließt, aktiv
  aus: "#d0d0d0", //      0, inaktiv
  daten: "#2f6fd6", //    Daten, Datenbus
  adresse: "#2a9d5c", //  Adressen, Adressbus, Netzanteil
  steuerung: "#e0662b", // Steuersignale, Steuerbus
  ergebnis: "#8a4fbf", // Ergebnis, Hostanteil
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
