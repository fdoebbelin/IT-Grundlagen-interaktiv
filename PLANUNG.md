# Planung: IT-Grundlagen zum Anfassen

Stand: Dezember 2026. Fertig: Module 00, 10, 12, 23, 24, 26, 43, 44 und 51 sowie das technische Gerüst (Phase 0).

Ein neues Kursprojekt nach dem Vorbild von *p5-Kreativ-Programmieren*, aber mit anderem Ziel: Die Lernenden programmieren nicht. Sie lesen eine Erklärung und probieren das Thema an einem **interaktiven Schaubild** aus. p5.js ist nur das Werkzeug für die Schaubilder, der Code bleibt verborgen.

Zielgruppe: angehende Fachinformatikerinnen und Fachinformatiker im ersten Ausbildungsjahr, Vorbereitung auf Teil 1 der Abschlussprüfung (AP1, „Einrichten eines IT-gestützten Arbeitsplatzes“, 90 Minuten, schriftlich). Nach § 8 der Ausbildungsverordnung umfasst die AP1 die ersten 18 Monate, schulisch also die Lernfelder 1 bis 5 und Teile von Lernfeld 6.

Repository: `fdoebbelin/IT-Grundlagen-interaktiv`.

---

## 1. Leitideen

1. **Erst ausprobieren, dann verstehen.** Jeder Teil hat ein Schaubild, an dem man etwas einstellt, anklickt oder Schritt für Schritt ablaufen lässt. Der Text sagt vorher, worauf man achten soll, und hinterher, was man gerade gesehen hat.
2. **Kein Code im Blick.** Die Lernenden sehen Text, Schaubilder und Aufgaben. Wer neugierig ist, findet den Quelltext im Ordner `schaubilder/`.
3. **Prüfungsnah.** Jedes Modul endet mit Aufgaben im Stil der AP1 (rechnen, zuordnen, begründen) und, wo es passt, mit einem **Trainer**: Er erzeugt zufällige Aufgaben und prüft die Eingabe.
4. **Ein Bild, eine Sprache.** Alle Schaubilder teilen sich Farben, Symbole und Bedienelemente. Ein Datenbus ist in Modul 23 genauso blau wie in Modul 24, eine 1 leuchtet immer gelb.
5. **Hardwarenah, aber anschaulich.** Der rote Faden führt vom Schalter über Gatter und Addierer zum Prozessor, dann hinaus zu Speicher, Schnittstellen und Netzwerk.

---

## 2. Aufbau eines Moduls

Angelehnt an den bisherigen Kurs, aber ohne Programmierübungen.

1. `# NN Titel` und eine kurze Einleitung mit Alltagsbezug („Warum heißt dein Router 192.168.178.1 und nicht einfach Router?“)
2. `## Lernziele` als Liste mit „Du …“-Sätzen
3. Zelle `%load_ext schaubild` (bleibt sichtbar, ist die einzige technische Zeile)
4. Überblick über die Teile (nummerierte Liste)
5. `## Teil 1: …` bis `## Teil N: …`, jeder Teil nach demselben Muster:
   - **Erklärung:** ein Konzept, kurze Sätze, Fachbegriffe beim ersten Auftreten **fett** und erklärt
   - **Schaubild:** eine Zeile `%schaubild name`, das Schaubild erscheint darunter
   - **Probier aus:** zwei bis drei Beobachtungsaufträge, die man nur mit dem Schaubild beantworten kann („Stelle 255 ein. Was passiert, wenn du jetzt +1 drückst?“)
   - **Merke:** ein Kasten mit dem Kern in ein bis zwei Sätzen
6. Ein **Gesamtbild** als letzter Teil: das große Schaubild, in dem alle Teile zusammenspielen (z. B. der ganze Mini-Rechner, der ganze Weg eines Pakets)
7. `## Auf einen Blick`: Spickzettel mit Formeln, Tabellen, Begriffen. Gedacht zum Ausdrucken vor der Prüfung.
8. `## Übungen`: vier Aufgaben im AP1-Stil, die vierte als „Bonus:“. Lösungen mit Rechenweg in aufklappbaren `<details>`-Blöcken.
9. `## Trainer` (wo sinnvoll): zufällige Aufgaben mit Eingabefeld, Rückmeldung und Rechenweg auf Knopfdruck
10. `## Weiterlesen`: Verweis auf passende Kapitel in Lehrbüchern (z. B. IT-Handbuch, Kap. 2.3), Lernfeld-Zuordnung

