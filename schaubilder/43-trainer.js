// Modul 43: Trainer für Maske, Netzadresse, Broadcastadresse, Hosts und Nachbarschaft.

const zufall = (von, bis) => von + Math.floor(Math.random() * (bis - von + 1));
const aus = (liste) => liste[zufall(0, liste.length - 1)];
const t = Rechnen.adresseText;
const PRIVAT = Rechnen.ADRESSBEREICHE.filter((b) => b.art === "privat");
const fuehrendeNullen = (e) => {
  const fehler = Rechnen.liesAdresse(e.replace(/\s*\/\s*\d+\s*$/, "")).fehler || "";
  return fehler.startsWith("Bitte") ? fehler : "";
};

/** Präfixlänge von mindestens bis 30, meist mit der Grenze mitten in einem Oktett. */
function praefix(mindestens) {
  const alle = [];
  for (let n = mindestens; n <= 30; n++) if (n % 8 !== 0) alle.push(n);
  return Math.random() < 0.15 ? 24 : aus(alle);
}

/** Zufälliger Host aus dem Netz, nie Netz- oder Broadcastadresse. */
const host = (netz, n) => netz + zufall(1, 2 ** (32 - n) - 2);

/** Privates Netz: Das Netz liegt immer ganz in einem privaten Bereich. */
function privatesNetz() {
  const b = aus(PRIVAT), n = praefix(b.praefix + 1);
  return { b, n, netz: Rechnen.netzVon(b.netz + zufall(0, 2 ** (32 - b.praefix) - 1), n).netz };
}

const zeile = (name, wert) => `${name.padEnd(19)}${String(wert).padStart(3)} = ${Rechnen.zuBasis(wert, 2, 8)}`;

/** Rechenzeilen für das Oktett, in dem die Grenze liegt. */
function grenzoktett(adresse, n) {
  const i = Math.floor(n / 8);
  const e = Rechnen.netzVon(adresse, n), o = (x) => Rechnen.oktette(x)[i];
  return {
    i, e,
    zeilen: [
      n % 8 === 0
        ? `/${n}: Die ersten ${i} Oktette sind Netzanteil, das ${i + 1}. beginnt mit Hostbits.`
        : `/${n}: ${i} · 8 + ${n % 8} Netzbits, die Grenze liegt im ${i + 1}. Oktett.`,
      zeile("Adresse", o(adresse)), zeile("Maske", o(e.maske)), zeile("Adresse UND Maske", o(e.netz)),
    ],
  };
}

/** Antwort „10.0.0.0“ oder „10.0.0.0/8“ mit der richtigen Präfixlänge. */
function pruefeAdresse(eingabe, adresse, n) {
  const [vorn, hinten, ...rest] = eingabe.split("/");
  if (rest.length || (hinten !== undefined && Rechnen.liesGanzzahl(hinten) !== n)) return false;
  return Rechnen.liesAdresse(vorn).adresse === adresse;
}

