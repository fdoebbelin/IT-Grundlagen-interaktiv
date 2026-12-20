// Einstellungen der Testsuite. Aufruf aus dem Ordner tests/: npm test
// Erklärungen zu den vier Testarten stehen in tests/README.md.

const { defineConfig } = require("@playwright/test");

const PORT = 8770;
// Ein anderes Chromium als das von Playwright installierte (etwa in einer
// Cloud-Sitzung mit vorinstalliertem Browser) gibt CHROMIUM an.
const chromium = process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {};
// Hinter einem Proxy (etwa in einer Cloud-Sitzung) braucht der Browser ihn für jsDelivr,
// den eigenen Testserver erreicht er direkt.
const proxy = process.env.HTTPS_PROXY
  ? { proxy: { server: process.env.HTTPS_PROXY, bypass: "127.0.0.1,localhost" } }
  : {};

// Laufen nur Projekte ohne Browser (wie in der CI), braucht es keinen Testserver.
const projekte = process.argv.filter((a) => a.startsWith("--project=")).map((a) => a.slice(10));
const nurOhneBrowser = projekte.length > 0 && projekte.every((p) => ["einheit", "aufbau"].includes(p));

module.exports = defineConfig({
  outputDir: "ergebnisse",
  // In der CI erscheinen Fehler als Anmerkung an der Datei.
  reporter: process.env.CI
    ? [["github"], ["list"]]
    : [["list"], ["html", { outputFolder: "bericht", open: "never" }]],
  timeout: 30_000,
  expect: { timeout: 8_000 },
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    launchOptions: { ...chromium, ...proxy },
  },
  projects: [
    // Rechenfunktionen und Aufbau brauchen keinen Browser.
    { name: "einheit", testDir: "einheit" },
    { name: "aufbau", testDir: "aufbau" },
    // Browsertests einmal wiederholen, falls jsDelivr kurz hakt.
    // Wiederholte Tests erscheinen im Bericht als „flaky“.
    { name: "schaubilder", testDir: "schaubilder", retries: 1, use: { viewport: { width: 700, height: 900 } } },
    // Voici lädt Python in den Browser, das dauert und braucht viel Speicher.
    // Deshalb immer nur eine Seite auf einmal.
    { name: "kursseite", testDir: "kursseite", workers: 1, retries: 1, timeout: 120_000, use: { viewport: { width: 1200, height: 900 } } },
  ],
  // Liefert jedes Schaubild als eigene Seite und die gebaute Kursseite aus _site/.
  webServer: nurOhneBrowser ? undefined : {
    command: `uv run python hilfen/server.py ${PORT}`,
    url: `http://127.0.0.1:${PORT}/bereit`,
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
