# Leitfaden: zwei Claude-Code-Sitzungen mit herdr

Dieser Leitfaden zeigt, wie du nach der Pilotphase ein neues Modul auf einem Linux-Rechner baust. Zwei Claude-Code-Sitzungen arbeiten getrennt nach [TDG](TDG.md):

- **Testsitzung** (`pruefer`): schreibt die Tests aus dem Fachvertrag. Sie sieht keinen Code des neuen Moduls.
- **Umsetzungssitzung** (`bau`): baut das Modul aus demselben Fachvertrag. Sie sieht die Tests nie.

[herdr](https://github.com/herdrdev/herdr) hält beide Sitzungen in einem Terminalfenster zusammen. Es zeigt an, welche Sitzung arbeitet und welche auf dich wartet, und es lässt sie weiterlaufen, wenn du das Fenster schließt.

Als Beispiel dient Modul 23 „Die Von-Neumann-Architektur“. Für ein anderes Modul ersetzt du `23` und den Titel.

> **Stand:** herdr 0.9.5 (Dezember 2026), nach der offiziellen Dokumentation. Die herdr-Befehle in diesem Leitfaden sind **noch nicht auf einem echten Rechner erprobt**. Beim ersten Durchgang die Abweichungen hier eintragen. Die Git-Befehle (Worktree, Zusammenführen, Aufräumen), die Testbefehle und das Fehlerprotokoll sind erprobt.

## Das Bild im Kopf

```
herdr ─────────────────────────────────────────────────────────────────────────
 Sidebar            Workspace „IT-Grundlagen“ (Ordner des Kurses, Zweig modul-23)
 ┌──────────────┐  ┌───────────────────────────────┬──────────────────────────┐
 │IT-Grundlagen │  │ pruefer                       │ Shell der Kursleitung    │
 │  ● working   │  │ claude (Testsitzung)          │ git, npm test, Diff      │
 │ └ modul-23-  │  │ schreibt tests/…/23.spec.js   │                          │
 │   bau        │  │                               │                          │
 │  ◐ blocked   │  └───────────────────────────────┴──────────────────────────┘
 └──────────────┘
                    Workspace „modul-23-bau“ (eigener Ordner: Git-Worktree,
                    Zweig modul-23-bau, hier gibt es die neuen Tests nicht)
                   ┌───────────────────────────────┬──────────────────────────┐
                   │ bau                           │ Shell                    │
                   │ claude (Umsetzungssitzung)    │ pruefen.py, Vorschau     │
                   └───────────────────────────────┴──────────────────────────┘
```

Die beiden Sitzungen arbeiten in **zwei verschiedenen Ordnern**. Ein Git-Worktree ist ein zweiter Arbeitsordner desselben Repositorys mit eigenem Zweig. Die Testsitzung schreibt ihre Tests im Kursordner auf den Zweig `modul-23`. Der Worktree der Umsetzung wurde vorher abgezweigt, dort gibt es diese Tests gar nicht. Das trennt sicherer als jede Rechteeinstellung. Zusätzlich verbieten die Einstellungen in `tests/tdg/` das Lesen der übrigen Tests.

## Einmal einrichten

### Programme

1. **Claude Code** installieren und anmelden (`claude` startet ohne Fehler).
2. **herdr** installieren. Das Installationsskript legt eine einzelne Programmdatei ab:

   ```bash
   curl -fsSL https://herdr.dev/install.sh | sh
   ```

   Alternativen: `brew install herdr`, `mise use -g herdr` oder die Programmdatei `herdr-linux-x86_64` von den [GitHub-Releases](https://github.com/herdrdev/herdr/releases) (Prüfsumme in `distribution/latest.json` des Repositorys).

3. Die **Claude-Integration** von herdr installieren:

   ```bash
   herdr integration install claude
   ```

   Sie legt `~/.claude/hooks/herdr-agent-state.sh` an und trägt einen `SessionStart`-Hook in `~/.claude/settings.json` ein. Damit merkt sich herdr die Sitzungskennung und kann Claude nach einem Neustart von herdr mit `claude --resume <id>` fortsetzen. Den Status (arbeitet, wartet) erkennt herdr auch ohne Integration am Bildschirm. Der Ordner `~/.claude` muss schon existieren, also vorher einmal `claude` starten.

4. **uv**, **Node.js 22** und **git** wie für den Kurs üblich.

### Kurs

```bash
mkdir -p ~/Projekte && cd ~/Projekte
git clone https://github.com/fdoebbelin/IT-Grundlagen-interaktiv.git
cd IT-Grundlagen-interaktiv
uv sync
uv run --group pruefen playwright install chromium
```

```bash
cd tests && npm ci && npx playwright install chromium && npm test
```

Der letzte Befehl muss grün sein, bevor du ein neues Modul beginnst. Die Tests der Kursseite werden übersprungen, wenn sie nicht gebaut ist. Das ist in Ordnung.

### herdr einstellen (optional)

`~/.config/herdr/config.toml` (eine Vorlage mit allen Werten gibt `herdr --default-config` aus):

```toml
# Worktrees, die herdr über die Sidebar anlegt, landen hier
[worktrees]
directory = "~/Projekte/worktrees"

# Hinweis, wenn eine Sitzung fertig ist oder auf dich wartet
[ui.toast]
delivery = "system"     # Benachrichtigung des Desktops, "herdr" für eine Einblendung
```

Nach einer Änderung: `herdr server reload-config`.

**Strg+B:** herdr nutzt Strg+B als Präfix, Claude Code nutzt die Taste selbst, um einen laufenden Befehl in den Hintergrund zu schicken. Wer das in Claude braucht, legt das Präfix auf eine andere Taste, z. B.:

```toml
[keys]
prefix = "ctrl+a"
```

Dann gilt überall in diesem Leitfaden Strg+A statt Strg+B. Strg+A springt in Shell und Claude allerdings an den Zeilenanfang. Wähle, was dich weniger stört.

## herdr in fünf Minuten

Starte herdr im Kursordner:

```bash
cd ~/Projekte/IT-Grundlagen-interaktiv && herdr
```

herdr legt beim ersten Start einen Workspace an. Alles geht mit der Maus: Fenster anklicken, Rand ziehen, Rechtsklick für Menüs (teilen, umbenennen, Worktree). Mit der Tastatur drückst du erst das Präfix **Strg+B**, lässt los und drückst dann die Taste:

| Was | Taste |
|---|---|
| Fenster rechts daneben teilen / darunter | `Strg+B v` / `Strg+B -` |
| zwischen Fenstern wechseln | `Strg+B h j k l` (links, unten, oben, rechts) |
| Fenster groß / wieder klein | `Strg+B z` |
| Fenster schließen | `Strg+B x` |
| Workspaces durchgehen | `Strg+B w` |
| neuer Workspace / umbenennen | `Strg+B Shift+N` / `Strg+B Shift+W` |
| Sprung zu einer Sitzung (mit Filter b = wartet, w = arbeitet) | `Strg+B g` |
| zurückblättern und kopieren | `Strg+B [` (Ende mit `q`) |
| alle Tasten anzeigen | `Strg+B ?` |
| **herdr verlassen, alles läuft weiter** | `Strg+B q` |

Wieder hinein mit `herdr`. Ganz beenden, mit allen Sitzungen: `herdr server stop`.

In der Sidebar steht für jede Claude-Sitzung ihr Zustand:

| Zustand | Bedeutung | Was du tust |
|---|---|---|
| `working` | Claude arbeitet | warten oder in der anderen Sitzung weitermachen |
| `blocked` | Claude fragt oder will eine Erlaubnis | hinsehen, entscheiden |
| `done` | fertig, noch nicht angesehen | Ergebnis lesen |
| `idle` | fertig und angesehen | nächster Auftrag |

## Ablauf für ein Modul

Die Befehle stehen jeweils mit dem Fenster, in dem sie laufen.

### 1. Zweig und Fachvertrag

**Shell der Kursleitung** (Kursordner):

```bash
git switch main && git pull
```

```bash
git switch -c modul-23
```

Den Fachvertrag schreibst du selbst oder lässt einen Entwurf schreiben. Für den Entwurf startest du im linken Fenster eine **normale** Claude-Sitzung (`claude`) und gibst ihr:

> Lies AGENTS.md, PLANUNG.md (Zeile zu Modul 23) und tests/fachvertraege/VORLAGE.md. Schreibe einen Entwurf für tests/fachvertraege/23-von-neumann-architektur.md. Beschreibe nur beobachtbares Verhalten und die Schnittstelle, keine Umsetzung. Sammle offene Fragen am Ende.

Dann liest du den Entwurf mit der Kontrollfrage aus der Vorlage, änderst, was nicht stimmt, klärst die offenen Fragen und trägst dich oben unter „geprüft von“ ein. Beende diese Sitzung (`/exit`): Sie kennt jetzt deine Gedanken zur Umsetzung, die Testsitzung soll frisch beginnen.

```bash
git add tests/fachvertraege/23-von-neumann-architektur.md
```

```bash
git commit -m "Fachvertrag: Modul 23"
```

### 2. Worktree für die Umsetzung abzweigen

Jetzt, **bevor** es Tests gibt, entsteht der Ordner für die Umsetzung. **Shell der Kursleitung:**

```bash
git worktree add ../worktrees/it-grundlagen-23 -b modul-23-bau
```

Der neue Ordner `~/Projekte/worktrees/it-grundlagen-23` enthält den Kurs mit Fachvertrag, aber ohne die Tests für Modul 23. Er braucht seine eigene Python-Umgebung:

```bash
(cd ../worktrees/it-grundlagen-23 && uv sync)
```

In herdr öffnest du ihn als eigenen Workspace: Rechtsklick auf den Workspace „IT-Grundlagen“ in der Sidebar, **Open worktree…**, dann `modul-23-bau` wählen. herdr ordnet ihn unter dem Kurs-Workspace ein. Teile ihn mit `Strg+B v` in zwei Fenster.

> Statt des `git`-Befehls geht auch **New worktree** im selben Menü. Prüfe dann mit `git -C <ordner> log -1`, dass der Worktree auf dem Commit mit dem Fachvertrag steht.

### 3. Testsitzung starten

**Linkes Fenster im Workspace „IT-Grundlagen“** (Kursordner, Zweig `modul-23`):

```bash
claude --settings tests/tdg/pruefung.settings.json
```

Auftrag:

> Du bist die Testsitzung nach tests/TDG.md. Lies tests/tdg/pruefkontext.md und tests/fachvertraege/23-von-neumann-architektur.md. Schreibe die Tests für Modul 23. Liste am Ende auf, welcher Satz des Fachvertrags welche Tests abdeckt, und welche Fragen offen sind.

Damit du die Sitzung später gezielt ansprechen kannst, gib ihr einen Namen. In der Shell der Kursleitung:

```bash
herdr agent list
```

```bash
herdr agent rename <pane-id-aus-der-liste> pruefer
```

### 4. Umsetzungssitzung starten, parallel

Die Umsetzung braucht die Tests nicht. Sie kann also schon starten, während die Testsitzung noch schreibt. **Linkes Fenster im Workspace „modul-23-bau“** (Worktree):

```bash
claude --settings tests/tdg/umsetzung.settings.json
```

Auftrag:

> Du bist die Umsetzungssitzung nach tests/TDG.md. Lies tests/tdg/umsetzungskontext.md und tests/fachvertraege/23-von-neumann-architektur.md. Baue Modul 23. Lies nichts anderes unter tests/. Führe am Ende nur werkzeuge/pruefen.py für das Modul aus.

Benennen wie oben, Name `bau`.

Beide Sitzungen fragen vor jedem Shell-Befehl nach (`"ask": ["Bash"]`). Lies bei der **Umsetzungssitzung** jede Anfrage: Lehne alles ab, was Tests auf anderem Weg lesen würde, etwa `cat tests/…`, `git show modul-23:…`, `git log -p`, `git diff modul-23` oder Pfade, die in den Kursordner `~/Projekte/IT-Grundlagen-interaktiv` zeigen.

Mit `Strg+B g` und dem Filter `b` findest du die Sitzung, die gerade auf dich wartet.

### 5. Tests prüfen und festhalten

Wenn `pruefer` fertig ist, liest du die Tests, bis du jede Erwartung erklären kannst und sie zu einem Satz im Fachvertrag passt. Lücken oder Fehler lässt du in derselben Sitzung nachbessern. Dann **Shell der Kursleitung:**

```bash
cd tests && npx playwright test schaubilder/23.spec.js --project=schaubilder; cd ..
```

Die Tests sind jetzt rot, denn das Modul gibt es auf diesem Zweig noch nicht. Rot heißt hier: Die Tests laufen und finden nichts. Ein Syntaxfehler im Test wäre etwas anderes und muss vorher weg.

```bash
git add tests && git commit -m "Tests: Modul 23"
```

### 6. Diff der Umsetzung sichten

Wenn `bau` fertig ist und `pruefen.py` 0 Fehler meldet, siehst du dir die Änderungen an, **bevor** die Tests laufen. **Shell im Workspace „modul-23-bau“:**

```bash
git status --short
```

```bash
git diff --stat
```

Zuerst die Reichweite: Hat die Sitzung nur angefasst, was zum Modul gehört (Modul, `schaubilder/23-*.js`, `rechnen.js`, README, PLANUNG)? Dann die riskanten Stellen: neue Rechenfunktionen, die Beschriftungen und Zustandstexte der Schnittstelle. Probiere die Schaubilder einmal selbst aus (`23-NAME` durch den Namen aus dem Fachvertrag ersetzen):

```bash
uv run python schaubild.py 23-NAME > /tmp/vorschau.html && xdg-open /tmp/vorschau.html
```

Passt alles:

```bash
git add -A && git commit -m "Block B: Modul 23 Die Von-Neumann-Architektur"
```

### 7. Zusammenführen und testen

**Shell der Kursleitung** (Kursordner):

```bash
git merge --no-ff modul-23-bau -m "Modul 23 mit Tests zusammenführen"
```

```bash
cd tests && npm run test:einheit && npm run test:aufbau && npx playwright test schaubilder/23.spec.js --project=schaubilder; cd ..
```

**Grün:** weiter mit Schritt 9.

### 8. Rot: Ursache suchen

Die Reihenfolge aus [TDG.md](TDG.md) gilt: erst Umgebung, dann Schaubild, dann Test oder Fachvertrag. Den Bericht mit Bildschirmfotos und Spuren öffnest du mit `cd tests && npm run bericht`.

**Liegt es am Schaubild**, bekommt `bau` nur das Fehlerprotokoll, nie die Testausgabe. Die normale Ausgabe enthält Testnamen und Zeilen aus den Testdateien. **Shell der Kursleitung:**

```bash
cd tests && PLAYWRIGHT_JSON_OUTPUT_NAME=ergebnisse/bericht.json npx playwright test schaubilder/23.spec.js --project=schaubilder --reporter=json --retries=0 > /dev/null; node hilfen/fehlerprotokoll.js ergebnisse/bericht.json > /tmp/fehlerprotokoll-23.md; cd ..
```

Das Protokoll nennt je Schaubild nur „erwartet“ und „beobachtet“. Lies es, bevor es weitergeht. Dann schickst du es an die Umsetzungssitzung:

```bash
herdr agent prompt bau "$(cat /tmp/fehlerprotokoll-23.md)"
```

(Oder den Inhalt von `/tmp/fehlerprotokoll-23.md` von Hand in das Fenster von `bau` kopieren.) Nach der Reparatur: Diff sichten (Schritt 6), committen im Worktree, zusammenführen und testen (Schritt 7).

**Liegt es am Test**, lässt du `pruefer` ihn ändern und committest das getrennt: `Tests: Modul 23 …`. **Liegt es am Fachvertrag**, änderst du ihn selbst, committest, und beide Sitzungen bekommen den Hinweis, ihn neu zu lesen.

Nie Test und Schaubild im selben Schritt ändern.

### 9. Abschließen

Die ganze Suite einmal laufen lassen, mit gebauter Kursseite:

```bash
uv run --group lite --group pruefen python werkzeuge/lite_bauen.py
```

```bash
cd tests && npm test; cd ..
```

HANDOFF.md aktualisieren: in einer gewöhnlichen Sitzung im Kursordner (`claude`, ohne `--settings`) mit `/handoff`, nicht in `pruefer` oder `bau`. Was die beiden noch offen gemeldet haben, gibst du dort mit. Dann den Zweig hochladen und einen Pull Request öffnen (oder nach Absprache direkt auf `main`). Die CI muss grün sein.

```bash
git push -u origin modul-23
```

Aufräumen, wenn alles auf `main` ist. Den Workspace „modul-23-bau“ in herdr schließen (`Strg+B Shift+D`), dann:

```bash
git worktree remove ../worktrees/it-grundlagen-23
```

```bash
git branch -d modul-23-bau
```

Beide Claude-Sitzungen mit `/exit` beenden. Für das nächste Modul beginnen beide frisch.

## Regeln, die die Trennung tragen

- Die Umsetzungssitzung bekommt nie Testdateien, Testnamen oder die normale Testausgabe, nur Fachvertrag und Fehlerprotokoll.
- Der Worktree für die Umsetzung entsteht **nach** dem Fachvertrag und **vor** den Tests. Nie den Zweig `modul-23` in `modul-23-bau` hineinführen, solange gebaut wird.
- Shell-Anfragen der Umsetzungssitzung lesen, bevor du sie erlaubst. Kein „immer erlauben“ für `git` oder `cat`.
- Eine Sitzung, die den Fachvertrag mit dir entworfen hat, schreibt keine Tests und baut nicht. Neue Rolle, neue Sitzung.
- Test und Schaubild nie im selben Schritt ändern, jede Änderung ein eigener Commit.

## Wenn etwas hakt

| Beobachtung | Abhilfe |
|---|---|
| Sidebar zeigt `idle`, obwohl Claude eine Frage stellt | `herdr agent explain <pane-id>` zeigt, warum. Fenster ansehen, bevor du etwas schickst. |
| herdr erkennt Claude gar nicht | Startet die Shell automatisch tmux? Dann sieht herdr nur tmux. In der Shell-Startdatei die Bedingung um `"${HERDR_ENV:-}" != 1` ergänzen. |
| `herdr agent prompt bau …` meldet `agent_blocked` | `bau` wartet auf eine Erlaubnis. Erst dort entscheiden. |
| Nach einem Neustart des Rechners fehlt der Gesprächsverlauf | Nur mit installierter Integration kehrt Claude über `--resume` zurück. Sonst die Sitzung neu starten und den Auftrag wiederholen. Der Stand liegt ohnehin in Git. |
| Strg+B kommt nicht bei Claude an | herdr fängt das Präfix ab, siehe „herdr einstellen“. |
| Tests der Kursseite werden übersprungen | Kursseite bauen (Schritt 9). |

## Quellen

- herdr: [README](https://github.com/herdrdev/herdr), Dokumentation 0.9.5 im Repository unter `docs/versions/0.9.5/` (Quick start, Concepts, Keyboard, Agents, Integrations, Configuration, Session state) und die Agent-Skill `skills/herdr/SKILL.md`. Online: herdr.dev/docs
- Arbeitsweise: [TDG.md](TDG.md), Kontexte in [tdg/](tdg/)