Jeder Modulkopf nennt außerdem in einer Zeile: **Lernfeld** (LF 2, LF 3 …) und **AP1-Bezug** (●●● prüfungsrelevant, ●● hilfreich, ● Vertiefung).

---

## 3. Gemeinsame Bausteine der Schaubilder

Damit 40 Module einheitlich aussehen und nicht jedes Schaubild das Rad neu erfindet, gibt es eine kleine Bibliothek `schaubilder/gemeinsam.js`:

| Baustein | Zweck | genutzt z. B. in |
|---|---|---|
| `Bit` / `Bitreihe` | anklickbare Lampe 0/1, Reihe mit Stellenwerten darunter | 10, 12, 20, 43 |
| `Regler`, `Knopf`, `Auswahl`, `Eingabe` | einheitliche Bedienelemente auf der Leinwand | überall |
| `Ablauf` | Steuerleiste „◀ Schritt · ▶ Schritt · ▶▶ Abspielen · Tempo · Zurück auf Anfang“ für jeden Prozess | 12, 21, 24, 44, 46, 51 |
| `Kasten`, `Pfeil`, `Leitung` | Blockschaltbilder mit Beschriftung, Leitungen mit wandernden Datenpunkten | 23, 24, 26, 41 |
| `Tabelle` | Wahrheitstabellen, Routing-Tabellen, MAC-Tabellen, die sich live füllen | 20, 42, 46 |
| `Trainer` | Aufgabe erzeugen, Eingabe prüfen, Rechenweg zeigen, Trefferquote | 10–13, 32, 34, 43–45 |

**Farbsprache** (verbindlich für alle Module):

| Farbe | Bedeutung |
|---|---|
| Gelb | 1 / Strom fließt / aktiv |
| Grau | 0 / inaktiv |
| Blau | Daten, Datenbus, Hostanteil |
| Grün | Adressen, Adressbus, Netzanteil |
| Rot/Orange | Steuersignale, Steuerbus, Fehler, geborgte Bits |
| Violett | Ergebnis |

Farbe nie allein: Jede Bedeutung steht zusätzlich als Text oder Symbol da (Farbsehschwäche).

---

## 4. Technik: Was vom bisherigen Repo übernommen wird und was neu ist

**Übernommen:** Jupytext-Markdown als Quelle, JupyterLite auf GitHub Pages, `werkzeuge/pruefen.py` (Playwright lädt jedes Schaubild), `auswahl.py` (CI prüft nur Betroffenes), `lesebeispiele.py`, AGENTS.md/HANDOFF.md/PLANUNG.md, Branch-und-PR-Arbeitsweise, Medien über jsDelivr mit `QUELLEN.md`.

**Neu: Code verstecken.** Die Schaubilder liegen als eigene Dateien in `schaubilder/NN-name.js`. In der Lektion steht nur eine Zeile `%schaubild NN-name`. Die Zeilenmagie (`schaubild.py`) liest die Datei, bettet `rechnen.js`, `gemeinsam.js` und `gemeinsam.css` ein und zeigt das Ergebnis in einem abgeschotteten iframe. In JupyterLite sind die Codezellen zusätzlich eingeklappt.

**Rechenlogik testen.** Alle Rechenkerne stehen in `schaubilder/rechnen.js` ohne p5-Bezug. Die CI testet sie gegen unabhängige Referenzwerte (`tests/einheit/rechnen.spec.js`). Für IPv4-Adressen dient Pythons `ipaddress`-Modul als Referenz.

**Geklärt im Pilot (Dezember 2026):**

