# Arbeitsprotokoll

## Projektauftrag
Wocheneinkauf für zwei Personen planen: Vorrat eintragen, Gerichte je Abend wählen, fertige Einkaufsliste in Apple Erinnerungen.

## Messlatte (Annahme, aus den bisherigen Wünschen abgeleitet)
1. Vorrat zuerst; verbrauchte Mengen kommen fürs nächste Gericht auf die Liste.
2. Die Liste ist vollständig und enthält nichts, was da ist.
3. Eine Hand genügt, wenig Scrollen, nichts überlappt.
4. Fertige KI-Antworten gehen nie verloren.
5. Auf keinen Fall: Schlüssel im Code, unbemerkte Kosten, Verlust von Vorlieben oder Favoriten.

## 27.12.2026
App gebaut, KI von GitHub Models (eingestellt) auf OpenAI über eine Action umgestellt, Vorrat mit Mengen.

## 29.12.2026: appbuilder, design-check, technik-check
- KI-Antworten liegen einen Tag bereit statt 6 Minuten; abgelaufener Schlüssel wird sofort gemeldet.
- Blätter folgen dem Finger, nehmen Schwung mit, federn oben; Rückmeldung schon beim Antippen; Rücksicht auf weniger Bewegung und weniger Transparenz.
- Toast verdeckt keine Knöpfe mehr; Kontraste angehoben; „fehlt“ zeigt ein Plus statt eines Hakens.
- Kopf zeigt Kosten statt der doppelten Zählung der Abendessen; Wochenliste kürzer.
- Neue Versionen werden automatisch übernommen. Tageslimit in der Action. Ungenutzte Stile entfernt.

- Unabhängige Zweitmeinung: 12 Funde, alle nachgestellt und behoben. Unter anderem: Reste-Tage verdoppeln die Vorratsmenge, Favoriten und Vorlieben werden beim Abgleich einzeln zusammengeführt, eine Wahl geht durch neue Vorschläge nicht verloren, Zutaten werden als ganze Wörter verglichen, Haltbarkeit folgt dem Einkaufstag.
- Festes Frühstück und Abneigungen stellt die App selbst sicher, statt sich auf die KI zu verlassen.

- Angaben zum Haushalt aus dem öffentlichen Code in das private Daten-Repository verschoben.

## 01.01.2027: Prüfung beider Repositorys
- Abgleich hing bei schlechtem Netz fest; alte und neue Woche vermischten sich zwischen zwei Geräten; ein offenes Tagesblatt zeigte nach dem Abgleich alte Gerichte. Behoben.
- Nach Ablauf der Frist stand kein Hinweis mehr am Gericht. Jetzt: einfrieren, TK-Ware oder „frisch nur bis“.
- Mengen wie „2 x 400 g“, „1 1/2“, „1.000 g“ werden richtig gelesen. Abneigungen erkennen auch Champignons, Möhren, Spaghetti usw.
- PDF wird gespeichert, wenn Teilen abgelehnt wird. Trennen beendet den laufenden Auftrag. Vergangene leere Wochen werden gemeldet.
- KI-Ablauf: antwortet immer vor dem Abbruch, verliert keine Antwort mehr, bezahlt keine alten Aufträge.

## 01.01.2027: Essensregeln je Person
- Abfrage am Anfang in fünf Schritten, zweites Gerät übernimmt sie über den Abgleich. Frühstück, Mittag und Belag je Person, Abendessen gemeinsam.
- Mittag wird auf die Tage verteilt; Mittagsreste erhöhen die Portionen am Vorabend. Die Liste nennt, für wen etwas ist.
- Verstöße gegen Essensregeln filtert die App selbst, ohne Ausnahme. Die Anmerkung zur Woche entfällt (ersetzt durch „Genauer zum Frühstück“ und „Sonst noch kaufen“).

## Eigene Entscheidungen
- Tageslimit 60 Aufträge. Rechtsstufe A (privat).
- Tagesansicht bleibt ein Blatt von unten statt einer wachsenden Karte: Sie ist eine Auswahl, keine Bildansicht.

## Offen
- Kurzbefehl, Safari und Installation auf einem echten iPhone prüfen.
