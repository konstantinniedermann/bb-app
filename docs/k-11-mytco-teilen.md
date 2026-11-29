[← Übersicht](index.md)

# Mit MyTCO teilen? Pro und Kontra

Antwort auf die Rückmeldung zu [K-11](abklaerungen.md#beantwortet):
Der Vorstand wünscht eine Liste mit Pro und Kontra, bevor er entscheidet. Er fragt, was
langfristig folgt und was geschieht, wenn MyTCO eingestellt wird, Badibeach die App aber weiter
betreiben will. Die technische Herleitung steht in [ADR-003](adr/adr-003-verhaeltnis-zur-tco-app.md).

**Legende:** **B** = belegt · **S** = Schätzung des Projektleiters. Stand 29.11.2026.

## Worum es geht

MyTCO ist die Mitglieder-App des Tennis-Club Olten. Sie wird vom selben Projektleiter gebaut wie
die Badibeach-App und ist noch nicht live (B). Vieles, was Badibeach braucht, gibt es dort
schon: Login mit Code per E-Mail, Rollen, Mitteilungen per Push, Anmeldung zu Anlässen (B).
Neu für Badibeach sind die Feldreservation, die Spielersuche und das Einlesen der Mitglieder aus
ClubDesk.

Die Daten der Vereine bleiben in jedem Fall getrennt. Kein Verein sieht Mitglieder des anderen.
Zur Wahl stehen drei Wege. Sie entsprechen den Antworten in der Tabelle.

| Weg | Was geteilt wird | Antwort in der Tabelle |
|-----|------------------|------------------------|
| 1 · Ganz getrennt | Nichts. Badibeach bekommt eine eigene Kopie des Programms und entwickelt sie getrennt weiter | «Nein, ganz getrennt» |
| 2 · Nur den Code teilen | Gemeinsame Teile wie Login und Mitteilungen werden für beide Apps gepflegt; jeder Verein hat seine App, seinen Server und seine Daten | «Ja, aber nur den Code, eigener Server» |
| 3 · Code und Server teilen | Ein Programm auf einem Server für beide Vereine, die Daten im Programm getrennt | «Ja» |

## Pro und Kontra

| Weg | Pro | Kontra |
|-----|-----|--------|
| 1 · Ganz getrennt | Badibeach ist von MyTCO und vom TCO völlig unabhängig. Kein Entscheid des TCO wirkt auf Badibeach | Verbesserungen und Sicherheitskorrekturen müssen in beiden Apps einzeln gemacht werden. Die Apps laufen mit der Zeit auseinander, und die Pflege kostet den Projektleiter mehr Zeit |
| 2 · Nur den Code teilen | Eigener Server und eigene Daten, also kein Risiko, dass Daten der Vereine sich vermischen. Gemeinsame Teile werden nur einmal verbessert, das hält die Pflege klein. Badibeach kann jederzeit zu Weg 1 wechseln | Eine Änderung an gemeinsamen Teilen muss beiden Apps passen. Der Server wird nicht geteilt, also auch seine Kosten nicht |
| 3 · Code und Server teilen | Ein Betrieb, eine Sicherung, Kosten geteilt | Beide Vereine hängen am selben Server: ein Ausfall oder ein Fehler trifft beide. Die Trennung der Daten muss im Programm sicher sein, ein Fehler dort wäre ein Datenschutzvorfall. Beide Vorstände müssen zustimmen, und jede grosse Änderung braucht Abstimmung. Eine Übergabe an eine Nachfolge ist schwieriger |

## Was langfristig folgt

- **Kosten:** Ein eigener Server wie bei MyTCO kostet geschätzt CHF 95 bis 175 pro Jahr (S, aus
  der Kostenschätzung von MyTCO). Mit Weg 3 wäre es etwa die Hälfte (S), die Ersparnis liegt also
  bei rund CHF 50 bis 90 pro Jahr. Die Kosten für ClubDesk kommen in jedem Weg dazu und sind
  Sache des Vereins.
- **Abhängigkeit:** Bei Weg 1 und 2 entscheidet Badibeach über seine App selbst. Bei Weg 3
  entscheiden beide Vereine gemeinsam über Server, Zeitpunkt von Änderungen und Kosten.
- **Datenschutz:** Bei Weg 1 und 2 liegen die Daten von Badibeach auf einem eigenen Server. Bei
  Weg 3 bearbeitet ein Server Daten von zwei Vereinen; dafür braucht es zusätzliche Regeln und
  Verträge.
- **Weiterentwicklung:** Bei Weg 2 und 3 profitiert Badibeach von dem, was für MyTCO gebaut
  wird, zum Beispiel Verbesserungen beim Login. Bei Weg 1 nur, wenn es von Hand übernommen wird.

## Was geschieht, wenn MyTCO eingestellt wird?

| Weg | Folge für Badibeach |
|-----|---------------------|
| 1 · Ganz getrennt | Keine. Badibeach hat seine eigene App |
| 2 · Nur den Code teilen | Kaum eine. Badibeach hat seine App, seinen Server und eine vollständige Kopie der gemeinsamen Teile. Die gemeinsamen Teile werden danach nur noch für Badibeach gepflegt; das ist dann Weg 1 |
| 3 · Code und Server teilen | Badibeach muss auf einen eigenen Server umziehen: Daten übernehmen, Server einrichten, danach die vollen Serverkosten tragen. Das ist machbar, braucht aber eine Vorbereitung und einige Arbeitstage (S) |

## Das grössere Risiko ist die Person, nicht MyTCO

Beide Apps baut und betreibt derselbe Projektleiter ehrenamtlich. Hört er auf, betrifft das
Badibeach bei allen drei Wegen gleich. Dagegen helfen eine gute Dokumentation und eine geordnete
Übergabe an eine Nachfolge (N-BETRIEB-01). Beides ist bei Weg 1 und 2 einfacher als bei Weg 3.

Der Code beider Apps liegt öffentlich auf GitHub (B). Seit dem 29.11.2026 stehen beide unter der
Open-Source-Lizenz MIT ([ADR-007](adr/adr-007-lizenz-mit.md); bei MyTCO zuerst im
Entwicklungsstand, mit dem nächsten Release auch im veröffentlichten): Der Verein und jede Nachfolge
dürfen den Code ohne den Projektleiter nutzen, ändern und weiter betreiben.

## Vorschlag des Projektleiters

**Weg 2: nur den Code teilen, eigener Server.** Badibeach bleibt unabhängig, die Daten liegen
getrennt, und die Pflege der gemeinsamen Teile fällt nur einmal an. Die Ersparnis von Weg 3 ist
klein gegenüber der Abhängigkeit, die er schafft. Der Vorstand kann die Antwort «Ja, aber nur den
Code, eigener Server» wählen. Ob die gemeinsamen Teile als Kopie oder als gemeinsamer Baustein
gepflegt werden (Optionen A und B in [ADR-003](adr/adr-003-verhaeltnis-zur-tco-app.md)), ist dann
eine technische Frage, die der Projektleiter entscheidet.

## Nachtrag: Entscheid vom 29.11.2026

Der Vorstand hat **Weg 2** bestätigt: nur den Code teilen, eigener Server. Umgesetzt wird er in
zwei Schritten ([ADR-003](adr/adr-003-verhaeltnis-zur-tco-app.md)):

1. **Jetzt:** Badibeach übernimmt die gemeinsamen Teile als Kopie und hält fest, woher jeder Teil
   stammt. Wird in MyTCO etwas verbessert, etwa eine Sicherheitskorrektur, wird es gezielt auch
   bei Badibeach eingespielt. So muss MyTCO für Badibeach nicht umgebaut werden, während es
   gerade erprobt wird.
2. **Später,** wenn beide Apps laufen: Die Teile, die gleich geblieben sind, werden an einem Ort
   gepflegt, den beide Apps nutzen.

Bis zum zweiten Schritt wird eine Verbesserung in beiden Apps eingespielt; dass die gemeinsamen
Teile nur einmal gepflegt werden, gilt erst ab dem zweiten Schritt. Für Badibeach heisst das in
beiden Schritten: eigener Server, eigene Daten, eine vollständige Kopie des Codes. Wird MyTCO eingestellt, gilt, was oben unter Weg 2 steht.
