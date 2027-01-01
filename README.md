# Wocheneinkauf

Web-App für den Wocheneinkauf zu zweit: https://benediktcohaupt.github.io/wocheneinkauf/

- **Vorrat zuerst:** Eingetragene Mengen (z. B. 2 Paprika) fließen in die Vorschläge ein. Was ein Gericht verbraucht, kommt fürs nächste auf die Liste.
- **Woche:** alle sieben Abende auf einen Blick. Tag antippen: Kochen, Reste oder Auswärts, fünf Vorschläge der KI, neue Vorschläge, eigene Idee oder ein Favorit. Jedes Gericht zeigt, bis wann es gekocht werden sollte; liegt der Tag später, steht dort „einfrieren“ oder „als TK kaufen“.
- **Vorrat:** Reste eintragen (werden beim passenden Gericht verbraucht), Grundvorrat und Haushalt antippen, was fehlt.
- **Einkaufswagen (Mitte):** erstellt Liste, Kosten, Haltbarkeit und Rezepte und übernimmt die Liste mit dem Kurzbefehl „Einkauf übernehmen“ in die Erinnerungsliste „Gemeinsam Einkaufen“.
- **Rezepte:** Kurzrezepte, Kosten, Favoriten, PDF.
- **Optionen:** Wochenstart, Wünsche, Vorlieben, Kurzbefehl, Verbindung, Sicherung.

## Installieren
iPhone: Seite in Safari öffnen, Share → „Add to Home Screen“.

## Verbindung und KI
Die Vorschläge kommen von ChatGPT über die OpenAI-API (`gpt-6-luna`, Abrechnung über eigenes Guthaben). Die App legt einen Auftrag im privaten Repository `wocheneinkauf-daten` ab, eine GitHub Action beantwortet ihn. Der OpenAI-Schlüssel liegt dort als Secret `OPENAI_API_KEY`, nie in der App. Essensregeln, Frühstück, Auswahllisten und Geräte stehen in `haushalt.json` im privaten Repository, nicht hier; ohne diese Datei startet kein Auftrag. Dein Stand wird dort im Zweig `sync` in `state.json` gespeichert.

Zugangsschlüssel (legst du selbst an, die App zeigt ihn nie an):
1. https://github.com/settings/personal-access-tokens/new
2. Token name: `wocheneinkauf`, Expiration: zum Beispiel ein Jahr
3. Repository access: **Only select repositories** → `wocheneinkauf-daten`
4. Permissions → Repository permissions → **Contents: Read and write**. Sonst nichts.
5. In der App: Optionen → Verbindung zu GitHub → Schlüssel einfügen → Verbinden.

## Kurzbefehl „Einkauf übernehmen“ (iPhone, Shortcuts)
Get Clipboard → Split Text by New Lines → Repeat with Each → Split Text (Repeat Item) by Custom `|` → Get Item from List (First Item / Last Item) → Add New Reminder (Titel = First Item, List = Gemeinsam Einkaufen, Notes = Last Item).

## Technik
Eine Seite ohne Build: `index.html`, `app.js`, `sync.js`, `sw.js`, `lib/jspdf.umd.min.js` (jsPDF 4.2.1, lokal ausgeliefert). Siehe `SECURITY.md`.

## Bedienung
- Blätter schließen: ×, Escape, neben das Blatt tippen, am Kopf nach unten ziehen oder vom linken Rand nach rechts wischen.
- Neue Versionen übernimmt die App direkt nach dem Öffnen; mitten in der Bedienung bietet sie „Laden“ an.
- Beginnt ein Gerät eine neue Woche, übernehmen die anderen sie ganz; Vorlieben und Favoriten werden immer zusammengeführt.
- Am Windows-PC lässt sich die Liste nur kopieren. Als übernommen gilt sie erst am iPhone oder Mac.
- KI-Antworten liegen einen Tag bereit. Du kannst die App während eines Auftrags schließen und später weitermachen.
