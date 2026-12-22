# Quellen außerhalb des Repos

Diese Dokumente helfen beim Schreiben und Prüfen der Module. Sie gehören **nicht ins Repo**: Es ist öffentlich, und die Lehrbücher sind urheberrechtlich geschützt. Wer den Kurs nur nutzt, braucht sie nicht.

## Was bereitliegen soll

`werkzeuge/quellen.py` liest diese Tabelle. Die Spalten müssen so bleiben. „Datei“ ist ein Suchmuster, `*` steht für beliebige Zeichen.

| Kürzel | Dokument | Ausgabe | Datei | Wofür |
|---|---|---|---|---|
| it-handbuch | Sascha Kersken, IT-Handbuch für Fachinformatiker\*innen | 10. Auflage, ISBN 978-3-8362-8132-4 (E-Book) | `IT-Handbuch*.pdf` | Lehrbuchverweise unter „Weiterlesen“ |
| bibb-fachinformatiker | BIBB, Ausbildung gestalten: Fachinformatiker/Fachinformatikerin | 2020, ISBN 978-3-96208-186-7 (PDF) | `bibb-ausbildung-gestalten-fachinformatiker*.pdf` | Ausbildungsverordnung (§ 8, § 9: AP1) und Rahmenlehrplan (Lernfelder) in einem Dokument |
| pruefungskatalog | ZPA Nord-West, Prüfungskatalog für die IHK-Abschlussprüfungen Fachinformatiker/Fachinformatikerin, Fachrichtung Anwendungsentwicklung | 2. Auflage 2024 (PDF, Scan mit Texterkennung) | `Prüfungskatalog*.pdf` | Maßstab für die Themenauswahl: was in der AP1 drankommen darf (Fragenkomplexe 01–07), was nur in die AP2 gehört, Schreibweisen der ZPA (Anhang „Präfixe“) |
| pruefungsvorbereitung-ap1 | Prüfungsvorbereitung Teil 1 der gestreckten Abschlussprüfung, IT-Berufe (Herausgeber und genauer Titel nicht geprüft, dem Scan fehlt die Titelseite) | Scan von 2022, vermutlich nach der 1. Auflage des Prüfungskatalogs (PDF ohne Text) | `Prüfungsvorbereitung*.pdf` | Abgleich, welche Themen und Aufgabenarten in Prüfungen vorkommen. Nur ansehen, nichts übernehmen |
| it-handbuch-dpa | Sascha Kersken, Daten- und Prozessanalyse für Fachinformatiker\*innen | 1. Auflage 2021, ISBN 978-3-8362-8113-3 (E-Book) | `Daten-_und_Prozessanalyse*.pdf` | Lehrbuchverweise zu Logik, Algorithmen (Suchen, Sortieren), Datenquellen und Datenbanken, KI und neuronalen Netzen (Module 20, 26, 53, 54) |
| computergeschichte | Jürgen Wolf, Computergeschichte(n) | 1. Auflage 2021, korrigierter Nachdruck 2022, ISBN 978-3-8362-7778-5 (E-Book) | `Computergeschichte*.pdf` | Daten und Hintergründe für Modul 01 „Vom Abakus zum Chip“ und für Alltagsbezüge in den Einleitungen |

Die Ausbildungsverordnung steht auch frei im Netz: <https://www.gesetze-im-internet.de/fiausbv/>

## Einrichten

1. Dokumente nach `~/Nextcloud/IT-Grundlagen-Quellen/` legen. Nextcloud verteilt sie auf die anderen Rechner. Liegt der Ordner woanders, gibt die Umgebungsvariable `KURS_QUELLEN` ihn an.
2. Prüfen, was vorhanden ist und was fehlt:

   ```sh
   python3 werkzeuge/quellen.py
   ```

Eine PDF-Datei durchsucht man am einfachsten als Text, `pdftotext` gehört zu den Poppler-Werkzeugen:

```sh
pdftotext -layout DATEI.pdf - | grep -n "Suchwort"
```

## Regeln

- **Nichts übernehmen:** keine Texte, Bilder oder Aufgaben aus den Quellen. Der Kurs verweist nur auf Abschnitte.
- **Abschnittsnummern** zitieren, keine Seitenzahlen, denn die Zählung im PDF weicht ab. Die Auflage gehört dazu.
- **Fehlt ein Dokument,** geht die Arbeit trotzdem weiter. Ein Verweis, der sich nicht nachschlagen lässt, wird nicht geraten, sondern im Bericht und in HANDOFF.md als „nicht geprüft“ gemeldet.
- **Cloud-Sitzungen** haben keinen Zugriff auf die Nextcloud. Die Dokumente dort nicht hochladen, die Verweise später auf einem eigenen Rechner prüfen.
- **Prüfungskatalog vor Lehrbuch:** Ob ein Thema in die AP1 gehört, entscheidet der Prüfungskatalog (2. Auflage 2024). Die Prüfungsvorbereitung von 2022 ist älter und enthält Themen, die der Katalog inzwischen der AP2 zuordnet oder gestrichen hat (SQL, RAID, Struktogramm, Programmablaufplan).
- **Prüfungsaufgaben** aus der Prüfungsvorbereitung und dem Belegsatz des Katalogs dienen nur dazu, Aufgabenarten und Schwierigkeit einzuschätzen. Sie werden weder übernommen noch nachgebaut.
- **Gescannte Dokumente** ohne Textebene lassen sich nicht mit `pdftotext` durchsuchen. Einzelne Seiten zeigt `pdftoppm -r 80 -png -f N -l N DATEI.pdf seite`.
- **Dateinamen** können eine persönliche Kennung enthalten. Hier deshalb nur Suchmuster eintragen, keine vollständigen Namen.

Ein neues Dokument bekommt eine Zeile in der Tabelle und eine Kopie im Ordner.