function maske() {
  const n = zufall(8, 30), m = t(Rechnen.subnetzmaske(n));
  const i = Math.floor(n / 8), rest = n % 8;
  const oktett = Rechnen.oktette(Rechnen.subnetzmaske(n))[i];
  const weg = [`${i} Oktette mit 255: ${i} · 8 = ${i * 8} Einsen`, `${i + 1}. Oktett: ${oktett} = ${Rechnen.zuBasis(oktett, 2, 8)}, ${rest} ${rest === 1 ? "Eins" : "Einsen"}`, `zusammen ${i * 8} + ${rest} = ${n} Einsen`];
  if (Math.random() < 0.5) {
    return {
      frage: `Schreibe die Präfixlänge <code>/${n}</code> als Subnetzmaske.`,
      loesung: m, rechenweg: weg, hinweis: fuehrendeNullen,
      pruefe: (e) => Rechnen.liesAdresse(e).adresse === Rechnen.subnetzmaske(n),
    };
  }
  return {
    frage: `Welche Präfixlänge gehört zur Subnetzmaske <code>${m}</code>?`,
    loesung: `/${n}`, rechenweg: weg,
    pruefe: (e) => Rechnen.liesGanzzahl(e.trim().replace(/^\//, "")) === n,
  };
}

function netz() {
  const { n, netz: start } = privatesNetz(), adresse = host(start, n);
  const g = grenzoktett(adresse, n);
  return {
    frage: `Ein PC hat die Adresse <code>${t(adresse)}/${n}</code>. Wie lautet die Netzadresse?`,
    loesung: t(g.e.netz), hinweis: fuehrendeNullen,
    pruefe: (e) => pruefeAdresse(e, g.e.netz, n),
    rechenweg: [...g.zeilen, "Oktette links davon bleiben, rechts davon steht 0."],
  };
}

function broadcast() {
  const { n, netz: start } = privatesNetz(), adresse = host(start, n);
  const g = grenzoktett(adresse, n);
  return {
    frage: `Ein PC hat die Adresse <code>${t(adresse)}/${n}</code>. Wie lautet die Broadcastadresse?`,
    loesung: t(g.e.broadcast), hinweis: fuehrendeNullen,
    pruefe: (e) => pruefeAdresse(e, g.e.broadcast, n),
    rechenweg: [...g.zeilen, zeile("Hostbits auf 1", Rechnen.oktette(g.e.broadcast)[g.i]), "Oktette links davon bleiben, rechts davon steht 255."],
  };
}

function hosts() {
  const n = zufall(16, 30), h = 32 - n, anzahl = 2 ** h - 2;
  return {
    frage: `Wie viele Hosts passen in ein Netz mit der Präfixlänge <code>/${n}</code>?`,
    loesung: Rechnen.deutsch(anzahl),
    pruefe: (e) => Rechnen.liesGanzzahl(e) === anzahl,
    rechenweg: [`Hostbits: 32 − ${n} = ${h}`, `2${hoch(h)} = ${Rechnen.deutsch(2 ** h)} Adressen`, "minus Netzadresse und Broadcastadresse:", `${Rechnen.deutsch(2 ** h)} − 2 = ${Rechnen.deutsch(anzahl)}`],
  };
}

function nachbar() {
  const { b, n, netz: start } = privatesNetz(), a = host(start, n);
  const gleich = Math.random() < 0.5;
  // Anderes Netz: eines der letzten Netzbits kippen, aber im privaten Bereich bleiben
  const bit = zufall(Math.max(b.praefix, n - 3), n - 1);
  const zweites = gleich ? start : (start ^ (2 ** (31 - bit))) >>> 0;
  let c = host(zweites, n);
  while (c === a) c = host(zweites, n);
  const [A, C] = [a, c].map((x) => Rechnen.netzVon(x, n).netz);
  return {
    frage: `PC A hat <code>${t(a)}/${n}</code>, PC B hat <code>${t(c)}/${n}</code>. Liegen beide im selben Netz (ja oder nein)?`,
    loesung: A === C ? "ja" : "nein",
    pruefe: (e) => (A === C ? ["ja", "j"] : ["nein", "n"]).includes(e.trim().toLowerCase()),
    rechenweg: [
      "PC A", ...grenzoktett(a, n).zeilen, "PC B", ...grenzoktett(c, n).zeilen.slice(1),
      `Netz von A: ${t(A)}`, `Netz von B: ${t(C)}`,
    ],
  };
}

function setup() {
  noCanvas();
  const aufgaben = { maske, netz, broadcast, hosts, nachbar };
  new Trainer("Trainer: IPv4-Adressen", (stufe) => aufgaben[stufe === "mix" ? aus(Object.keys(aufgaben)) : stufe](), {
    stufen: [["maske", "Maske und CIDR"], ["netz", "Netzadresse"], ["broadcast", "Broadcast"], ["hosts", "Hosts"], ["nachbar", "Gleiches Netz?"], ["mix", "Mischung"]],
  });
}
