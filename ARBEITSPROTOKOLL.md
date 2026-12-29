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

## Eigene Entscheidungen
- Tageslimit 60 Aufträge. Rechtsstufe A (privat).
- Tagesansicht bleibt ein Blatt von unten statt einer wachsenden Karte: Sie ist eine Auswahl, keine Bildansicht.

## Offen
- Kurzbefehl, Safari und Installation auf einem echten iPhone prüfen.