1. Der Pyodide-Kern in JupyterLite liest `schaubild.py` und `schaubilder/` aus dem Inhaltsordner. `%schaubild` läuft dort ohne Anpassung.
2. Vorab ausgeführte Notebooks zeigen in JupyterLite **keine** Schaubilder: JupyterLab entfernt iframes aus Ausgaben, die nicht im eigenen Browser entstanden sind.
3. Entscheidung: **Voici für die Lernenden, JupyterLite für Neugierige.** Voici führt jedes Notebook beim Öffnen im Browser aus und zeigt nur Text und Schaubilder, ohne Code und ohne Jupyter-Oberfläche. Eine eigene Startseite listet die Module. Dieselben Module stehen zusätzlich in JupyterLab bereit, mit eingeklappten Codezellen und „Run All Cells“.

---

## 5. Themenplan

Nummern wie im bisherigen Kurs: Jeder Block beginnt bei einer runden Zahl. ★ = ausdrücklich gewünschtes Thema.

### Einstieg (00–01)

| Nr. | Modul | Gesamtbild | Inhalt | LF | AP1 | Stand |
|---|---|---|---|---|---|---|
| 00 | So funktioniert dieser Kurs | Probe-Trainer | Schaubilder bedienen, Ablaufsteuerung, Trainer, Lösungen aufklappen, EVA-Prinzip | – | ● | ✅ |
| 01 | Vom Abakus zum Chip | Zeitleiste zum Durchscrollen | Rechenhilfen, Lochkarte, Zuse, Röhre → Transistor → IC, Mooresches Gesetz (logarithmische Achse) | 1 | ● |  |

### Block A – Information und Zahlen (10–15)

| Nr. | Modul | Gesamtbild | Inhalt | LF | AP1 | Stand |
|---|---|---|---|---|---|---|
| 10 ★ | Stellenwertsysteme | Umrechner dezimal ↔ binär (16 Bit) | Stellenwerttafel mit Bündeln, Zählwerk mit Basis 2–10, Bitlampen, Restwert- und Subtraktionsmethode, 2ⁿ Werte, Trainer | 3, 5 | ●●● | ✅ |
| 11 | Hexadezimal und Oktal | Farbmischer #RRGGBB | Nibble ↔ Hexziffer, Hex in MAC- und IPv6-Adressen, Farbwerte, Umrechnen über das Zweiersystem, Restwertmethode mit Basis 16 und 8, Oktal am Beispiel der Dateirechte | 3, 5 | ●● |  |
| 12 ★ | Binär rechnen | Rechenwerk für 8 Bit: +, −, · 2, : 2, Ergebnis ohne und mit Vorzeichen gedeutet | Addition mit wandernden Überträgen, Überlauf bei fester Bitbreite, Zahlenring, Zweierkomplement, Subtraktion als Addition, Schieben = · 2 / : 2, arithmetisches Schieben | 5 | ●●● | ✅ |
| 13 | Bits, Bytes und Einheiten | Download-Rechner | Kilo vs. Kibi, Bit vs. Byte, Datenrate (Mbit/s) und Übertragungszeit, Speicherbedarf schätzen | 2, 3 | ●●● |  |
| 14 | Text kodieren | Zeichen-Röntgengerät: Zeichen → Codepunkt → UTF-8-Bytes | ASCII, Codepage, Unicode, UTF-8-Aufbau, warum „Ã¤“ statt „ä“ erscheint | 5 | ●● |  |
| 15 | Bilder und Töne kodieren | Pixel-Lupe und Abtast-Oszilloskop | Auflösung, Farbtiefe, Speicherbedarf berechnen, Abtastrate und Bittiefe, verlustfrei vs. verlustbehaftet (Lauflängen-Kodierung zum Zusehen) | 2, 5 | ●● |  |

### Block B – Vom Schalter zum Prozessor (20–26)

