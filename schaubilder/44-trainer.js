// Modul 44: Trainer für Anzahl, Präfixlänge, Bedarf, Schrittweite, Netzadresse und VLSM.

const zufall = (von, bis) => von + Math.floor(Math.random() * (bis - von + 1));
const aus = (liste) => liste[zufall(0, liste.length - 1)];
const t = Rechnen.adresseText, d = Rechnen.deutsch;
const PRIVAT = Rechnen.ADRESSBEREICHE.filter((b) => b.art === "privat");
const BEREICHE = ["Büro", "Lager", "Werkstatt", "Empfang", "Schulungsraum", "Gäste-WLAN", "Drucker", "Telefone", "Server"];

/** Zufälliges privates Netz mit der Präfixlänge n. */
function privatesNetz(n) {
  const b = aus(PRIVAT.filter((p) => p.praefix <= n));
  return Rechnen.netzVon(b.netz + zufall(0, 2 ** (32 - b.praefix) - 1), n).netz;
}

const pruefeZahl = (soll) => (e) => Rechnen.liesGanzzahl(e) === soll;
const pruefePraefix = (soll) => (e) => Rechnen.liesGanzzahl(e.trim().replace(/^\//, "")) === soll;
const fuehrendeNullen = (e) => {
  const fehler = Rechnen.liesAdresse(e.replace(/\s*\/\s*\d+\s*$/, "")).fehler || "";
  return fehler.startsWith("Bitte") ? fehler : "";
};

/** Antwort „10.0.0.0“ oder „10.0.0.0/8“ mit der richtigen Präfixlänge. */
const pruefeNetz = (netz, n) => (eingabe) => {
  const [vorn, hinten, ...rest] = eingabe.split("/");
  if (rest.length || (hinten !== undefined && Rechnen.liesGanzzahl(hinten) !== n)) return false;
  return Rechnen.liesAdresse(vorn).adresse === netz;
};

function anzahl() {
  const n = zufall(16, 24), b = zufall(1, Math.min(8, 30 - n));
  return {
    frage: `Das Netz <code>${t(privatesNetz(n))}/${n}</code> wird in gleich große Subnetze <code>/${n + b}</code> geteilt. Wie viele Subnetze entstehen?`,
    loesung: String(2 ** b), pruefe: pruefeZahl(2 ** b),
    rechenweg: [`Geborgte Bits: ${n + b} − ${n} = ${b}`, `2${hoch(b)} = ${2 ** b} Subnetze`],
  };
}

/** Zahl, für die genau bits Bits nötig sind, oft am Rand (erste oder letzte solche Zahl). */
const randzahl = (kleinste, groesste) => aus([kleinste, groesste, zufall(kleinste, groesste)]);

function praefix() {
  const n = zufall(16, 24), b = zufall(1, Math.min(8, 30 - n));
  const k = b === 1 ? 2 : randzahl(2 ** (b - 1) + 1, 2 ** b);
  return {
    frage: `Das Netz <code>${t(privatesNetz(n))}/${n}</code> soll in mindestens <code>${k}</code> gleich große Subnetze geteilt werden, jedes so groß wie möglich. Welche Präfixlänge bekommen sie?`,
    loesung: `/${n + b}`, pruefe: pruefePraefix(n + b),
    rechenweg: [
      `2${hoch(b - 1)} = ${2 ** (b - 1)} reicht nicht, 2${hoch(b)} = ${2 ** b} reicht für ${k}.`,
      `${b} ${b === 1 ? "Bit" : "Bits"} borgen: ${n} + ${b} = ${n + b}`,
    ],
  };
}

function hosts() {
  const h = zufall(2, 12), x = h === 2 ? 2 : randzahl(2 ** (h - 1) - 1, 2 ** h - 2);
  return {
    frage: `Ein Subnetz soll <code>${d(x)}</code> Hosts aufnehmen, der Router ist mitgezählt. Welche Präfixlänge hat das kleinste passende Subnetz?`,
    loesung: `/${32 - h}`, pruefe: pruefePraefix(32 - h),
    rechenweg: [
      ...(h > 2 ? [`2${hoch(h - 1)} − 2 = ${d(2 ** (h - 1) - 2)} reicht nicht.`] : []),
      `2${hoch(h)} − 2 = ${d(2 ** h - 2)} reicht für ${d(x)}.`, `${h} Hostbits: 32 − ${h} = ${32 - h}`,
    ],
  };
}

function schritt() {
  const m = zufall(17, 30), e = Rechnen.schrittweite(0, m), bits = m - e.index * 8;
  return {
    frage: `Ein Netz wird in Subnetze <code>/${m}</code> geteilt. Mit welcher Schrittweite folgen ihre Netzadressen im ${e.index + 1}. Oktett aufeinander?`,
    loesung: String(e.schritt), pruefe: pruefeZahl(e.schritt),
    rechenweg: [
      `/${m}: ${e.index} · 8 + ${bits}, im ${e.index + 1}. Oktett der Maske ${bits === 1 ? "steht 1 Eins" : `stehen ${bits} Einsen`}.`,
      `Maskenoktett: ${Rechnen.zuBasis(e.maskenoktett, 2, 8)} = ${e.maskenoktett}`,
      `256 − ${e.maskenoktett} = ${e.schritt} = 2${hoch(8 - bits)}`,
    ],
  };
}

function subnetz() {
  const n = zufall(16, 24), b = zufall(2, Math.min(6, 30 - n)), m = n + b, k = zufall(2, 2 ** b);
  const netz = privatesNetz(n), e = Rechnen.subnetz(netz, m, k), s = Rechnen.schrittweite(netz, m);
  const zuschlag = (k - 1) * s.schritt, summe = s.oktett + zuschlag;
  return {
    frage: `Das Netz <code>${t(netz)}/${n}</code> wird in gleich große Subnetze <code>/${m}</code> geteilt. Wie lautet die Netzadresse des <code>${k}.</code> Subnetzes?`,
    loesung: t(e.netz), pruefe: pruefeNetz(e.netz, m), hinweis: fuehrendeNullen,
    rechenweg: [
      `Schrittweite im ${s.index + 1}. Oktett: 256 − ${s.maskenoktett} = ${s.schritt} = 2${hoch(Math.log2(s.schritt))}`,
      `Das 1. Subnetz beginnt bei ${s.oktett}, bis zum ${k}. sind es ${k - 1} ${k === 2 ? "Schritt" : "Schritte"}:`,
      `${s.oktett} + ${k - 1} · ${s.schritt} = ${summe}`,
      ...(summe > 255 ? [`Übertrag: ${summe} = ${Math.floor(summe / 256)} · 256 + ${summe % 256}`, `Das ${s.index}. Oktett wächst um ${Math.floor(summe / 256)}, im ${s.index + 1}. steht ${summe % 256}.`] : []),
    ],
  };
}

function vlsm() {
  const n = zufall(22, 24), netz = privatesNetz(n);
  // drei verschiedene Größen, die zusammen immer in das Netz passen
  const groessen = shuffle(Array.from({ length: 30 - n }, (_, i) => i + 2)).slice(0, 3);
  const namen = shuffle(BEREICHE).slice(0, 3);
  const liste = groessen.map((h, i) => ({ name: namen[i], hosts: h === 2 ? 2 : zufall(2 ** (h - 1) - 1, 2 ** h - 2) }));
  const plan = Rechnen.vlsm(netz, n, liste), gesucht = plan[aus([0, 1, 1, 2, 2, 2])];
  return {
    frage: `Teile <code>${t(netz)}/${n}</code> lückenlos auf, das größte Subnetz zuerst, jedes so klein wie möglich: ` +
      liste.map((e) => `${e.name} <code>${e.hosts}</code> Hosts`).join(", ") + ` (Router mitgezählt). Welche Netzadresse bekommt der Bereich <code>${gesucht.name}</code>?`,
    loesung: t(gesucht.netz), pruefe: pruefeNetz(gesucht.netz, gesucht.praefix), hinweis: fuehrendeNullen,
    rechenweg: plan.flatMap((e) => [`${e.name}: ${e.hosts} Hosts, 2${hoch(e.h)} = ${e.groesse} Adressen`, `  ${t(e.netz)}/${e.praefix} bis ${t(e.netz + e.groesse - 1)}`]),
  };
}

function setup() {
  noCanvas();
  const aufgaben = { anzahl, praefix, hosts, schritt, subnetz, vlsm };
  new Trainer("Trainer: Subnetze berechnen", (stufe) => aufgaben[stufe === "mix" ? aus(Object.keys(aufgaben)) : stufe](), {
    stufen: [["anzahl", "Anzahl Subnetze"], ["praefix", "Neue Präfixlänge"], ["hosts", "Bedarf an Hosts"], ["schritt", "Schrittweite"], ["subnetz", "Netzadresse"], ["vlsm", "Verschieden groß"], ["mix", "Mischung"]],
  });
}
