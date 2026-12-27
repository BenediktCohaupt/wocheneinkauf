# Sicherheit

## Dienste
| Dienst | Wofür | Grenze in der App |
|---|---|---|
| api.github.com | Abgleich (`state.json`) und KI-Aufträge im privaten Repository `wocheneinkauf-daten` | 5 Anfragen je Sekunde, bei 429/503 höchstens 3 Wiederholungen, 45 s Zeitlimit |
| GitHub Models | Gerichtsvorschläge und Liste, nur aus der Action im Daten-Repository | höchstens 6 Anfragen je Auftrag, 2 gleichzeitig, Prompt höchstens 16 000 Zeichen, Antwort höchstens 4 000 Token, nur erlaubte Modelle |

Die App selbst spricht nur mit `api.github.com` (CSP `connect-src`). Kein CDN, keine fremden Skripte, keine Schriften.

## Zugangsschlüssel
- Fine-grained, nur `wocheneinkauf-daten`, nur Contents: Read and write, mit Ablaufdatum. Gibt Benedikt selbst ein.
- Er liegt im Speicher des Browsers. Alle Apps unter `benediktcohaupt.github.io` teilen sich diesen Speicher, eine Lücke in einer App betrifft also alle. Deshalb darf der Schlüssel nur das Daten-Repository erreichen, nie die App selbst.
- Der Schlüssel kann keine Workflows ändern (dafür fehlt die Berechtigung „Workflows“).

## Prüfungen
- Alles von außen (Speicher, Sync, Sicherung, KI-Antwort) läuft durch `cleanS()`/`cleanDish()`/`cleanRes()`: bekannte Felder, Längen und Zahlen begrenzt.
- Fremde Texte nur über `esc()` in die Seite.
- Die Action prüft jeden Auftrag (`pruef()`), setzt keine Auftragstexte in die Shell, nutzt keine fremden Actions und nur `GITHUB_TOKEN` mit `contents: write` und `models: read`.

## Prüfliste vor jeder Änderung
- `git grep -nE "(ghp_|github_pat_|sk-|AKIA|api[_-]?key\s*[:=])"` ohne Treffer
- `sw.js`-Version erhöht
