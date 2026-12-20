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

  function pruefeBasis(basis) {
    if (!Number.isInteger(basis) || basis < 2 || basis > 16) throw new RangeError(`Basis muss 2 bis 16 sein: ${basis}`);
  }

  return { ZIFFERN, zuBasis, vonBasis, ziffern, zerlegung, restwertSchritte, subtraktionsSchritte, bitsNoetig, gruppiere, deutsch };
})();

if (typeof module !== "undefined") module.exports = Rechnen;
