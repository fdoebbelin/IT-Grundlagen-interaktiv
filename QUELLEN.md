# Quellen außerhalb des Repos

Diese Dokumente helfen beim Schreiben und Prüfen der Module. Sie gehören **nicht ins Repo**: Es ist öffentlich, und die Lehrbücher sind urheberrechtlich geschützt. Wer den Kurs nur nutzt, braucht sie nicht.

## Was bereitliegen soll

`werkzeuge/quellen.py` liest diese Tabelle. Die Spalten müssen so bleiben. „Datei“ ist ein Suchmuster, `*` steht für beliebige Zeichen.

| Kürzel | Dokument | Ausgabe | Datei | Wofür |
|---|---|---|---|---|
| it-handbuch | Sascha Kersken, IT-Handbuch für Fachinformatiker\*innen | 10. Auflage, ISBN 978-3-8362-8132-4 (E-Book) | `IT-Handbuch*.pdf` | Lehrbuchverweise unter „Weiterlesen“ |
| bibb-fachinformatiker | BIBB, Ausbildung gestalten: Fachinformatiker/Fachinformatikerin | 2020, ISBN 978-3-96208-186-7 (PDF) | `bibb-ausbildung-gestalten-fachinformatiker*.pdf` | Ausbildungsverordnung (§ 8, § 9: AP1) und Rahmenlehrplan (Lernfelder) in einem Dokument |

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
- **Dateinamen** können eine persönliche Kennung enthalten. Hier deshalb nur Suchmuster eintragen, keine vollständigen Namen.

Ein neues Dokument bekommt eine Zeile in der Tabelle und eine Kopie im Ordner.