| Nr. | Modul | Gesamtbild | Inhalt | LF | AP1 | Stand |
|---|---|---|---|---|---|---|
| 20 | Logik und Gatter | Schaltungsbaukasten zum Anklicken | Schalter und Transistor als Schalter, UND, ODER, NICHT, XOR, NAND, Wahrheitstabellen füllen sich live | 5 | ●● |  |
| 21 | Rechnen mit Gattern | 4-Bit-Addierer mit sichtbarem Übertrag | Halbaddierer, Volladdierer, Kette von Addierern, Bezug zu Modul 12 | – | ● |  |
| 22 | Speichern mit Gattern | Register mit Takt | Rückkopplung, Flipflop, Register, Takt als Herzschlag | – | ● |  |
| 23 ★ | Die Von-Neumann-Architektur | Rechner als Blockbild mit Bussen | Steuerwerk, Rechenwerk, Speicher, Ein-/Ausgabe, Daten-, Adress- und Steuerbus, gemeinsamer Speicher für Befehle und Daten, Von-Neumann-Flaschenhals, Harvard-Architektur im Vergleich | 2 | ●●● | ✅ |
| 24 ★ | Die CPU bei der Arbeit | Mini-Rechner „Kleiner Klaus“ (eigener Befehlssatz) mit acht Befehlen | Register, Befehlszähler, Akkumulator, Befehlszyklus Holen–Dekodieren–Ausführen, Sprünge, ein kleines Programm Schritt für Schritt | 2 | ●● | ✅ |
| 25 | Schneller rechnen | Fließband mit und ohne Pipeline | Taktfrequenz, Pipeline, Cache-Treffer und -Fehlgriffe, Mehrkern, Threads, warum mehr GHz nicht alles ist | 2 | ●● |  |
| 26 ★ | CPU, GPU und NPU | Wettrennen: dieselbe Aufgabe auf wenigen starken vs. vielen einfachen Kernen | Seriell vs. parallel, SIMD, Bildverarbeitung auf der GPU, Matrix-Multiplikation, Multiplizieren-und-Addieren als Kern der KI, NPU, Rechenleistung pro Watt, wofür man welche Einheit kauft | 2 | ●● | ✅ |

### Block C – Hardware des Arbeitsplatzes (30–35)

| Nr. | Modul | Gesamtbild | Inhalt | LF | AP1 | Stand |
|---|---|---|---|---|---|---|
| 30 | Der Computer von innen | Mainboard zum Erkunden (eigene Zeichnung) | Mainboard, Sockel, Chipsatz, RAM-Bänke, M.2, PCIe, Netzteil, Formfaktoren, BIOS/UEFI und Bootvorgang | 2 | ●●● |  |
| 31 | Die Speicherhierarchie | Zeitlupe: Wie lange dauert ein Zugriff, wenn ein Takt eine Sekunde wäre? | Register, Cache, RAM, SSD, HDD, flüchtig vs. nicht flüchtig, DDR-Generationen, Dual Channel | 2 | ●●● |  |
| 32 | Massenspeicher und RAID | RAID-Baukasten mit „Platte ziehen“-Knopf | HDD vs. SSD, SATA vs. NVMe, RAID 0, 1, 5, 6, 10: Kapazität, Ausfallsicherheit, XOR-Parität zum Nachrechnen, Trainer | 2 | ●●● |  |
| 33 | Schnittstellen und Busse | Bandbreiten-Vergleich als Rohre | Seriell vs. parallel, USB-Versionen, PCIe-Lanes, Thunderbolt, HDMI/DisplayPort, Datenraten umrechnen | 2 | ●●● |  |
| 34 | Energie und Nachhaltigkeit | Stromkosten-Rechner für einen Arbeitsplatz | Leistung, Arbeit, kWh, Jahreskosten, Wirkungsgrad des Netzteils, USV (VA und W, Überbrückungszeit), Energielabel, Trainer | 2 | ●●● |  |
| 35 | Bildschirm und Ergonomie | Monitorvergleich mit Pixeldichte | Auflösung, Seitenverhältnis, Bilddiagonale, ppi, Bildwiederholrate, Datenrate eines Videosignals, Panel-Typen, Sehabstand | 2 | ●● |  |

### Block D – Netzwerke (40–47)

