[← Anforderungen](README.md)

# Anforderungen mit IDs

Jede Anforderung aus dem [Anforderungsdokument](2026-11-16-anforderungsdokument.md) mit fester
ID, dazu wenige aus der Website des Vereins und Vorgaben des Projektleiters. ADRs, Fragen und
später Issues und Tests verweisen auf diese IDs. Offene Fragen stehen in den
[Abklärungen](../abklaerungen.md), die Begriffe im [Glossar](../glossar.md).

## Lesehilfe

**ID-Schema:** `A-<BEREICH>-NN` für funktionale, `N-<THEMA>-NN` für nicht-funktionale
Anforderungen. Eine ID bleibt fest, auch wenn sich die Anforderung ändert; eine gestrichene ID
wird nie neu vergeben. Neue Anforderungen bekommen die nächste freie Nummer im Bereich.

**Quelle:** `DOK 3` = Abschnitt im Anforderungsdokument · `Web` = badibeach.ch, Stand
16.11.2026 · `PL` = Vorgabe des Projektleiters · `K-NN` = Antwort des Vereins in den
[Abklärungen](../abklaerungen.md#beantwortet).

**Status:** `erfasst` (aus der Quelle übernommen, ohne offene Frage) · `offen` (wartet auf die
Antwort in Spalte *Hängt an*) · `zurückgestellt` (Detail, das die erste Entwicklung nicht
verändert; Vorschlag in den [Abklärungen](../abklaerungen.md#zurückgestellt)) · `geplant` ·
`umgesetzt` · `verworfen` (mit Begründung).

**Etappe:** Nummer der Etappe in der [Roadmap](../roadmap.md), in der die Anforderung gebaut wird;
*alle* gilt durchgehend, *—* bei verworfenen. Die Reihenfolge legt der Projektleiter fest (K-01.1).

**Nummern im Code:** Der Code ist aus der tco-app kopiert ([Übernahme aus MyTCO](../uebernahme-mytco.md)).
Eine ID im Code oder in Tests ohne `BB-` (z. B. `A-MITGLIED-01`) meint die Anforderung der
[tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/anforderungen/anforderungen.md), auch wenn es hier eine mit gleicher ID gibt.
Belege für Anforderungen dieser Seite tragen das Präfix `BB-` (`BB-A-MITGLIED-01`); dasselbe gilt
für Fragen an den Verein (`Annahme BB-K-NN:`).

## Funktionale Anforderungen

### TURNIER — Clubturniere

| ID | Anforderung | Quelle | Status | Hängt an | Etappe |
|----|-------------|--------|--------|----------|--------|
| A-TURNIER-01 | Der Vorstand schreibt Clubturniere aus und veröffentlicht sie; zuständig ist das Ressort Events oder Turniere | DOK 2, K-14.1 | erfasst | | 5 |
| A-TURNIER-02 | Mitglieder melden sich zu einem Clubturnier an und ab | DOK 2 | offen | K-15 | 5 |
| A-TURNIER-03 | Übersicht der angemeldeten Spielerinnen und Spieler | DOK 2 | erfasst | | 5 |
| A-TURNIER-04 | Angaben zu Datum, Zeit, Spielmodus und Teilnahmebedingungen; ob auch Spielplan und Resultate, klärt K-15.3 | DOK 2 | offen | K-15.3 | 5 |
| A-TURNIER-05 | Die Teilnehmerzahl lässt sich begrenzen | DOK 2 | offen | K-15 | 5 |
| A-TURNIER-06 | Automatische Erinnerung vor einer Veranstaltung (Turnier und Open Court) | DOK 2 | zurückgestellt | | 5 |

### OPENCOURT — Open Court

| ID | Anforderung | Quelle | Status | Hängt an | Etappe |
|----|-------------|--------|--------|----------|--------|
| A-OPENCOURT-01 | Open-Court-Termine werden veröffentlicht, vom Ressort Events oder Turniere | DOK 2, K-14.1 | offen | K-16 | 5 |
| A-OPENCOURT-02 | Interessierte Mitglieder melden sich an | DOK 2 | offen | K-16 | 5 |
| A-OPENCOURT-03 | Übersicht über die angemeldeten Teilnehmenden | DOK 2 | erfasst | | 5 |
| A-OPENCOURT-04 | Anzeige der Mindestzahl der Teilnehmenden | DOK 2 | offen | K-16 | 5 |
| A-OPENCOURT-05 | Anzeige der verfügbaren Plätze | DOK 2 | offen | K-15 | 5 |

### FELD — Feldreservation und Feldfreigabe

| ID | Anforderung | Quelle | Status | Hängt an | Etappe |
|----|-------------|--------|--------|----------|--------|
| A-FELD-01 | Übersicht über die verfügbaren Spielfelder und Reservationen; drei Felder, eines davon das blaue Feld | DOK 3, K-03.2 | erfasst | | 6 |
| A-FELD-02 | Reservationen erfassen und verwalten | DOK 3 | offen | K-02.1, K-14.3, K-26 | 6 |
| A-FELD-03 | Anzeige, welche Mitglieder ein Feld reserviert haben | DOK 3 | erfasst | | 6 |
| A-FELD-04 | Übersicht über die Belegung der Felder an den jeweiligen Abenden, Montag bis Freitag in festen Zeitfenstern (17–18, 18–19, 19–20, 20–21:30 Uhr; blaues Feld 20:30–21:30) | DOK 3, K-03.2 | erfasst | | 6 |
| A-FELD-05 | Ein reserviertes Feld lässt sich freigeben, wenn es nicht genutzt wird | DOK 3 | offen | K-17 | 6 |
| A-FELD-06 | Freigegebene Felder sind für andere Mitglieder sichtbar | DOK 3 | erfasst | | 6 |
| A-FELD-07 | Andere Mitglieder übernehmen ein freigegebenes Feld; dafür schulden sie keinen Helfereinsatz | DOK 3, K-04.3 | offen | K-17 | 6 |
| A-FELD-08 | Anzeige der aktuell verfügbaren Felder | DOK 3, K-03.2 | erfasst | | 6 |
| A-FELD-09 | Pro reservierendem Spieler ist ein Helfereinsatz zu leisten, pro Feld mindestens vier; heute im Helfer:inneneinsatzplan | Web | offen | K-04 | 6 oder später |
| A-FELD-10 | Turniere und Vereinsaktivitäten, auch Anlässe Dritter (z. B. das Kantiturnier), belegen Felder ganz oder teilweise; die Sperrtage werden von Hand eingetragen | Web, K-03.3 | offen | K-03.3 | 6 |
| A-FELD-11 | Eine Reservation gilt für ein Feld an einem festen Wochentag in einem festen Zeitfenster, die ganze Saison | K-03.1, K-03.2 | erfasst | | 6 |

### SUCHE — Spielerinnen- und Spielersuche

| ID | Anforderung | Quelle | Status | Hängt an | Etappe |
|----|-------------|--------|--------|----------|--------|
| A-SUCHE-01 | Kurzfristig eine Aushilfe für einen Spielabend suchen: Suchanfrage mit Datum und Uhrzeit | DOK 4.1 | erfasst | | 3 |
| A-SUCHE-02 | In der Suchanfrage das gewünschte Spielniveau angeben | DOK 4.1, 4.3 | offen | K-18 | 3 |
| A-SUCHE-03 | Andere Mitglieder melden sich als Aushilfe, über Telefon oder E-Mail aus dem Profil; ein Chat in der App ist nicht verlangt | DOK 4.1, K-13 | erfasst | | 3 |
| A-SUCHE-04 | Mitglieder mit dem gesuchten Niveau erhalten eine Nachricht | DOK 4.1 | offen | K-18 | 3 |
| A-SUCHE-05 | Spontan Mitspielende für einen Abend suchen | DOK 4.2 | erfasst | | 3 |
| A-SUCHE-06 | Eine eigene Spielgruppe erstellen; anderen Gruppen beitreten | DOK 4, 4.2 | offen | K-24 | 3 |
| A-SUCHE-07 | Mitspielende für Trainings suchen | DOK 4.3 | offen | K-24 | 3 |
| A-SUCHE-08 | Spielpartner für interne Turniere finden | DOK 4.3 | offen | K-15 | 5 |
| A-SUCHE-09 | In der Suche die jeweiligen Anforderungen angeben (über das Niveau hinaus) | DOK 4.3 | erfasst | | 3 |

### PROFIL — Spielerinnen- und Spielerprofil

| ID | Anforderung | Quelle | Status | Hängt an | Etappe |
|----|-------------|--------|--------|----------|--------|
| A-PROFIL-01 | Jedes Mitglied erstellt und verwaltet sein eigenes Profil | DOK 4.4, 7 | umgesetzt | | 1 |
| A-PROFIL-02 | Profilangabe Name | DOK 4.4 | umgesetzt | | 1 |
| A-PROFIL-03 | Profilangabe Spielniveau / Level | DOK 4.4 | offen | K-18 | 3 |
| A-PROFIL-04 | Profilangabe Spielpräferenzen (freiwillig) | DOK 4.4 | erfasst | | 3 |
| A-PROFIL-05 | Profilangabe Verfügbarkeit (freiwillig) | DOK 4.4 | erfasst | | 3 |
| A-PROFIL-06 | Profilangabe Kontaktmöglichkeit: Telefon und E-Mail, für andere sichtbar nur, wenn das Mitglied sie freigibt | DOK 4.4, K-13 | erfasst | | 3 |

### AUSTAUSCH — Austausch unter Mitgliedern

| ID | Anforderung | Quelle | Status | Hängt an | Etappe |
|----|-------------|--------|--------|----------|--------|
| A-AUSTAUSCH-01 | Mitglieder teilen Informationen und Neuigkeiten und veröffentlichen Beiträge | DOK 5.1 | verworfen: nur der Vorstand schreibt (K-12.2) | | — |
| A-AUSTAUSCH-02 | Austausch und Diskussionen unter den Mitgliedern | DOK 5.1, 5.2 | verworfen: keine Beiträge und Kommentare von Mitgliedern (K-12.2) | | — |
| A-AUSTAUSCH-03 | Fragen stellen und Informationen weitergeben | DOK 5.1 | verworfen: Fragen an den Vorstand gehen per Mail (K-12.2); unter Mitgliedern ersetzt durch A-AUSTAUSCH-05 | | — |
| A-AUSTAUSCH-04 | Zentraler Ort für vereinsinterne Mitteilungen | DOK 1, 5.1 | umgesetzt | | 1 |
| A-AUSTAUSCH-05 | Mitglieder schreiben keine freien Beiträge; sie lösen über Formulare Einträge aus, z. B. «Suche Mitspieler» (A-SUCHE) | K-12.1, K-12.2 | erfasst | | 3 |

### INFO — Informationen des Vorstands

| ID | Anforderung | Quelle | Status | Hängt an | Etappe |
|----|-------------|--------|--------|----------|--------|
| A-INFO-01 | Der Vorstand veröffentlicht wichtige Vereinsinformationen | DOK 5.2 | umgesetzt | | 1 |
| A-INFO-02 | Ankündigung von Veranstaltungen und Events | DOK 5.2 | umgesetzt | | 1 |
| A-INFO-03 | Mitteilungen zu Trainings, Turnieren und weiteren Vereinsaktivitäten | DOK 5.2 | umgesetzt | | 1 |
| A-INFO-04 | Informationen zur Organisation des Vereins | DOK 5.2 | umgesetzt | | 1 |
| A-INFO-05 | Wichtige Mitteilungen besonders hervorheben | DOK 5.2 | umgesetzt | | 1 |
| A-INFO-06 | Zentrale Übersicht über aktuelle und vergangene Informationen | DOK 5.2 | umgesetzt | | 1 |

### ROLLE — Benutzerrollen

| ID | Anforderung | Quelle | Status | Hängt an | Etappe |
|----|-------------|--------|--------|----------|--------|
| A-ROLLE-01 | Rolle *Mitglied*: liest Informationen und Beiträge, tauscht sich über Formulare aus (A-AUSTAUSCH-05), meldet sich zu Turnieren an, nutzt Feldreservation und Spielersuche. Passivmitglieder lesen nur (`Annahme K-05.4`) | DOK 5.2, 6, K-05.3, K-05.4, K-12.2 | geplant | | 1, erweitert in 3, 5, 6 |
| A-ROLLE-02 | Rolle *Vorstand*: veröffentlicht offizielle Mitteilungen, verwaltet Vereinsaktivitäten; die Ressorts teilen sich die Aufgaben, ohne eigene Rechte | DOK 5.2, 6, K-14.1, K-14.4 | geplant | | 1 |
| A-ROLLE-03 | Rolle *Administration*: Benutzerkonten, Profile, Berechtigungen, grundlegende Einstellungen; wahrgenommen vom Co-Präsidium bzw. Aktuariat | DOK 6, K-14.2 | umgesetzt | | 1 |
| A-ROLLE-04 | Inhalte und Berechtigungen werden über definierte Rollen verwaltet | DOK 5.2 | umgesetzt | | 1 |

### MITGLIED — Mitglieder und Zugang

| ID | Anforderung | Quelle | Status | Hängt an | Etappe |
|----|-------------|--------|--------|----------|--------|
| A-MITGLIED-01 | Jedes Mitglied hat einen eigenen, persönlichen Zugang zur App; Login mit Code an die E-Mail-Adresse, die der Verein kennt; auch die jüngsten Mitglieder (17 und älter) haben ein eigenes Konto | DOK 7, PL, K-06, K-07 | geplant | | 1 |
| A-MITGLIED-02 | Die Administration (Co-Präsidium bzw. Aktuariat, K-14.2) verwaltet die Mitglieder der App einfach: übernimmt sie aus ClubDesk (A-MITGLIED-04) und verwaltet Zugänge und Rollen | DOK 7, K-05, K-14.2 | geplant | | 1 |
| A-MITGLIED-03 | Mitglieder werden beim Vereinsaustritt aus der App entfernt | DOK 7, K-05 | geplant | | 1 |
| A-MITGLIED-04 | Mitglieder werden nur an einem Ort gepflegt, künftig in ClubDesk; die App übernimmt sie von dort | K-05.1, K-14.2 | geplant | | 1 |
| A-MITGLIED-05 | Mitglieder melden Änderungen an E-Mail, Adresse, Telefon und Ähnlichem in der App; die Administration erhält die Meldung und führt sie in ClubDesk nach. Die neue E-Mail-Adresse gilt in der App sofort nach Bestätigung | PL | geplant | | 1 |

`Annahme K-14.2:` Die App übernimmt die Mitglieder per CSV-Export aus ClubDesk, solange keine
Schnittstelle belegt ist ([ADR-003](../adr/adr-003-verhaeltnis-zur-tco-app.md#clubdesk)).

### ZUTRITT — Türe und Materialcontainer

| ID | Anforderung | Quelle | Status | Hängt an | Etappe |
|----|-------------|--------|--------|----------|--------|
| A-ZUTRITT-01 | Mitglieder öffnen die Türe und den Materialcontainer mit dem Handy statt mit dem Badge | PL | offen | K-21 | später |
| A-ZUTRITT-02 | Die App schaltet Mitglieder im Schliesssystem frei und sperrt sie wieder, über eine dokumentierte Schnittstelle des Systems, ohne Handarbeit; ob die Freischaltung am bezahlten Beitrag hängt, klärt K-21.4 | PL | offen | K-21 | später |
| A-ZUTRITT-03 | Mitglieder öffnen nur vor Ort, mit dem Handy direkt an der Türe: über die App des Anbieters, auf Wunsch per Link aus der App erreicht (ein Schlüssel im Wallet ist bei Salto Homelok aktuell nicht möglich, K-21). Eine Web-App kann auf dem iPhone weder NFC noch Bluetooth nutzen und kann nicht sicher belegen, dass jemand vor Ort ist; den Zutritt weitergeben können Mitglieder nicht | PL | offen | K-21 | später |
| A-ZUTRITT-04 | Aus der Ferne öffnet nur der Vorstand, in der App oder in der des Anbieters; für Mitglieder ist die Fernöffnung abgeschaltet, sonst öffnen sie für andere statt für sich | PL | offen | K-21 | später |

## Nicht-funktionale Anforderungen

| ID | Anforderung | Quelle | Status | Hängt an | Etappe |
|----|-------------|--------|--------|----------|--------|
| N-BEDIENUNG-01 | Benutzerfreundliche und übersichtliche Gestaltung | DOK 7 | geplant | | 1 |
| N-APP-01 | Nutzung auf Smartphones mit iOS und Android; eine installierbare Web-App genügt, ein Eintrag in den Stores ist nicht nötig | DOK 7, K-08 | geplant | | 1 |
| N-APP-02 | Push-Benachrichtigungen bei relevanten Ereignissen | DOK 7 | geplant | | 1 |
| N-DATENSCHUTZ-01 | Datenschutz und Schutz persönlicher Mitgliederdaten | DOK 7 | offen | K-19 | 2 |
| N-VERWALTUNG-01 | Einfache Verwaltung durch den Vorstand | DOK 7 | geplant | | 1 |
| N-KOSTEN-01 | Laufende Kosten im Rahmen, den der Verein festlegt; frei gibt sie das Ressort Finanzen | PL, K-09.2 | offen | K-09.1 | 2 |
| N-BETRIEB-01 | Entwicklung und Betrieb ehrenamtlich; die App lässt sich an eine Nachfolge übergeben | PL | erfasst | | alle |
