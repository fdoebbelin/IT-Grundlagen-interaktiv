// Modul 00: ein einfacher Trainer, um die Bedienung kennenzulernen.

function setup() {
  noCanvas();
  new Trainer("Probe-Trainer: Tage und Wochen", (stufe) => {
    const wochen = stufe === "schwer" ? 10 + Math.floor(Math.random() * 43) : 1 + Math.floor(Math.random() * 9);
    const tage = wochen * 7;
    return {
      frage: `Wie viele Tage haben <strong>${wochen}</strong> Wochen?`,
      loesung: String(tage),
      pruefe: (e) => Number(e.replace(/\s/g, "")) === tage,
      rechenweg: [`Eine Woche hat 7 Tage.`, `${wochen} · 7 = ${tage}`],
    };
  }, { stufen: [["leicht", "leicht (1 bis 9 Wochen)"], ["schwer", "schwer (bis 52 Wochen)"]], platzhalter: "z. B. 14" });
}