| Nr. | Modul | Gesamtbild | Inhalt | LF | AP1 | Stand |
|---|---|---|---|---|---|---|
| 40 | Netzwerke im Überblick | Netzwerkplan zum Zusammenstecken | LAN, WLAN, WAN, Topologien, Switch, Router, Access Point, physischer und logischer Netzplan | 3 | ●●● |  |
| 41 | Schichtenmodelle | Briefumschlag-Animation: Kapselung von oben nach unten | OSI- und TCP/IP-Modell, Geräte und Protokolle den Schichten zuordnen, Trainer zum Zuordnen | 3 | ●●● |  |
| 42 | Ethernet und MAC-Adressen | Switch lernt seine MAC-Tabelle | Aufbau eines Frames, MAC-Adresse, Broadcast, Hub vs. Switch, VLAN als Idee | 3 | ●● |  |
| 43 ★ | IPv4-Adressen | Adresse und Maske als Bitreihen, UND-Verknüpfung live | Aufbau, Netz- und Hostanteil, Subnetzmaske, CIDR-Schreibweise, Netz- und Broadcastadresse, private Bereiche, Zahl der Hosts, gleiches Netz oder Standardgateway | 3 | ●●● | ✅ |
| 44 ★ | Subnetze berechnen | Subnetz-Planer: Netz teilen, Bereiche einfärben | Bits borgen, Anzahl Netze und Hosts, Schrittweite, Netzbereiche tabellieren, unterschiedlich große Subnetze (VLSM), Trainer | 3 | ●●● | ✅ |
| 45 | IPv6 | Adress-Kürzer und -Verlängerer | Hexschreibweise, Kürzungsregeln, Präfix und Interface-ID, Adresstypen (Link-Local, Global Unicast), Trainer | 3 | ●●● |  |
| 46 | Ein Paket auf Reisen | Paket vom Laptop zum Webserver | Standardgateway, Routing-Tabelle, ARP, DHCP (vier Schritte), DNS-Auflösung, NAT im Heimrouter | 3 | ●●● |  |
| 47 | Ports, TCP und UDP | Verbindungsaufbau mit Drei-Wege-Handschlag | Ports und bekannte Dienste, TCP vs. UDP, Paketverlust und Wiederholung | 3 | ●● |  |

### Block E – Software (50–54)

| Nr. | Modul | Gesamtbild | Inhalt | LF | AP1 | Stand |
|---|---|---|---|---|---|---|
| 50 | Das Betriebssystem | Prozess-Planer mit Zeitscheiben | Aufgaben des Betriebssystems, Prozesse und Threads, Zeitscheiben (Round Robin), virtueller Speicher, Treiber | 2 | ●● |  |
| 51 ★ | Compiler und Interpreter | Zwei Übersetzer im Vergleich: alles vorher vs. Zeile für Zeile | Quelltext, Maschinencode, Compiler, Interpreter, Bytecode und virtuelle Maschine, JIT, Fehlerzeitpunkt, Plattformabhängigkeit; Brücke zu Modul 24 (Maschinenbefehle) | 5 | ●●● | ✅ |
| 52 | Algorithmen darstellen | Struktogramm, das sich selbst ausführt | Pseudocode, Programmablaufplan, Struktogramm, Variablen-Tabelle beim Durchlaufen (Schreibtischtest) | 5 | ●●● |  |
| 53 | Suchen und Sortieren | Sortier-Wettrennen | lineare und binäre Suche, Bubble Sort, Vergleiche zählen, Aufwand grob abschätzen | 5 | ●● |  |
| 54 | Daten in Tabellen | Abfrage-Lupe: Zeilen fallen durch WHERE heraus | Tabelle, Datensatz, Primär- und Fremdschlüssel, einfache SELECT-Abfragen, Redundanz | 5 | ●● |  |

### Block F – Sicherheit (60–64)

