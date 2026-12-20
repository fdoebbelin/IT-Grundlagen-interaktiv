// Rechenfunktionen der Schaubilder, ohne p5.js. Sie laufen im Schaubild und
// in Node (werkzeuge/rechnen.test.js prüft sie gegen Referenzwerte).
// Alles, was ein Schaubild ausrechnet und anzeigt, gehört hierher, damit es
// getestet ist.

const Rechnen = (() => {
  const ZIFFERN = "0123456789ABCDEF";

  /** Zahl (ganz, >= 0) als Text zur Basis 2 bis 16, Ziffern über 9 als A–F. */
  function zuBasis(zahl, basis, mindestStellen = 1) {
    pruefeBasis(basis);
    if (!Number.isSafeInteger(zahl) || zahl < 0) throw new RangeError(`keine natürliche Zahl: ${zahl}`);
    let text = "";
    do {
      text = ZIFFERN[zahl % basis] + text;
      zahl = Math.floor(zahl / basis);
    } while (zahl > 0);
    return text.padStart(mindestStellen, "0");
  }

  /**
   * Text zur Basis 2 bis 16 als Zahl. Leerzeichen, Unterstriche und Punkte
   * zwischen Zifferngruppen sind erlaubt. Liefert NaN bei ungültiger Eingabe.
   */
  function vonBasis(text, basis) {
    pruefeBasis(basis);
    const sauber = String(text).replace(/[\s_.]/g, "").toUpperCase();
    if (sauber === "") return NaN;
    let wert = 0;
    for (const zeichen of sauber) {
      const ziffer = ZIFFERN.indexOf(zeichen);
      if (ziffer < 0 || ziffer >= basis) return NaN;
      wert = wert * basis + ziffer;
    }
    return Number.isSafeInteger(wert) ? wert : NaN;
  }

  /** Ziffern einer Zahl als Liste, höchste Stelle zuerst. */
  function ziffern(zahl, basis, mindestStellen = 1) {
    return [...zuBasis(zahl, basis, mindestStellen)].map((z) => ZIFFERN.indexOf(z));
  }

  /**
   * Zerlegung in Stellenwerte, höchste Stelle zuerst:
   * [{ziffer, stelle, stellenwert, beitrag}], beitrag = ziffer · basis^stelle.
   */
  function zerlegung(zahl, basis, mindestStellen = 1) {
    const liste = ziffern(zahl, basis, mindestStellen);
    return liste.map((ziffer, i) => {
      const stelle = liste.length - 1 - i;
      const stellenwert = basis ** stelle;
      return { ziffer, stelle, stellenwert, beitrag: ziffer * stellenwert };
    });
  }

  /**
   * Schritte der Restwertmethode: fortgesetzt durch die Basis teilen.
   * [{dividend, quotient, rest}]. Die Reste von unten nach oben gelesen
   * ergeben die Zahl zur neuen Basis. Für 0 gibt es einen Schritt 0 : b = 0 Rest 0.
   */
  function restwertSchritte(zahl, basis) {
    pruefeBasis(basis);
    const schritte = [];
    do {
      const quotient = Math.floor(zahl / basis);
      schritte.push({ dividend: zahl, quotient, rest: zahl % basis });
      zahl = quotient;
    } while (zahl > 0);
    return schritte;
  }

  /**
   * Schritte der Subtraktionsmethode: von der höchsten Stelle an prüfen, ob
   * der Stellenwert in den Rest passt. [{stellenwert, vorher, passt, nachher}]
   */
  function subtraktionsSchritte(zahl, mindestStellen = 1) {
    const stellen = Math.max(mindestStellen, bitsNoetig(zahl));
    const schritte = [];
    let rest = zahl;
    for (let stelle = stellen - 1; stelle >= 0; stelle--) {
      const stellenwert = 2 ** stelle;
      const passt = stellenwert <= rest;
      schritte.push({ stellenwert, vorher: rest, passt, nachher: passt ? rest - stellenwert : rest });
      if (passt) rest -= stellenwert;
    }
    return schritte;
  }

  /** Wie viele Bit braucht man mindestens, um die Zahlen 0 bis groesste darzustellen? */
  function bitsNoetig(groesste) {
    if (!Number.isSafeInteger(groesste) || groesste < 0) throw new RangeError(`keine natürliche Zahl: ${groesste}`);
    let bits = 1;
    while (2 ** bits <= groesste) bits++;
    return bits;
  }

  /** Text in Gruppen zu je laenge Zeichen von rechts, z. B. "1011 0110". */
  function gruppiere(text, laenge = 4, trenner = " ") {
    const teile = [];
    for (let ende = text.length; ende > 0; ende -= laenge) teile.unshift(text.slice(Math.max(0, ende - laenge), ende));
    return teile.join(trenner);
  }

  /** Zahl mit deutschen Tausenderpunkten, unabhängig von der Spracheinstellung. */
  function deutsch(zahl) {
    const [ganz, nach] = String(zahl).split(".");
    const vorzeichen = ganz.startsWith("-") ? "-" : "";
    const ziffernText = ganz.replace("-", "");
    const mitPunkten = ziffernText.length > 4 ? gruppiere(ziffernText, 3, ".") : ziffernText;
    return vorzeichen + mitPunkten + (nach ? "," + nach : "");
  }

  // ---------- Rechnen mit fester Bitbreite (Modul 12) ----------

  /** Bitmuster auf bits Stellen begrenzen: 0 bis 2^bits − 1, negative Werte wickeln herum. */
  function begrenze(muster, bits) {
    const grenze = 2 ** bits;
    return ((muster % grenze) + grenze) % grenze;
  }

  /**
   * Schriftliche Addition zweier Bitmuster mit bits Stellen.
   * spalten: von rechts (Stelle 0) nach links, je {stelle, a, b, ein, summe, aus}.
   * ergebnis: die unteren bits Stellen. uebertrag: Übertrag aus der obersten
   * Stelle (Ergebnis passt ohne Vorzeichen nicht). ueberlauf: Ergebnis passt
   * mit Vorzeichen (Zweierkomplement) nicht.
   */
  function addiere(a, b, bits, uebertragEin = 0) {
    a = begrenze(a, bits);
    b = begrenze(b, bits);
    const spalten = [];
    let ein = uebertragEin ? 1 : 0;
    let ergebnis = 0;
    for (let stelle = 0; stelle < bits; stelle++) {
      const x = Math.floor(a / 2 ** stelle) % 2;
      const y = Math.floor(b / 2 ** stelle) % 2;
      const gesamt = x + y + ein;
      const spalte = { stelle, a: x, b: y, ein, summe: gesamt % 2, aus: gesamt >= 2 ? 1 : 0 };
      spalten.push(spalte);
      ergebnis += spalte.summe * 2 ** stelle;
      ein = spalte.aus;
    }
    const vzA = mitVorzeichen(a, bits), vzB = mitVorzeichen(b, bits);
    const ueberlauf = (vzA < 0) === (vzB < 0) && (mitVorzeichen(ergebnis, bits) < 0) !== (vzA < 0);
    return { spalten, ergebnis, uebertrag: ein, ueberlauf };
  }

  /** Bitmuster als Zahl mit Vorzeichen (Zweierkomplement) lesen. */
  function mitVorzeichen(muster, bits) {
    muster = begrenze(muster, bits);
    return muster >= 2 ** (bits - 1) ? muster - 2 ** bits : muster;
  }

  /** Alle Bits umdrehen (Einerkomplement). */
  function invertiere(muster, bits) {
    return 2 ** bits - 1 - begrenze(muster, bits);
  }

  /** Zweierkomplement: alle Bits umdrehen und 1 addieren. Liefert das Muster für −x. */
  function zweierkomplement(muster, bits) {
    return begrenze(invertiere(muster, bits) + 1, bits);
  }

  /** Kleinste und größte Zahl mit Vorzeichen bei bits Stellen. */
  function bereichMitVorzeichen(bits) {
    return [-(2 ** (bits - 1)), 2 ** (bits - 1) - 1];
  }

  /**
   * Subtraktion a − b als Addition von a und dem Zweierkomplement von b.
   * Wie addiere(), dazu negB (Muster für −b). uebertrag = 1 heißt hier:
   * ohne Vorzeichen gelesen ist a ≥ b, das Ergebnis also gültig.
   */
  function subtrahiere(a, b, bits) {
    const negB = zweierkomplement(b, bits);
    const summe = addiere(a, negB, bits);
    const vzA = mitVorzeichen(a, bits), vzB = mitVorzeichen(b, bits);
    const [min, max] = bereichMitVorzeichen(bits);
    return { ...summe, negB, ueberlauf: vzA - vzB < min || vzA - vzB > max };
  }

  /**
   * Bitmuster um eine Stelle schieben. richtung "links" oder "rechts".
   * Liefert {ergebnis, heraus}: heraus ist das Bit, das hinausfällt.
   * Rechts wird von links eine 0 nachgeschoben (logisches Schieben).
   */
  function schiebe(muster, bits, richtung) {
    muster = begrenze(muster, bits);
    if (richtung === "links") {
      return { ergebnis: begrenze(muster * 2, bits), heraus: Math.floor(muster / 2 ** (bits - 1)) };
    }
    return { ergebnis: Math.floor(muster / 2), heraus: muster % 2 };
  }

  // ---------- Busse und Speicher (Modul 23) ----------

  const EINHEITEN = [["GiB", 2 ** 30], ["MiB", 2 ** 20], ["KiB", 2 ** 10], ["Byte", 1]];

  /** Wie viele Adressen hat ein Adressbus mit bits Leitungen? 2^bits */
  function adressen(bits) {
    if (!Number.isInteger(bits) || bits < 0 || bits > 52) throw new RangeError(`Adressbus mit ${bits} Bit`);
    return 2 ** bits;
  }

  /**
   * Speichergröße als Text mit Binärpräfix, etwa 65536 → "64 KiB".
   * Nimmt die größte Einheit, in der die Zahl ganz ist und mindestens 1 beträgt.
   */
  function groesseText(bytes) {
    if (!Number.isSafeInteger(bytes) || bytes < 0) throw new RangeError(`keine Bytezahl: ${bytes}`);
    for (const [einheit, faktor] of EINHEITEN) {
      if (bytes >= faktor && bytes % faktor === 0) return `${deutsch(bytes / faktor)} ${einheit}`;
    }
    return `${deutsch(bytes)} Byte`;
  }

  /**
   * Größenangabe als Bytezahl, etwa "64 KiB", "64kib", "65.536 Byte", "1 MiB", "0,5 KiB".
   * Erlaubt sind Byte (oder B), KiB, MiB und GiB, Groß- und Kleinschreibung egal.
   * Dezimale Einheiten (KB, MB) gelten nicht. Liefert NaN bei ungültiger Eingabe.
   */
  function liesGroesse(text) {
    const t = String(text).trim().replace(/\s+/g, " ");
    const m = t.match(/^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))? ?(byte|b|kib|mib|gib)$/i);
    if (!m) return NaN;
    const zahl = Number(m[1].replace(/\./g, "") + (m[2] ? "." + m[2] : ""));
    const faktor = { byte: 1, b: 1, kib: 2 ** 10, mib: 2 ** 20, gib: 2 ** 30 }[m[3].toLowerCase()];
    const bytes = zahl * faktor;
    return Number.isSafeInteger(bytes) ? bytes : NaN;
  }

  /** Wie viele Buszugriffe braucht es für bytes Byte über einen Datenbus mit bits Leitungen? */
  function zugriffe(bytes, datenbusBits) {
    if (!Number.isInteger(datenbusBits) || datenbusBits < 8 || datenbusBits % 8 !== 0) throw new RangeError(`Datenbus mit ${datenbusBits} Bit`);
    return Math.ceil(bytes / (datenbusBits / 8));
  }

  /**
   * Kleine Programme für die Schaubilder von Modul 23. Befehle stehen ab Adresse 0,
   * Daten ab Adresse 8. Jeder Befehl hat höchstens einen Datenzugriff.
   */
  const PROGRAMME = {
    addieren: {
      titel: "c = a + b",
      befehle: [{ op: "LADE", adresse: 8 }, { op: "ADDIERE", adresse: 9 }, { op: "SPEICHERE", adresse: 10 }, { op: "HALT" }],
      daten: { 8: 7, 9: 5, 10: 0 },
      namen: { 8: "a", 9: "b", 10: "c" },
    },
    subtrahieren: {
      titel: "c = a − b",
      befehle: [{ op: "LADE", adresse: 8 }, { op: "SUBTRAHIERE", adresse: 9 }, { op: "SPEICHERE", adresse: 10 }, { op: "HALT" }],
      daten: { 8: 7, 9: 5, 10: 0 },
      namen: { 8: "a", 9: "b", 10: "c" },
    },
    dreisumme: {
      titel: "d = a + b + c",
      befehle: [{ op: "LADE", adresse: 8 }, { op: "ADDIERE", adresse: 9 }, { op: "ADDIERE", adresse: 10 }, { op: "SPEICHERE", adresse: 11 }, { op: "HALT" }],
      daten: { 8: 7, 9: 5, 10: 4, 11: 0 },
      namen: { 8: "a", 9: "b", 10: "c", 11: "d" },
    },
  };

  /** Befehl als Text, etwa "LADE 8" oder "HALT". */
  function befehlText(befehl) {
    return befehl.adresse === undefined ? befehl.op : `${befehl.op} ${befehl.adresse}`;
  }

  /**
   * Führt ein Programm aus und liefert die Buszugriffe, nach Takten geordnet.
   * architektur "neumann": ein Speicher, ein Bus, ein Zugriff je Takt.
   * architektur "harvard": Befehls- und Datenspeicher mit eigenen Bussen. Während
   * ein Befehl auf Daten zugreift, holt das Steuerwerk schon den nächsten Befehl.
   * Ergebnis: { takte: [[zugriff, …], …], speicher, rechenwerk }
   * zugriff: { art: "befehl" | "lesen" | "schreiben", adresse, wert, befehl (Nummer),
   *            rechenwerk (Wert im Rechenwerk nach dem Zugriff) }
   */
  function fuehreAus(programm, architektur = "neumann") {
    const speicher = {};
    programm.befehle.forEach((b, i) => { speicher[i] = befehlText(b); });
    Object.assign(speicher, programm.daten);
    let rechenwerk = 0;
    const holen = [], datenzugriff = [];
    programm.befehle.forEach((b, i) => {
      holen.push({ art: "befehl", adresse: i, wert: befehlText(b), befehl: i, rechenwerk });
      if (b.op === "HALT") { datenzugriff.push(null); return; }
      if (b.op === "SPEICHERE") {
        speicher[b.adresse] = rechenwerk;
        datenzugriff.push({ art: "schreiben", adresse: b.adresse, wert: rechenwerk, befehl: i, rechenwerk });
        return;
      }
      const wert = speicher[b.adresse];
      if (b.op === "LADE") rechenwerk = wert;
      if (b.op === "ADDIERE") rechenwerk += wert;
      if (b.op === "SUBTRAHIERE") rechenwerk -= wert;
      datenzugriff.push({ art: "lesen", adresse: b.adresse, wert, befehl: i, rechenwerk });
    });
    const takte = [];
    if (architektur === "neumann") {
      holen.forEach((h, i) => {
        takte.push([h]);
        if (datenzugriff[i]) takte.push([datenzugriff[i]]);
      });
    } else {
      takte.push([holen[0]]);
      for (let i = 0; i < holen.length; i++) {
        const takt = [datenzugriff[i], holen[i + 1]].filter(Boolean);
        if (takt.length) takte.push(takt);
      }
    }
    return { takte, speicher, rechenwerk };
  }

  function pruefeBasis(basis) {
    if (!Number.isInteger(basis) || basis < 2 || basis > 16) throw new RangeError(`Basis muss 2 bis 16 sein: ${basis}`);
  }

  return {
    ZIFFERN, zuBasis, vonBasis, ziffern, zerlegung, restwertSchritte, subtraktionsSchritte, bitsNoetig, gruppiere, deutsch,
    begrenze, addiere, mitVorzeichen, invertiere, zweierkomplement, bereichMitVorzeichen, subtrahiere, schiebe,
    adressen, groesseText, liesGroesse, zugriffe, PROGRAMME, befehlText, fuehreAus,
  };
})();

if (typeof module !== "undefined") module.exports = Rechnen;
