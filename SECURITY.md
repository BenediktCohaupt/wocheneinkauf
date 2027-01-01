# Sicherheit

## Dienste
| Dienst | Wofür | Grenze in der App |
|---|---|---|
| api.github.com | Abgleich (`state.json`) und KI-Aufträge im privaten Repository `wocheneinkauf-daten` | 5 Anfragen je Sekunde, bei 429/503 höchstens 3 Wiederholungen, 45 s Zeitlimit (auch für den Inhalt) |
| api.openai.com | Gerichtsvorschläge und Liste, nur aus der Action im Daten-Repository | höchstens 6 Anfragen je Auftrag, 4 gleichzeitig, Prompt höchstens 16 000 Zeichen, Antwort höchstens 12 000 Token, ein festes Modell, höchstens 60 Aufträge in 24 Stunden, Schluss nach 400 s, Aufträge älter als 1 Tag werden ungefragt gelöscht |

Die App selbst spricht nur mit `api.github.com` (CSP `connect-src`). Kein CDN, keine fremden Skripte, keine Schriften.

## Zugangsschlüssel
- Fine-grained, nur `wocheneinkauf-daten`, nur Contents: Read and write, mit Ablaufdatum. Gibt Benedikt selbst ein.
- Alte Schlüssel (`ghp_`) lehnt die App ab, weil sie für alle Repositorys gelten.
- Er liegt im Speicher des Browsers. Alle Apps unter `benediktcohaupt.github.io` teilen sich diesen Speicher, eine Lücke in einer App betrifft also alle. Deshalb darf der Schlüssel nur das Daten-Repository erreichen, nie die App selbst.
- Der Schlüssel kann keine Workflows ändern (dafür fehlt die Berechtigung „Workflows“).

## OpenAI-Schlüssel
- Liegt nur als Secret im privaten Daten-Repository. App und Zugangsschlüssel können ihn nicht lesen.
- Wer den GitHub-Zugangsschlüssel stiehlt, könnte aber Aufträge starten und Guthaben verbrauchen. Deshalb Prepaid ohne automatisches Aufladen und das Tageslimit in der Action.

## Persönliches
- Dieses Repository ist öffentlich. Angaben zum Haushalt (Essensregeln, Gewohnheiten, Geräte) gehören nur in `state.json` und `haushalt.json` im privaten Daten-Repository. Unverträglichkeiten sind Gesundheitsangaben: An die KI gehen sie ohne Namen („Person A/B“).
- Gerichte, die gegen die Essensregeln verstoßen, sortiert die App anhand von Wörtern aus. Das ersetzt bei Allergien nicht den Blick auf die Zutatenliste.

## Prüfungen
- Alles von außen (Speicher, Sync, Sicherung, KI-Antwort) läuft durch `cleanS()`/`cleanDish()`/`cleanRes()`/`cleanH()`: bekannte Felder, Längen und Zahlen begrenzt.
- Fremde Texte nur über `esc()` in die Seite.
- Die Action prüft jeden Auftrag (`pruef()`), setzt keine Auftragstexte in die Shell, nutzt keine fremden Actions und nur `GITHUB_TOKEN` mit `contents: write`.

## Prüfliste vor jeder Änderung
- `git grep -nE "(ghp_|github_pat_|sk-|AKIA|api[_-]?key\s*[:=])"` ohne Treffer
- `sw.js`-Version erhöht

## Rechts-Check (Stand 29.12.2026)
- Einstufung: **A Privat** (nur eigener Haushalt), deshalb `noindex` und kein Impressum. Ändert sich der Nutzerkreis, neu einstufen.
- Beim Öffnen gehen keine Anfragen an fremde Server. Keine Cookies, kein Tracking. `localStorage` speichert nur eigene Einträge und den Zugang.
- KI-Texte sind in der App als solche gekennzeichnet (Optionen → Datensicherung und Technik).
- Technischer Check, keine Rechtsberatung.