| Nr. | Modul | Gesamtbild | Inhalt | LF | AP1 | Stand |
|---|---|---|---|---|---|---|
| 60 | Schutzziele und Schutzbedarf | Schutzbedarfs-Matrix zum Ausfüllen | Vertraulichkeit, Integrität, Verfügbarkeit, Schadensszenarien, Schutzbedarfskategorien, Maximumprinzip | 4 | ●●● |  |
| 61 | Datensicherung | Backup-Kalender: Woche ablaufen lassen, am Freitag fällt die Platte aus | Voll-, differentielle und inkrementelle Sicherung, Wiederherstellen, 3-2-1-Regel, Generationenprinzip | 4 | ●●● |  |
| 62 | Fehler erkennen | Bitkipper: Fehler einbauen und finden lassen | Paritätsbit, Prüfsumme, Hashwert, Bezug zur RAID-5-Parität (Modul 32) | 4, 5 | ●● |  |
| 63 | Verschlüsseln | Farbmischen als Schlüsseltausch | Verschiebe-Chiffre, symmetrisch vs. asymmetrisch, öffentlicher und privater Schlüssel, Signatur, HTTPS im Überblick | 4 | ●● |  |
| 64 | Passwörter und Angriffe | Knack-Uhr: Wie lange dauert Durchprobieren? | Zeichenvorrat und Länge, Entropie, Wörterbuchangriff, Hash mit Salz, Mehr-Faktor-Anmeldung, Phishing erkennen | 4 | ●● |  |

### Block P – Prüfungstraining (90–92)

| Nr. | Modul | Inhalt | Stand |
|---|---|---|---|
| 90 | Rechentrainer | alle Trainer an einem Ort: Zahlensysteme, Einheiten und Übertragungszeiten, Speicherbedarf, RAID, Energiekosten, Subnetze, IPv6 |  |
| 91 | Zuordnen und Begriffe | OSI-Schichten, Schnittstellen, Schutzziele, Sicherungsarten: Zuordnungsübungen und Glossar Deutsch–Englisch |  |
| 92 | Eine Probeprüfung | eigene, praxisnahe Fallsituation („Arbeitsplatz für eine neue Kollegin einrichten“) mit Aufgaben über alle Blöcke, Lösungen mit Punkten |  |

### Vielleicht später

- **Block G – Arbeitsplatz planen (70–73):** Nutzwertanalyse mit verschiebbaren Gewichten, Angebotsvergleich, Lizenzmodelle, Cloud-Modelle (IaaS/PaaS/SaaS), Virtualisierung. AP1-relevant, aber kaufmännisch statt hardwarenah.
- **Vertiefungen:** Gleitkommazahlen (IEEE 754), Turingmaschine, Automaten, WLAN-Kanäle, Glasfaser und Signalübertragung.

Umfang: 42 Module im Kern (Einstieg 2, A 6, B 7, C 6, D 8, E 5, F 5, P 3 – Block P zählt mit, besteht aber überwiegend aus wiederverwendeten Schaubildern).

---

## 6. Reihenfolge der Umsetzung

**Phase 0 – Gerüst. ✅** Repo, Werkzeuge, `%schaubild`-Magie, `gemeinsam.js` mit `Bitreihe`, `Ablauf`, `kasten`, `pfeil`, `Trainer`, Farbsprache, Tests für `rechnen.js`, CI, JupyterLite. Modul 00.

**Phase 1 – Pilot mit den gewünschten Themen. ✅** Die sechs ausdrücklich genannten Themen, in einer Reihenfolge, die aufeinander aufbaut:

1. 10 Stellenwertsysteme ✅
2. 12 Binär rechnen ✅
3. 23 Von-Neumann-Architektur ✅
4. 24 Die CPU bei der Arbeit ✅
5. 26 CPU, GPU und NPU ✅
6. 43 IPv4-Adressen ✅, 44 Subnetze berechnen ✅
7. 51 Compiler und Interpreter ✅

Nach dem Pilot: mit einer Lerngruppe testen, Modulaufbau und Bausteine nachschärfen, bevor die Masse kommt. Die Lernenden geben Rückmeldung über GitHub Issues mit Formularen ([MITMACHEN.md](MITMACHEN.md)), `werkzeuge/rueckmeldungen.py` fasst sie zu einem Bericht zusammen.

