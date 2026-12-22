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

  // ---------- Der Kleine Klaus: Mini-Rechner (Modul 24) ----------
  // 16 Zellen zu 8 Bit. Ein Befehl ist ein Byte: 4 Bit Befehlscode, 4 Bit Adresse.

  /** Befehle in der Reihenfolge ihrer Codes: HALT = 0000, LADE = 0001, … */
  const BEFEHLE = ["HALT", "LADE", "SPEICHERE", "ADDIERE", "SUBTRAHIERE", "SPRINGE", "SPRINGE WENN NULL", "SPRINGE WENN ÜBERTRAG"];

  /** Befehl als Byte, etwa { op: "LADE", adresse: 8 } → 0b00011000. */
  function kodiere(befehl) {
    const code = BEFEHLE.indexOf(befehl.op);
    const adresse = befehl.adresse ?? 0;
    if (code < 0) throw new RangeError(`unbekannter Befehl: ${befehl.op}`);
    if (!Number.isInteger(adresse) || adresse < 0 || adresse > 15) throw new RangeError(`keine Adresse von 0 bis 15: ${adresse}`);
    return code * 16 + adresse;
  }

  /** Byte als Befehl. op ist null, wenn der Befehlscode nicht belegt ist. */
  function dekodiere(byte) {
    const code = Math.floor(byte / 16);
    const op = BEFEHLE[code] ?? null;
    return op === "HALT" ? { op } : { op, adresse: byte % 16 };
  }

  /** Byte als zwei Nibbles, etwa 24 → "0001 1000". */
  const musterText = (byte) => gruppiere(zuBasis(byte, 2).padStart(8, "0"), 4);

  const befehl_ = (op, adresse) => (adresse === undefined ? { op } : { op, adresse });

  /** Programme für den Kleinen Klaus. ergebnis ist die Zelle, in der das Ergebnis steht. */
  const KLAUS = {
    addieren: { ...PROGRAMME.addieren, a: 8, b: 9, ergebnis: 10 },
    subtrahieren: { ...PROGRAMME.subtrahieren, a: 8, b: 9, ergebnis: 10 },
    groesser: {
      titel: "c = die größere Zahl",
      befehle: [befehl_("LADE", 8), befehl_("SUBTRAHIERE", 9), befehl_("SPRINGE WENN ÜBERTRAG", 5), befehl_("LADE", 9), befehl_("SPRINGE", 6), befehl_("LADE", 8), befehl_("SPEICHERE", 10), befehl_("HALT")],
      daten: { 8: 7, 9: 5, 10: 0 },
      namen: { 8: "a", 9: "b", 10: "c" },
      a: 8, b: 9, ergebnis: 10,
    },
    deckel: {
      titel: "c = a + b, höchstens 255",
      befehle: [befehl_("LADE", 8), befehl_("ADDIERE", 9), befehl_("SPRINGE WENN ÜBERTRAG", 5), befehl_("SPEICHERE", 10), befehl_("HALT"), befehl_("LADE", 11), befehl_("SPRINGE", 3)],
      daten: { 8: 7, 9: 5, 10: 0, 11: 255 },
      namen: { 8: "a", 9: "b", 10: "c", 11: "max" },
      a: 8, b: 9, ergebnis: 10,
    },
    malnehmen: {
      titel: "p = a · b",
      befehle: [
        befehl_("LADE", 13), befehl_("SUBTRAHIERE", 15), befehl_("SPRINGE WENN ÜBERTRAG", 4), befehl_("HALT"),
        befehl_("SPEICHERE", 13), befehl_("LADE", 14), befehl_("ADDIERE", 12), befehl_("SPEICHERE", 14), befehl_("SPRINGE", 0),
      ],
      daten: { 12: 7, 13: 5, 14: 0, 15: 1 },
      namen: { 12: "a", 13: "b", 14: "p", 15: "eins" },
      a: 12, b: 13, ergebnis: 14,
    },
    herunterzaehlen: {
      titel: "von n bis 0 zählen",
      befehle: [befehl_("LADE", 8), befehl_("SUBTRAHIERE", 9), befehl_("SPRINGE WENN NULL", 4), befehl_("SPRINGE", 1), befehl_("HALT")],
      daten: { 8: 3, 9: 1 },
      namen: { 8: "n", 9: "eins" },
      a: 8,
    },
  };

  /**
   * Führt ein Programm auf dem Kleinen Klaus aus. daten überschreibt einzelne Zellen.
   * Liefert die Zustände: zuerst der Anfangszustand, dann je Befehl drei (Phase
   * "holen", "dekodieren", "ausfuehren"). Ein Zustand enthält Register und Speicher
   * nach der Phase: { phase, nr (Befehl Nummer 1, 2, …), von (Zelle des Befehls), bz,
   * br (Byte oder null), akku, null, uebertrag, speicher, befehl, zugriff, rechnung, ende }.
   * Nach hoechstens Befehlen wird abgebrochen, falls ein Programm nie hält.
   */
  function klausLauf(programm, daten = {}, hoechstens = 5000) {
    let speicher = Array(16).fill(0);
    programm.befehle.forEach((b, i) => { speicher[i] = kodiere(b); });
    for (const [zelle, wert] of Object.entries({ ...programm.daten, ...daten })) speicher[zelle] = begrenze(wert, 8);
    const z = { phase: "start", nr: 0, von: null, bz: 0, br: null, akku: 0, null: 0, uebertrag: 0, speicher, befehl: null, zugriff: null, rechnung: null, ende: false };
    const zustaende = [{ ...z }];
    while (!z.ende && z.nr < hoechstens) {
      // Holen: Befehl ins Befehlsregister, Befehlszähler eins weiter
      const von = z.bz;
      Object.assign(z, { phase: "holen", nr: z.nr + 1, von, br: speicher[von], bz: (von + 1) % 16, befehl: null, rechnung: null });
      z.zugriff = { art: "befehl", adresse: von, wert: z.br };
      zustaende.push({ ...z });
      // Dekodieren: Bitmuster in Befehl und Adresse zerlegen
      const befehl = dekodiere(z.br);
      Object.assign(z, { phase: "dekodieren", befehl, zugriff: null });
      zustaende.push({ ...z });
      // Ausführen
      z.phase = "ausfuehren";
      const { op, adresse } = befehl;
      if (op === "LADE") {
        z.akku = speicher[adresse];
        z.zugriff = { art: "lesen", adresse, wert: z.akku };
      } else if (op === "SPEICHERE") {
        speicher = speicher.slice();
        speicher[adresse] = z.akku;
        z.speicher = speicher;
        z.zugriff = { art: "schreiben", adresse, wert: z.akku };
      } else if (op === "ADDIERE" || op === "SUBTRAHIERE") {
        const x = z.akku, y = speicher[adresse];
        // a − b = a + invertiertes b + 1. So stimmt der Übertrag auch für b = 0.
        const r = op === "ADDIERE" ? addiere(x, y, 8) : addiere(x, invertiere(y, 8), 8, 1);
        z.akku = r.ergebnis;
        z.null = r.ergebnis === 0 ? 1 : 0;
        z.uebertrag = r.uebertrag;
        z.rechnung = { x, y, zeichen: op === "ADDIERE" ? "+" : "−", summe: op === "ADDIERE" ? x + y : x - y };
        z.zugriff = { art: "lesen", adresse, wert: y };
      } else if (op === "SPRINGE" || (op === "SPRINGE WENN NULL" && z.null) || (op === "SPRINGE WENN ÜBERTRAG" && z.uebertrag)) {
        z.bz = adresse;
      } else if (op === "HALT" || op === null) {
        z.ende = true;
      }
      zustaende.push({ ...z });
    }
    return { zustaende, ende: z.ende };
  }

  /** Erklärt einen Zustand aus klausLauf in Worten, ohne den Namen der Phase davor. */
  function klausText(z, namen = {}) {
    const minus = (n) => String(n).replace("-", "−");
    const zelle = (n) => `Zelle ${n}${namen[n] ? ` (${namen[n]})` : ""}`;
    if (z.phase === "holen") return `Der Befehlszähler steht auf ${z.von}. Das Muster ${musterText(z.br)} aus Zelle ${z.von} kommt ins Befehlsregister. Der Befehlszähler rückt auf ${z.bz} vor.`;
    if (z.phase === "start") return "";
    const { op, adresse } = z.befehl;
    if (z.phase === "dekodieren") {
      const [code, teil] = musterText(z.br).split(" ");
      if (op === null) return `${code} ist kein Befehl des Kleinen Klaus.`;
      if (op === "HALT") return `${code} heißt HALT. Der Adressteil zählt hier nicht.`;
      return `${code} heißt ${op}, ${teil} ist Adresse ${adresse}. Also: ${befehlText(z.befehl)}.`;
    }
    if (op === null) return "Unbekannter Befehl. Der Rechner hält an.";
    if (op === "HALT") return "Das Programm ist zu Ende.";
    if (op === "LADE") return `Der Wert ${z.akku} aus ${zelle(adresse)} kommt in den Akkumulator.`;
    if (op === "SPEICHERE") return `Der Akkumulator (${z.akku}) wird in ${zelle(adresse)} geschrieben.`;
    if (z.rechnung) {
      const { x, y, zeichen, summe } = z.rechnung;
      const passt = summe === z.akku ? "" : summe > 255 ? `, in 8 Bit bleiben ${z.akku}` : `, in 8 Bit wird daraus ${z.akku}`;
      return `${x} ${zeichen} ${y} = ${minus(summe)}${passt}. Null: ${z.null}, Übertrag: ${z.uebertrag}.`;
    }
    const sprung = `Der Befehlszähler wird auf ${adresse} gesetzt.`;
    if (op === "SPRINGE") return sprung;
    const [name, flag] = op === "SPRINGE WENN NULL" ? ["Null", z.null] : ["Übertrag", z.uebertrag];
    return flag ? `${name} ist 1, also Sprung: ${sprung}` : `${name} ist 0, also kein Sprung: Weiter mit Zelle ${z.bz}.`;
  }

  /** Name einer Phase, wie er in den Schaubildern steht. */
  const PHASEN = { holen: "Holen", dekodieren: "Dekodieren", ausfuehren: "Ausführen" };

  // ---------- CPU, GPU und NPU (Modul 26) ----------

  /**
   * Taktmodell des Moduls: kerne Recheneinheiten, takte je Teilaufgabe, start Takte
   * Datentransport, energie je Takt. Erfundene Modellwerte mit passenden Verhältnissen.
   */
  const EINHEIT26 = {
    CPU: { kerne: 4, takte: 1, start: 0, energie: 8 },
    GPU: { kerne: 128, takte: 4, start: 8, energie: 32 },
    NPU: { kerne: 16, takte: 1, start: 0, energie: 2 },
  };

  /** Aufgaben im Wettrennen. kette: jeder Schritt braucht das vorige Ergebnis. */
  const RENNAUFGABEN = {
    bild: { titel: "Bild schwarz-weiß", kette: false, einheiten: ["CPU", "GPU"] },
    kette: { titel: "Kette", kette: true, einheiten: ["CPU", "GPU"] },
    ki: { titel: "KI-Schicht", kette: false, einheiten: ["CPU", "GPU", "NPU"] },
  };

  /** Takte für n unabhängige Teilaufgaben auf kerne Kernen, takte je Teilaufgabe. */
  function takteFuer(n, kerne, takte = 1) {
    return Math.ceil(n / kerne) * takte;
  }

  /** Gesamtzeit einer Einheit ("CPU", "GPU", "NPU") für n Teilaufgaben in Takten. */
  function gesamtzeit(einheit, n, { kette = false, transport = true } = {}) {
    const e = EINHEIT26[einheit];
    return (transport ? e.start : 0) + takteFuer(n, kette ? 1 : e.kerne, e.takte);
  }

  /** Wie viele Teilaufgaben sind nach takt Takten fertig, wie viele Kerne arbeiten gerade? */
  function rennstand(einheit, n, takt, kette = false) {
    const e = EINHEIT26[einheit];
    const kerne = kette ? 1 : e.kerne;
    const zeit = gesamtzeit(einheit, n, { kette });
    const fertig = Math.min(n, Math.max(0, Math.floor((takt - e.start) / e.takte)) * kerne);
    const transport = takt > 0 && takt <= e.start;
    const runde = Math.floor((takt - 1 - e.start) / e.takte);
    const aktiv = takt <= e.start || takt > zeit ? 0 : Math.min(kerne, n - runde * kerne);
    return { fertig, aktiv, transport };
  }

  /** Alle Schlüssel mit dem kleinsten Wert, etwa {CPU: 5, GPU: 5} → ["CPU", "GPU"]. */
  function kleinste(werte) {
    const min = Math.min(...Object.values(werte));
    return Object.keys(werte).filter((k) => werte[k] === min);
  }

  /** Wettrennen: Zeit und Energie je geeigneter Einheit, dazu die Sieger. */
  function rennen(aufgabe, n) {
    const { kette, einheiten } = RENNAUFGABEN[aufgabe];
    const zeit = {}, energie = {};
    for (const e of einheiten) {
      zeit[e] = gesamtzeit(e, n, { kette });
      energie[e] = zeit[e] * EINHEIT26[e].energie;
    }
    return { zeit, energie, laenge: Math.max(...Object.values(zeit)), schnellste: kleinste(zeit), sparsamste: kleinste(energie) };
  }

  /**
   * Zeitplan für 12 Teilaufgaben (Modul 26, Teil 1): je Takt eine Liste mit der
   * Nummer der Teilaufgabe für jeden Kern, null heißt: Der Kern wartet.
   */
  function zeitplan(art, kerne) {
    const inKette = { unabhaengig: 0, kette: 12, gemischt: 4 }[art];
    const plan = [];
    let nummer = 1;
    while (nummer <= 12) {
      const anzahl = nummer <= inKette ? 1 : Math.min(kerne, 13 - nummer);
      plan.push(Array.from({ length: kerne }, (_, k) => (k < anzahl ? nummer + k : null)));
      nummer += anzahl;
    }
    return plan;
  }

  /** Helligkeit erhöhen, höchstens 255. */
  const aufhellen = (pixel, plus) => Math.min(255, pixel + plus);

  /** Graustufe in Schwarz (0) oder Weiß (255) wandeln: über 127 wird weiß. */
  const schwarzweiss = (pixel) => (pixel > 127 ? 255 : 0);

  /** Wie viele SIMD-Anweisungen brauchen n Werte zu wertBits in einem Register mit registerBits? */
  function simdAnweisungen(n, wertBits, registerBits) {
    return Math.ceil(n / (registerBits / wertBits));
  }

  /**
   * Matrix-Multiplikation als Folge von Multiplizier-Additionen. Jeder Schritt ist
   * eine Liste von { zeile, spalte, vorher, a, b, nachher }. parallel: alle Felder zugleich.
   */
  function matrixSchritte(A, B, parallel = false) {
    const felder = A.map((zeile, i) => B[0].map((_, j) => {
      let summe = 0;
      return zeile.map((a, k) => {
        const vorher = summe;
        summe += a * B[k][j];
        return { zeile: i, spalte: j, k, vorher, a, b: B[k][j], nachher: summe };
      });
    })).flat();
    if (!parallel) return felder.flat().map((s) => [s]);
    return B.map((_, k) => felder.map((f) => f[k]));
  }

  /** Ganze Zahl mit oder ohne Tausenderpunkte und Leerzeichen, sonst NaN. */
  function liesGanzzahl(text) {
    const t = String(text).replace(/\s/g, "");
    return /^(\d+|\d{1,3}(\.\d{3})+)$/.test(t) ? Number(t.replace(/\./g, "")) : NaN;
  }

  /** Dezimalzahl mit Komma oder Punkt, sonst NaN. */
  function liesDezimal(text) {
    const t = String(text).replace(/\s/g, "");
    return /^\d+([.,]\d+)?$/.test(t) ? Number(t.replace(",", ".")) : NaN;
  }

  // ---------- IPv4-Adressen (Modul 43) ----------
  // Eine Adresse ist eine ganze Zahl von 0 bis 2³² − 1. Die Bitoperatoren von
  // JavaScript rechnen mit Vorzeichen, ">>> 0" macht das Ergebnis wieder positiv.

  /** Liest „192.168.10.77“. Liefert {adresse} oder {fehler} mit einer Meldung für Lernende. */
  function liesAdresse(text) {
    const t = String(text).trim();
    const teile = t.split(".");
    const gueltig = teile.length === 4 && teile.every((o) => /^\d+$/.test(o) && Number(o) <= 255);
    if (!gueltig) return { fehler: `„${t}“ ist keine IPv4-Adresse: Erlaubt sind vier Zahlen von 0 bis 255, z. B. 192.168.10.77.` };
    if (teile.some((o) => o.length > 1 && o.startsWith("0"))) return { fehler: "Bitte ohne führende Nullen schreiben." };
    return { adresse: teile.reduce((summe, o) => summe * 256 + Number(o), 0) };
  }

  /** Die vier Oktette einer Adresse, von links nach rechts. */
  function oktette(adresse) {
    return [24, 16, 8, 0].map((stellen) => (adresse >>> stellen) & 255);
  }

  function adresseText(adresse) {
    return oktette(adresse).join(".");
  }

  /** 32 Bit in Achtergruppen mit Punkten, etwa 11000000.10101000.00001010.01001101. */
  function adresseMuster(adresse) {
    return oktette(adresse).map((o) => zuBasis(o, 2, 8)).join(".");
  }

  /** Subnetzmaske zur Präfixlänge: praefix Einsen, danach Nullen. */
  function subnetzmaske(praefix) {
    return 2 ** 32 - 2 ** (32 - praefix);
  }

  /** Alles über das Netz, in dem adresse liegt. rolle: "", "Netzadresse" oder "Broadcastadresse". */
  function netzVon(adresse, praefix) {
    const maske = subnetzmaske(praefix), hostbits = 32 - praefix;
    const netz = (adresse & maske) >>> 0;
    const broadcast = netz + 2 ** hostbits - 1;
    const rolle = adresse === netz ? "Netzadresse" : adresse === broadcast ? "Broadcastadresse" : "";
    return { adresse, praefix, hostbits, maske, netz, broadcast, erster: netz + 1, letzter: broadcast - 1, hosts: 2 ** hostbits - 2, rolle };
  }

  /** Zustandstext zu netzVon(), für mehrere Schaubilder gleich. */
  function netzText(e) {
    const t = adresseText;
    return `${t(e.adresse)}/${e.praefix}: Netz ${t(e.netz)}, Hosts ${t(e.erster)} bis ${t(e.letzter)}, Broadcast ${t(e.broadcast)}, ${deutsch(e.hosts)} Hosts.` +
      (e.rolle ? ` ${t(e.adresse)} ist die ${e.rolle}.` : "");
  }

  /** Können A und B direkt miteinander sprechen? art: konflikt, rolle, direkt oder gateway. */
  function nachbarn(a, b, praefix) {
    const A = netzVon(a, praefix), B = netzVon(b, praefix);
    if (a === b) return { A, B, art: "konflikt", urteil: "Adresskonflikt." };
    const rollen = [["A", A], ["B", B]].filter(([, e]) => e.rolle).map(([name, e]) => `${name} hat die ${e.rolle}.`);
    if (rollen.length) return { A, B, art: "rolle", urteil: rollen.join(" ") };
    if (A.netz === B.netz) return { A, B, art: "direkt", urteil: "Gleiches Netz: direkt." };
    return { A, B, art: "gateway", urteil: "Verschiedene Netze: über das Standardgateway." };
  }

  /** Besondere Bereiche: [Art, Netz, Präfixlänge]. Alles andere gilt als öffentlich. */
  const ADRESSBEREICHE = [
    ["privat", "10.0.0.0", 8], ["privat", "172.16.0.0", 12], ["privat", "192.168.0.0", 16],
    ["Loopback", "127.0.0.0", 8], ["Link-Local (APIPA)", "169.254.0.0", 16], ["Multicast", "224.0.0.0", 4],
    ["reserviert", "0.0.0.0", 8], ["reserviert", "100.64.0.0", 10], ["reserviert", "192.0.0.0", 24], ["reserviert", "192.0.2.0", 24],
    ["reserviert", "198.18.0.0", 15], ["reserviert", "198.51.100.0", 24], ["reserviert", "203.0.113.0", 24], ["reserviert", "240.0.0.0", 4],
  ].map(([art, netz, praefix]) => ({ art, praefix, netz: liesAdresse(netz).adresse, name: `${netz}/${praefix}` }));

  /** Art einer Adresse: {art, bereich}. bereich fehlt bei öffentlichen Adressen. */
  function adressart(adresse) {
    const bereich = ADRESSBEREICHE.find((b) => netzVon(adresse, b.praefix).netz === b.netz);
    return bereich ? { art: bereich.art, bereich } : { art: "öffentlich", bereich: null };
  }

  // ---------- Subnetze berechnen (Modul 44) ----------

  const AUSGANGSNETZE = [["192.168.10.0", 24], ["172.16.0.0", 16], ["10.20.0.0", 22]]
    .map(([netz, praefix]) => ({ netz: liesAdresse(netz).adresse, praefix, name: `${netz}/${praefix}` }));

  /** Kleinste Zahl von Bits, mit der sich so viele Subnetze unterscheiden lassen. */
  function subnetzbits(anzahl) {
    let b = 0;
    while (2 ** b < anzahl) b++;
    return b;
  }

  /** Kleinste Zahl von Hostbits für so viele Hosts, mindestens 2 (also /30). */
  function hostbitsFuer(hosts) {
    let h = 2;
    while (2 ** h - 2 < hosts) h++;
    return h;
  }

  /** Das Subnetz mit der Nummer k (ab 1), wenn das Netz ab netz in Subnetze /neu geteilt wird. */
  function subnetz(netz, neu, k) {
    return netzVon(netz + (k - 1) * 2 ** (32 - neu), neu);
  }

  /**
   * Passen so viele Subnetze mit so vielen Hosts in ein Netz /praefix?
   * frei: übrige Bits, negativ, wenn welche fehlen. von/bis: mögliche Präfixlängen.
   */
  function bedarf(praefix, subnetze, hosts) {
    const b = subnetzbits(subnetze), h = hostbitsFuer(hosts), vorhanden = 32 - praefix;
    const frei = vorhanden - b - h, von = praefix + b, bis = 32 - h;
    const urteil = frei < 0 ? `Passt nicht: ${-frei} Bits fehlen.` : frei === 0 ? `Passt: /${von}.` : `Passt: /${von} bis /${bis}.`;
    return { b, h, vorhanden, frei, von, bis, urteil };
  }

  /**
   * Schrittweite im entscheidenden Oktett, dem letzten der Maske, das nicht 0 ist.
   * index zählt ab 0. von bis bis: Bereich des Subnetzes in diesem Oktett.
   */
  function schrittweite(adresse, praefix) {
    const index = Math.ceil(praefix / 8) - 1;
    const maskenoktett = oktette(subnetzmaske(praefix))[index], oktett = oktette(adresse)[index];
    const schritt = 256 - maskenoktett, von = Math.floor(oktett / schritt) * schritt;
    return { index, maskenoktett, oktett, schritt, von, bis: von + schritt - 1 };
  }

  /**
   * Vergibt Subnetze nacheinander (VLSM). liste: [{name, hosts}].
   * groessteZuerst sortiert vorher, sonst gilt die Reihenfolge der Liste.
   * Jedes Subnetz beginnt bei einem Vielfachen seiner Größe. Lücken bleiben frei.
   * ab: erste freie Adresse, start: Beginn, auch wenn er nicht mehr passt (jeweils ab Netzanfang).
   */
  function vlsm(netz, praefix, liste, groessteZuerst = true) {
    const bereiche = liste.map((e) => ({ ...e, h: hostbitsFuer(e.hosts) }));
    if (groessteZuerst) bereiche.sort((x, y) => y.h - x.h); // gleiche Größe: Reihenfolge der Liste
    let ab = 0;
    return bereiche.map((e) => {
      const groesse = 2 ** e.h, start = Math.ceil(ab / groesse) * groesse;
      const passt = start + groesse <= 2 ** (32 - praefix);
      const ergebnis = { ...e, groesse, praefix: 32 - e.h, ab, start, netz: passt ? netz + start : null };
      if (passt) ab = start + groesse;
      return ergebnis;
    });
  }

  /** Anfangszustand des Subnetz-Planers: ein ungeteiltes Netz. */
  function planNeu({ netz, praefix }) {
    return { basis: praefix, subnetze: [{ netz, praefix }], gewaehlt: 0, hinweis: "" };
  }

  /** Halbiert das gewählte Subnetz. Geht es nicht, kommt nur ein Hinweis dazu. */
  function planTeilen(plan) {
    const { netz, praefix } = plan.subnetze[plan.gewaehlt];
    if (praefix >= Math.min(30, plan.basis + 6)) return { ...plan, hinweis: "Kleiner geht es hier nicht." };
    if (plan.subnetze.length >= 16) return { ...plan, hinweis: "Mehr als 16 Subnetze zeigt der Planer nicht." };
    const subnetze = [...plan.subnetze];
    subnetze.splice(plan.gewaehlt, 1, { netz, praefix: praefix + 1 }, { netz: netz + 2 ** (31 - praefix), praefix: praefix + 1 });
    return { ...plan, subnetze, hinweis: "" };
  }

  /** Vereinigt das gewählte Subnetz mit seiner anderen Hälfte. */
  function planZusammen(plan) {
    const { netz, praefix } = plan.subnetze[plan.gewaehlt];
    if (praefix === plan.basis) return { ...plan, hinweis: "Das ist schon das ganze Netz." };
    const eltern = netzVon(netz, praefix - 1).netz;
    const links = plan.gewaehlt - (netz === eltern ? 0 : 1);
    const haelften = plan.subnetze.slice(links, links + 2);
    if (haelften.some((s) => s.praefix !== praefix)) return { ...plan, hinweis: "Fasse zuerst die andere Hälfte zusammen." };
    const subnetze = [...plan.subnetze];
    subnetze.splice(links, 2, { netz: eltern, praefix: praefix - 1 });
    return { ...plan, subnetze, gewaehlt: links, hinweis: "" };
  }

  // ---------- Compiler und Interpreter (Modul 51) ----------
  // Eine kleine Hochsprache: je Zeile eine Zuweisung „ziel = wert + wert − …“.
  // Werte sind Namen von Variablen. Gerechnet wird wie beim Kleinen Klaus mit 8 Bit.

  /** Das Beispielprogramm der Teile 2 bis 4 mit seinen Startwerten. */
  const QUELLTEXT51 = ["c = a + b", "d = c + c", "e = d − a"];
  const STARTWERTE51 = { a: 7, b: 5 };

  /** Die drei Fehlerfälle aus Teil 4: wie Zeile 3 lautet. */
  const FEHLERFAELLE51 = { keiner: "e = d − a", formal: "e = d −", inhaltlich: "e = d + a" };

  /**
   * Zerlegt eine Zeile. Liefert { ziel, werte: [{ zeichen, name, text }] } oder
   * { fehler }. Das erste Element von werte hat das Zeichen "". "-" gilt wie "−".
   */
  function zerlegeZeile(zeile) {
    const text = String(zeile).replace(/-/g, "−").trim();
    const teile = text.split("=");
    if (teile.length !== 2) return { fehler: teile.length < 2 ? "Es fehlt das „=“." : "Mehr als ein „=“." };
    const ziel = teile[0].trim();
    if (!/^[a-zäöüß]\w*$/i.test(ziel)) return { fehler: "Links vom „=“ fehlt ein Name." };
    const zeichen = teile[1].match(/[+−]|[^\s+−]+/g) ?? [];
    const werte = [];
    let erwartet = "wert", vorzeichen = "";
    for (const z of zeichen) {
      if (erwartet === "wert") {
        if (!/^[a-zäöüß]\w*$/i.test(z)) return { fehler: vorzeichen ? `Nach „${vorzeichen}“ fehlt ein Wert.` : `„${z}“ ist kein Wert.` };
        werte.push({ zeichen: vorzeichen, name: z, text: vorzeichen ? `${vorzeichen} ${z}` : z });
        erwartet = "zeichen";
      } else {
        if (z !== "+" && z !== "−") return { fehler: `Zwischen zwei Werten fehlt „+“ oder „−“.` };
        vorzeichen = z;
        erwartet = "wert";
      }
    }
    if (erwartet === "wert") return { fehler: vorzeichen ? `Nach „${vorzeichen}“ fehlt ein Wert.` : "Rechts vom „=“ fehlt ein Wert." };
    return { ziel, werte };
  }

  /**
   * Übersetzt ein Programm für den Kleinen Klaus. Variablen liegen ab Zelle ab
   * (Standard: direkt hinter den Befehlen), in der Reihenfolge, in der der
   * Compiler sie braucht: je Zeile erst die Werte rechts, dann das Ziel.
   * Liefert { befehle, herkunft, adressen, namen } oder { fehler, zeile }.
   * herkunft[i] = { zeile (ab 1, 0 für HALT), text (Teil des Quelltexts) }.
   */
  function kompiliere(zeilen, ab = null) {
    const zerlegt = [];
    for (let i = 0; i < zeilen.length; i++) {
      const z = zerlegeZeile(zeilen[i]);
      if (z.fehler) return { fehler: z.fehler, zeile: i + 1 };
      zerlegt.push(z);
    }
    const reihenfolge = [];
    const merke = (name) => { if (!reihenfolge.includes(name)) reihenfolge.push(name); };
    zerlegt.forEach((z) => { z.werte.forEach((w) => merke(w.name)); merke(z.ziel); });
    const anzahl = zerlegt.reduce((summe, z) => summe + z.werte.length + 1, 0) + 1;
    const start = ab ?? anzahl;
    if (start < anzahl || start + reihenfolge.length > 16) return { fehler: "Das Programm passt nicht in 16 Zellen.", zeile: 0 };
    const adressen = Object.fromEntries(reihenfolge.map((name, i) => [name, start + i]));
    const befehle = [], herkunft = [];
    zerlegt.forEach((z, i) => {
      z.werte.forEach((w) => {
        const op = w.zeichen === "" ? "LADE" : w.zeichen === "+" ? "ADDIERE" : "SUBTRAHIERE";
        befehle.push({ op, adresse: adressen[w.name] });
        herkunft.push({ zeile: i + 1, text: w.text });
      });
      befehle.push({ op: "SPEICHERE", adresse: adressen[z.ziel] });
      herkunft.push({ zeile: i + 1, text: `${z.ziel} =` });
    });
    befehle.push({ op: "HALT" });
    herkunft.push({ zeile: 0, text: "Programmende" });
    const namen = Object.fromEntries(reihenfolge.map((name) => [adressen[name], name]));
    return { befehle, herkunft, adressen, namen };
  }

  /** Zahl der Befehle nach der Übersetzungsregel, HALT mitgezählt, ohne Grenze von 16 Zellen. NaN bei Fehlern. */
  function befehlsanzahl(zeilen) {
    let summe = 1;
    for (const zeile of zeilen) {
      const z = zerlegeZeile(zeile);
      if (z.fehler) return NaN;
      summe += z.werte.length + 1;
    }
    return summe;
  }

  /** Führt eine zerlegbare Zeile direkt aus. werte: { name: zahl }, Ergebnis mod 256. */
  function rechneZeile(zeile, werte) {
    const z = zerlegeZeile(zeile);
    if (z.fehler) return { fehler: z.fehler };
    let summe = 0;
    for (const w of z.werte) {
      const v = werte[w.name] ?? 0;
      summe = w.zeichen === "−" ? summe - v : summe + v;
    }
    return { ziel: z.ziel, wert: begrenze(summe, 8) };
  }

  /** Befehle einer Zeile als Text, etwa „LADE 10, ADDIERE 11, SPEICHERE 12“. */
  function befehleText(befehle) {
    return befehle.map(befehlText).join(", ");
  }

  /** Übersetzung des Beispielprogramms, Zeile für Zeile: [{ quelltext, befehle }]. */
  function zeilenUebersetzt(zeilen) {
    const k = kompiliere(zeilen);
    return zeilen.map((quelltext, i) => ({ quelltext, befehle: k.befehle.filter((_, j) => k.herkunft[j].zeile === i + 1) }));
  }

  /** Werte nach den ersten n Zeilen, ausgehend von den Startwerten. */
  function werteNach(zeilen, n, start = STARTWERTE51) {
    const werte = { ...start };
    for (let i = 0; i < n; i++) {
      const r = rechneZeile(zeilen[i], werte);
      if (r.fehler) break;
      werte[r.ziel] = r.wert;
    }
    return werte;
  }

  /**
   * Schritte des Compilers (Teil 2). zweiter: Das Maschinenprogramm liegt schon vor.
   * Jeder Schritt: { art: "start" | "uebersetzen" | "speichern" | "ausfuehren", zeile,
   * uebersetzt, ausgefuehrt, befehle (Zahl im Maschinenprogramm), gespeichert, werte }.
   */
  function compilerSchritte(zeilen = QUELLTEXT51, zweiter = false) {
    const k = kompiliere(zeilen), n = zeilen.length, alle = k.befehle.length;
    const proZeile = zeilenUebersetzt(zeilen).map((z) => z.befehle.length);
    const schritte = [];
    const basis = { uebersetzt: 0, ausgefuehrt: 0, befehle: zweiter ? alle : 0, gespeichert: zweiter, werte: werteNach(zeilen, 0) };
    schritte.push({ art: "start", zeile: 0, ...basis });
    if (!zweiter) {
      for (let i = 1; i <= n; i++) {
        schritte.push({ ...basis, art: "uebersetzen", zeile: i, uebersetzt: i, befehle: proZeile.slice(0, i).reduce((a, b) => a + b, 0) });
      }
      schritte.push({ ...basis, art: "speichern", zeile: 0, uebersetzt: n, befehle: alle, gespeichert: true });
    }
    for (let i = 1; i <= n; i++) {
      schritte.push({ ...basis, art: "ausfuehren", zeile: i, uebersetzt: zweiter ? 0 : n, ausgefuehrt: i, befehle: alle, gespeichert: true, werte: werteNach(zeilen, i) });
    }
    return schritte;
  }

  /** Schritte des Interpreters (Teil 3): übersetzen und ausführen im Wechsel, bei jedem Start gleich. */
  function interpreterSchritte(zeilen = QUELLTEXT51) {
    const schritte = [{ art: "start", zeile: 0, uebersetzt: 0, ausgefuehrt: 0, werte: werteNach(zeilen, 0) }];
    for (let i = 1; i <= zeilen.length; i++) {
      schritte.push({ art: "uebersetzen", zeile: i, uebersetzt: i, ausgefuehrt: i - 1, werte: werteNach(zeilen, i - 1) });
      schritte.push({ art: "ausfuehren", zeile: i, uebersetzt: i, ausgefuehrt: i, werte: werteNach(zeilen, i) });
    }
    return schritte;
  }

  /**
   * Teil 4: Was Compiler und Interpreter bei einem Fehlerfall tun.
   * Liefert { zeilen, compiler: { meldung, werte, ausgefuehrt }, interpreter: { … }, erwartet }.
   */
  function fehlerVergleich(fall) {
    const zeilen = [...QUELLTEXT51.slice(0, 2), FEHLERFAELLE51[fall] ?? FEHLERFAELLE51.keiner];
    const k = kompiliere(zeilen);
    const richtig = werteNach(QUELLTEXT51, QUELLTEXT51.length);
    if (k.fehler) {
      const vorher = werteNach(zeilen, k.zeile - 1);
      return {
        zeilen, fehlerzeile: k.zeile, erwartet: richtig,
        compiler: { meldung: `Fehler beim Übersetzen in Zeile ${k.zeile}: ${k.fehler} Nichts wurde ausgeführt.`, werte: { ...STARTWERTE51 }, ausgefuehrt: 0 },
        interpreter: { meldung: `${zeilenText(k.zeile - 1)} laufen, Abbruch in Zeile ${k.zeile}: ${k.fehler}`, werte: vorher, ausgefuehrt: k.zeile - 1 },
      };
    }
    const werte = werteNach(zeilen, zeilen.length);
    const still = werte.e !== richtig.e;
    return {
      zeilen, fehlerzeile: still ? 3 : 0, erwartet: richtig,
      compiler: { meldung: still ? "Übersetzt, das Programm läuft ohne Meldung." : "Übersetzt, das Programm läuft.", werte, ausgefuehrt: zeilen.length },
      interpreter: { meldung: still ? "Das Programm läuft ohne Meldung." : "Das Programm läuft.", werte, ausgefuehrt: zeilen.length },
    };
  }

  /** „Zeile 1“, „Zeilen 1 und 2“, „Zeilen 1 bis 4“. */
  function zeilenText(bis) {
    if (bis <= 0) return "Keine Zeile";
    if (bis === 1) return "Zeile 1";
    return bis === 2 ? "Zeilen 1 und 2" : `Zeilen 1 bis ${bis}`;
  }

  /** Teil 5: Modellgrößen in KiB. */
  const LINKER51 = { eigen: 4, funktion: 12, bibliothek: 60 };

  /** Ergebnis des Bindens: { groesse (KiB), laeuft }. */
  function linkerErgebnis(binden, vorhanden) {
    if (binden === "statisch") return { groesse: LINKER51.eigen + LINKER51.funktion, laeuft: true };
    return { groesse: LINKER51.eigen, laeuft: Boolean(vorhanden) };
  }

  /** Teil 6: Zielrechner. Plattform = Betriebssystem und Prozessor. */
  const PLATTFORMEN51 = {
    "windows-x86": { name: "Windows · x86-64", system: "Windows", prozessor: "x86-64" },
    "macos-arm": { name: "macOS · ARM", system: "macOS", prozessor: "ARM" },
    "linux-arm": { name: "Linux · ARM", system: "Linux", prozessor: "ARM" },
  };

  const WEGE51 = {
    nativ: "Compiler → Maschinencode",
    bytecode: "Compiler → Bytecode → virtuelle Maschine",
    interpreter: "Quelltext → Interpreter",
  };

  /** Was ausgeliefert wird. */
  function auslieferung(weg, fuer) {
    if (weg === "nativ") return `Maschinencode für ${PLATTFORMEN51[fuer].name}`;
    return weg === "bytecode" ? "eine Bytecode-Datei" : "der Quelltext";
  }

  /** Läuft die Auslieferung auf plattform? laufzeit: VM bzw. Interpreter installiert. */
  function laeuftAuf(weg, fuer, plattform, laufzeit) {
    if (weg === "nativ") {
      // Gleicher Prozessor reicht nicht: Betriebssystem und Prozessor müssen passen.
      const passt = PLATTFORMEN51[fuer].system === PLATTFORMEN51[plattform].system && PLATTFORMEN51[fuer].prozessor === PLATTFORMEN51[plattform].prozessor;
      return passt ? { laeuft: true, text: "läuft" } : { laeuft: false, text: `läuft nicht: Maschinencode für ${PLATTFORMEN51[fuer].name}, neu übersetzen` };
    }
    if (laufzeit) return { laeuft: true, text: "läuft" };
    return { laeuft: false, text: `läuft nicht: ${weg === "bytecode" ? "virtuelle Maschine" : "Interpreter"} fehlt` };
  }

  /** Teil 7: Taktmodell. Eine Zeile übersetzen 4 Takte, eine übersetzte Zeile ausführen 1 Takt. */
  const TAKTE51 = { uebersetzen: 4, ausfuehren: 1 };
  const ZEILEN51 = 4;

  /** Ausgeführte Zeilen je Start im Wettrennen: Zeilen 1 und 4 einmal, Kopf und Rumpf je n-mal. */
  const ausgefuehrteZeilen = (n) => 2 + 2 * n;

  /** Gesamtzeit in Takten für Z Zeilen, A ausgeführte Zeilen je Start und s Starts. */
  function uebersetzerZeit(art, z, a, s = 1) {
    const { uebersetzen, ausfuehren } = TAKTE51;
    return art === "compiler" ? uebersetzen * z + s * a * ausfuehren : s * a * (uebersetzen + ausfuehren);
  }

  /** Stand nach takt Takten: { uebersetzt (nur Compiler), ausgefuehrt }. */
  function uebersetzerStand(art, z, a, s, takt) {
    const { uebersetzen, ausfuehren } = TAKTE51;
    if (art === "compiler") {
      const uebersetzt = Math.min(Math.floor(takt / uebersetzen), z);
      const rest = Math.max(takt - uebersetzen * z, 0);
      return { uebersetzt, ausgefuehrt: Math.min(Math.floor(rest / ausfuehren), s * a) };
    }
    return { uebersetzt: 0, ausgefuehrt: Math.min(Math.floor(takt / (uebersetzen + ausfuehren)), s * a) };
  }

  /** Das ganze Wettrennen: { a, compiler, interpreter, laenge, schneller, ersteZeile }. */
  function uebersetzerRennen(n, s) {
    const a = ausgefuehrteZeilen(n);
    const compiler = uebersetzerZeit("compiler", ZEILEN51, a, s);
    const interpreter = uebersetzerZeit("interpreter", ZEILEN51, a, s);
    const schneller = compiler === interpreter ? "Gleichstand" : compiler < interpreter ? "Compiler" : "Interpreter";
    const ersteZeile = { compiler: TAKTE51.uebersetzen * ZEILEN51 + TAKTE51.ausfuehren, interpreter: TAKTE51.uebersetzen + TAKTE51.ausfuehren };
    return { a, compiler, interpreter, laenge: Math.max(compiler, interpreter), schneller, ersteZeile };
  }

  function pruefeBasis(basis) {
    if (!Number.isInteger(basis) || basis < 2 || basis > 16) throw new RangeError(`Basis muss 2 bis 16 sein: ${basis}`);
  }

  return {
    ZIFFERN, zuBasis, vonBasis, ziffern, zerlegung, restwertSchritte, subtraktionsSchritte, bitsNoetig, gruppiere, deutsch,
    begrenze, addiere, mitVorzeichen, invertiere, zweierkomplement, bereichMitVorzeichen, subtrahiere, schiebe,
    adressen, groesseText, liesGroesse, zugriffe, PROGRAMME, befehlText, fuehreAus,
    BEFEHLE, kodiere, dekodiere, musterText, KLAUS, klausLauf, klausText, PHASEN,
    EINHEIT26, RENNAUFGABEN, takteFuer, gesamtzeit, rennstand, kleinste, rennen, zeitplan, aufhellen, schwarzweiss,
    simdAnweisungen, matrixSchritte, liesGanzzahl, liesDezimal,
    liesAdresse, oktette, adresseText, adresseMuster, subnetzmaske, netzVon, netzText, nachbarn, ADRESSBEREICHE, adressart,
    AUSGANGSNETZE, subnetzbits, hostbitsFuer, subnetz, bedarf, schrittweite, vlsm, planNeu, planTeilen, planZusammen,
    QUELLTEXT51, STARTWERTE51, FEHLERFAELLE51, zerlegeZeile, kompiliere, befehlsanzahl, rechneZeile, befehleText, zeilenUebersetzt, werteNach,
    compilerSchritte, interpreterSchritte, fehlerVergleich, zeilenText, LINKER51, linkerErgebnis, PLATTFORMEN51, WEGE51, auslieferung, laeuftAuf,
    TAKTE51, ZEILEN51, ausgefuehrteZeilen, uebersetzerZeit, uebersetzerStand, uebersetzerRennen,
  };
})();

if (typeof module !== "undefined") module.exports = Rechnen;
