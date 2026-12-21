// Modul 43, Teil 5: Liegen zwei PCs im selben Netz? Dann reicht der Switch.
// Sonst geht das Paket über das Standardgateway, den Router.

let feldA, feldB, praefix;

function setup() {
  leinwand(640, 400);
  leiste();
  feldA = adressfeld("PC A:", "192.168.10.77");
  feldB = adressfeld("PC B:", "192.168.10.130");
  leiste();
  praefix = regler("Präfixlänge:", 8, 30, 24, 1, () => {}, (w) => `/${w}`);
}

function draw() {
  background(FARBE.flaeche);
  const n = praefix.wert(), t = Rechnen.adresseText;
  const r = Rechnen.nachbarn(feldA.adresse, feldB.adresse, n);
  const verschieden = [];
  for (let i = 0; i < n; i++) {
    if (Math.floor(r.A.adresse / 2 ** (31 - i)) % 2 !== Math.floor(r.B.adresse / 2 ** (31 - i)) % 2) verschieden.push(i);
  }
  zeichneAnteile(16, n);
  zeichneAdressreihe(50, "PC A", r.A.adresse, { praefix: n, markiert: verschieden });
  zeichneAdressreihe(112, "PC B", r.B.adresse, { praefix: n, markiert: verschieden });
  zeichneGrenze(n, 50, 112);
  noStroke();
  fill(verschieden.length ? FARBE.falsch : FARBE.text);
  textSize(14);
  text(verschieden.length
    ? `Rot umrandet: ${verschieden.length} ${verschieden.length === 1 ? "Bit ist" : "Bits sind"} im Netzanteil verschieden.`
    : "Der Netzanteil ist bei beiden gleich.", 320, 162);

  // Weg des Pakets: direkt über den Switch oder über den Router
  geraet(20, 224, "PC A", `Netz ${t(r.A.netz)}`);
  geraet(460, 224, "PC B", `Netz ${t(r.B.netz)}`);
  const direkt = r.art === "direkt", gateway = r.art === "gateway";
  if (gateway) {
    geraet(240, 190, "Router", "Standardgateway");
    pfeil(182, 246, 236, 226, FARBE.steuerung, 4);
    pfeil(402, 226, 456, 246, FARBE.steuerung, 4);
  } else {
    geraet(240, 224, "Switch", "");
    if (direkt) {
      pfeil(182, 250, 236, 250, FARBE.adresse, 4);
      pfeil(402, 250, 456, 250, FARBE.adresse, 4);
    }
  }
  const texte = {
    direkt: `Gleiches Netz: PC A erreicht PC B direkt über den Switch.`,
    gateway: "Verschiedene Netze: PC A schickt das Paket an sein Standardgateway. Der Router leitet es weiter.",
    konflikt: "Adresskonflikt: Beide PCs haben dieselbe Adresse.",
    rolle: `${r.urteil} Kein Gerät darf sie bekommen.`,
  };
  const hinweis = [["PC A", feldA], ["PC B", feldB]].filter(([, f]) => f.hinweis).map(([name, f]) => `${name}: ${f.hinweis}`).join(" ");
  zeichneHinweis(hinweis, texte[r.art], 304, 90);
  beschreibe(`A ${t(r.A.adresse)}/${n} in Netz ${t(r.A.netz)}, B ${t(r.B.adresse)}/${n} in Netz ${t(r.B.netz)}. ${r.urteil}` + (hinweis ? ` Hinweis: ${hinweis}` : ""));
}

function geraet(x, y, name, zusatz) {
  kasten(x, y, 160, 54, name);
  noStroke();
  fill(FARBE.hell);
  textSize(13);
  text(zusatz, x + 80, y + 38);
}