**Phase 2 – AP1-Kern (●●●).** Zuerst 11 (●●, vorgezogen wegen der Wünsche in #22 und #23, Fachvertrag freigegeben), dann 13, 30–34, 40, 41, 45, 46, 52, 60, 61, dann Block P.

**Phase 3 – Abrunden (●● und ●).** Übrige Module von A, B, D, E, F, Einstieg 01.

---

## 7. Konventionen

Die verbindlichen Regeln für Texte, Schaubilder und Prüfung stehen in [AGENTS.md](AGENTS.md).

---

## 8. Offene Fragen

1. **Fachrichtung:** Bleibt der Kurs fachrichtungsübergreifend (AP1 ist für alle gleich), oder kommen später Module für die AP2 hinzu?
2. **Kaufmännische Themen** (Block G): ins Kernprogramm aufnehmen, weil sie in der AP1 viele Punkte bringen, oder bewusst draußen lassen?
3. ~~Name des Mini-Rechners in Modul 24~~: entschieden am 21.12.2026, er heißt „Kleiner Klaus“.
4. **Abgleich mit dem Prüfungskatalog** (ZPA, 2. Auflage 2024, siehe [QUELLEN.md](QUELLEN.md)), gesichtet am 22.12.2026. Die Kursleitung entscheidet, was sich daraus ändert:
   - **Nur noch AP2:** RAID und SQL (Vorbemerkung des Katalogs). Betrifft Modul 32 (RAID, bisher ●●●) und Modul 54 (SELECT-Abfragen). In der AP1 steht zu Datenbanken nur „einfache ER-Modelle“.
   - **Gestrichen:** Struktogramm und Programmablaufplan. Modul 52 sieht als Gesamtbild ein Struktogramm vor. Der Katalog nennt stattdessen Pseudocode, UML-Aktivitätsdiagramm und den Schreibtischtest.
   - **Neu oder bisher nicht geplant (AP1):** UML (Anwendungsfall-, Klassen-, Aktivitätsdiagramm), KI-Software, Dateisysteme (FAT32, NTFS, APFS, ext4), Kommandozeile (`ipconfig`, `ip`, `ping`, `traceroute`, `nslookup`, `chmod` u. a.), Virtualisierung und Cloud-Modelle, Lizenzmodelle, Hashwerte, Zertifikate, hybride Verschlüsselung, BSI-Grundschutz und DSGVO, Qualitätsmanagement (PDCA), Barrierefreiheit, Strom, Spannung, Leistung und Wirkungsgrad.
   - **Kaufmännisch und organisatorisch (zu Frage 2):** Projektmanagement (Netzplan, Gantt, kritischer Weg, Scrum), Marktformen, Nutzwertanalyse, Kostenvergleich (Kauf, Leasing, Pay-per-Use), Vertragsarten und -störungen, Ticketsystem und Support-Level, Aufbauorganisation, Kommunikationsmodelle. Das ist ein großer Teil der AP1.
   - **Modul 51:** Der Katalog nennt „Compiler, Linker, Interpreter“, virtuelle Maschinen, Debugger, Bibliotheken und „formale und inhaltliche Fehler“. Der Linker fehlt bisher im Plan.
5. **Wünsche aus der Pilotauswertung** (Issue #15). Die Kursleitung entscheidet über Umfang und Reihenfolge:
   - **Lernstand:** Kontrolle des eigenen Wissensstands ohne Konto, z. B. bearbeitete Module und Trainer-Ergebnisse, im Browser gespeichert.
   - **Mehr praktische Übungen.**
   - **Themen:** Kommandozeile und Dateipfade, Dateisysteme, Prozesse und virtueller Speicher (Modul 50), Datenformate und Gleitkommazahlen, Dienste im Alltag, systematische Fehlersuche und Dokumentation, Virtualisierung und Cloud.
   - **Bedienung:** Klickziele auf der Leinwand auch per Tastatur, Trainer auf dem Handy ohne seitliches Wischen, Druckansicht für „Auf einen Blick“.
   - **Rahmen:** Lizenz für Texte und Code festlegen, GitHub Discussions für Verständnisfragen einschalten oder nicht.
