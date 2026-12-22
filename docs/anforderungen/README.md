[← Übersicht](../index.md)

# Anforderungen

## Quellen

| Datum | Quelle | Datei |
|-------|--------|-------|
| 16.11.2026 | Anforderungsdokument «Badibeach-App» vom Co-Präsidium | Abschrift: [`2026-11-16-anforderungsdokument.md`](2026-11-16-anforderungsdokument.md); Original nur lokal in `intern/` (Metadaten mit Personennamen) |
| 16.11.2026 | Website badibeach.ch: Feldreservation, Helfer:inneneinsatzplan, Vereinsregeln, Mitgliedschaft, Saisonplan | Auszug unten |
| 16.11. und 28.11.2026 | Antworten des Vereins auf Runde 1 der Fragen (Google-Tabelle) | [Abklärungen, Beantwortet](../abklaerungen.md#beantwortet) |
| 29.11.2026 | Website badibeach.ch, Seite «Über uns» und Reservationsformular der Saison 2026: Felder und Zeitfenster | Auszug unten |
| 29.11.2026 | Website clubdesk.ch: Funktionen, Preise, Datenschutz | [ADR-003, ClubDesk](../adr/adr-003-verhaeltnis-zur-tco-app.md#clubdesk) |

Jede Anforderung steht mit fester ID in [`anforderungen.md`](anforderungen.md); darauf
verweisen ADRs, Fragen und später Issues und Tests.

## Heutiger Ablauf

Belegt von badibeach.ch (Stand 16.11.2026), soweit nicht anders markiert (**V** = Vermutung; `K-NN` = Antwort des
Vereins).

- **Verein:** Badi.Beach Volleyball Verein Olten, seit 1997, laut Website über 150 Mitglieder.
  Gespielt wird auf den Beachfeldern im Stadtbad Olten.
- **Saison:** Saisoneröffnung im Frühling (2026: 09.05.) bis zur Generalversammlung im Herbst
  (2026: 06.11.), im Winter Pause.
- **Feldreservation:** Antrag über ein Google-Formular mit drei unterschiedlichen
  Wunschzeiten. Zugeteilt wird nach «first in, first served», für alle Mitglieder inklusive
  Vorstand. Reserviert werden kann Montag bis Freitag zwischen 17:00 und 21:30. Das blaue Feld
  ist für Badigäste offen und erst ab 20:30 reservierbar. Der Plan erscheint als PDF, wenn das
  Reservationsfenster geschlossen ist. Die Reservation gilt die ganze Saison an einem festen
  Wochentag (K-03.1). Die Antworten des Formulars werden als Excel exportiert und die Felder von
  Hand eingeteilt (K-02.2). Es gibt drei Felder (Seite «Über uns»), eines davon ist das blaue
  Feld (Feld 1). Das Formular der Saison 2026 bietet feste Zeitfenster an: 17:00–18:00,
  18:00–19:00, 19:00–20:00 und 20:00–21:30, für das blaue Feld 20:30–21:30 (K-03.2).
- **Helfereinsätze:** Für jedes reservierte Feld leistet jeder gemeldete Spieler einen
  Helfereinsatz, pro Feld mindestens vier. Der Einsatzplan erscheint ebenfalls als PDF.
- **Regeln vor Ort:** Jede Spielgemeinschaft bestimmt einen *Chief Field Officer* (CFO). Auf
  nicht reservierten Feldern gilt die 20-Minuten-Regel. Um 21:30 ist Nachtruhe.
- **Mitgliedschaft:** Antrag über ein Formular auf der Website (Name, Geburtsdatum, Geschlecht,
  E-Mail, Telefon freiwillig, Adresse, Art der Mitgliedschaft). Arten: Aktiv, Aktiv für
  Jugendliche bis 20, Studierende und Lernende, Passiv. Die Mitgliederliste ist eine Google-Tabelle
  in der gemeinsamen Drive-Ablage, gepflegt vom Co-Präsidium. In den nächsten Wochen führt der
  Verein die Vereinssoftware ClubDesk ein (K-05.1).
- **Technik:** Die Website läuft mit WordPress bei Hostpoint, E-Mail über Google Workspace
  (öffentliche DNS-Einträge). Kontaktadresse des Vereins: badi.beach@badibeach.ch.

## Änderungsprotokoll

| Datum | Änderung | Quelle |
|-------|----------|--------|
| 16.11.2026 | Anforderungen mit IDs aus dem Anforderungsdokument erfasst; dazu aus der Website die Helfereinsätze (A-FELD-09) und die Belegung der Felder durch Anlässe (A-FELD-10), vom Projektleiter Kosten (N-KOSTEN-01), Betrieb (N-BETRIEB-01) und der persönliche Zugang (A-MITGLIED-01). Die offenen Fragen des Dokuments sind Fragen in den [Abklärungen](../abklaerungen.md) oder dort zurückgestellt | Projektleiter |
| 25.11.2026 | Neu A-ZUTRITT-01 (Türe und Materialcontainer mit dem Handy öffnen), dazu Frage K-21 zum Schliesssystem. Die Funktion ist im [Teaser-Video](../praesentation/README.md) gezeigt, aber nicht zugesagt | Projektleiter |
| 29.11.2026 | Antworten aus Runde 1 eingearbeitet: neu A-FELD-11 (Reservation an festem Wochentag, K-03.1) und A-MITGLIED-04 (Mitglieder nur in ClubDesk gepflegt, K-05.1, K-14.2). Erfasst sind nun A-TURNIER-01, A-FELD-11, A-SUCHE-03, A-PROFIL-06, A-ROLLE-02 und -03, A-MITGLIED-02 bis -04 und N-APP-01. Präzisiert sind A-OPENCOURT-01, A-FELD-07, A-FELD-10, A-ROLLE-01 (Passivmitglieder lesen nur; offen wegen K-12.1), A-MITGLIED-01, A-MITGLIED-02 (Übernahme aus ClubDesk) und N-KOSTEN-01. A-AUSTAUSCH-01 bis -03 bleiben offen: K-12.2 (nur der Vorstand schreibt) widerspricht dem Anforderungsdokument | Verein (Runde 1), Projektleiter |
| 29.11.2026 | Nachträge des Projektleiters zu Runde 1: K-03.2 aus der Website (drei Felder, feste Zeitfenster), damit A-FELD-01, -04, -08 erfasst und A-FELD-11 um das feste Zeitfenster ergänzt. K-12 entschieden: Nur der Vorstand schreibt, Mitglieder lösen über Formulare Einträge aus; A-AUSTAUSCH-01 bis -03 verworfen, neu A-AUSTAUSCH-05, A-ROLLE-01 erfasst. K-01: keine vorgegebene Reihenfolge, kein Termin | Projektleiter |
| 29.11.2026 | [Roadmap](../roadmap.md) festgelegt: Spalte *Etappe* in den Anforderungen, Status *geplant* für die Etappe *Fundament*. K-07 beantwortet: A-MITGLIED-01 erfasst, N-DATENSCHUTZ-01 hängt nur noch an K-19. Neu A-MITGLIED-05 (Mitglieder melden Änderungen in der App, die Administration führt sie in ClubDesk nach) | Projektleiter |
| 29.11.2026 | Kostenfreigabe für das erste Jahr bis CHF 2000 (N-KOSTEN-01); K-09.1 bleibt offen, sperrt aber die Etappe *Test beim Vorstand* nicht mehr | Ressort Finanzen (Projektleiter) |
| 29.11.2026 | K-05.3 neu gestellt als K-05.4: Ob Passivmitglieder überhaupt Zugang bekommen und was sie nicht sehen (etwa Einladungen zur GV), klärt der Vorstand; bis dahin gilt A-ROLLE-01 als Annahme. Neu K-22 (Text der Einladungs-Mail, #8) | Projektleiter |
| 29.11.2026 | K-21 (Schliesssystem für A-ZUTRITT-01) von Priorität 2 in Priorität 1: Die Antwort entscheidet, ob die Web-App genügt oder eine Store-App nötig ist. Die Etappe bleibt *später* | Projektleiter |
| 30.11.2026 | Der Verein beschafft ein neues Schliesssystem. Neu A-ZUTRITT-02 (Freischalten und Sperren über eine Schnittstelle), A-ZUTRITT-03 (Mitglieder öffnen nur vor Ort mit dem Handy) und A-ZUTRITT-04 (Fernöffnung nur für den Vorstand), dazu K-21.4 (Zutritt an Mitgliedschaft und Beitrag). Neue Fragen K-19.4 und K-19.5 (Löschfrist nach Austritt, Aufbewahrung der Mitteilungen), K-23 (Export aus ClubDesk), K-24 (Spielgruppe und Trainings; A-SUCHE-06 und -07 jetzt offen), K-25 (Vereinsanlässe in der App oder in ClubDesk) | Projektleiter |
| 30.11.2026 | Kostenfreigabe präzisiert: CHF 2000 gelten für die Entwicklung von myBadibeach; laufende Kosten (N-KOSTEN-01, K-09.1) und das Schliesssystem sind separat. Alle Türen bekommen Strom und Internet; K-21.3 entfällt | Projektleiter |
| 01.12.2026 | Runde zu den Kernfunktionen: A-FELD-09 ergänzt um mindestens vier Helfereinsätze pro Feld (Website). Neu K-26 (Regeln der Zuteilung) zu A-FELD-02, K-15.3 (Spielplan und Resultate) zu A-TURNIER-04, das damit offen ist, und K-15.4 (Teilnahmekosten). K-04.2 fragt auch nach den Folgen eines fehlenden Einsatzes, K-02.1 ist neu gefasst (ClubDesk bietet keine Reservation) | Projektleiter, Website |
| 22.12.2026 | Antwort des Herstellers zum Schliesssystem Salto Homelok (K-21, 10.12.2026): A-ZUTRITT-03 ohne Schlüssel im Wallet, Mitglieder öffnen mit der App des Anbieters. A-ZUTRITT-02 ist grundsätzlich möglich, der Zugang zur Schnittstelle muss beantragt werden | Hersteller, Projektleiter |
