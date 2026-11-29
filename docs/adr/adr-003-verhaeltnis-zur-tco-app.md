[← ADR-Index](adr-index.md)

# ADR-003: Verhältnis zur tco-app: Code teilen, eigener Server; zuerst als Kopie mit Herkunftsvermerk, später als gemeinsamer Baustein

**Status:** Entschieden (29.11.2026) · **Datum:** 2026-11-16

## Kontext

Der Projektleiter baut mit MyTCO ([tco-app](https://github.com/konstantinniedermann/tco-app))
schon eine Mitglieder-App für den Tennis-Club Olten. Beide Apps sind ehrenamtlich, für Vereine
mit 150 bis einigen hundert Mitgliedern, mobil zuerst, mit kleinem Budget (N-BETRIEB-01, N-KOSTEN-01).
Wer beide Apps pflegt, will Login, Sicherheit und Datenschutz nicht zweimal bauen und zweimal
nachführen.

**Legende:** **B** = belegt (README, ADRs und Anforderungen der tco-app, Stand 16.11.2026) ·
**S** = Schätzung · **V** = Vermutung, am Code der tco-app zu prüfen.

MyTCO ist noch nicht live: Die Funktionen sind gebaut und lokal nachgewiesen, die Testgruppe
und der Server folgen. Betriebserfahrung gibt es noch keine.

### Was in MyTCO gebaut ist und was Badibeach braucht

| Badibeach braucht | In MyTCO | Passt? |
|-------------------|----------|--------|
| Persönlicher Zugang (A-MITGLIED-01) | Login per Einmal-Code, Start per Brief, danach Code per E-Mail; freiwilliger Passkey (B) | Weitgehend. Ohne Brief, weil der Verein alle E-Mail-Adressen kennt (K-06) |
| Mitglieder verwalten, Austritt (A-MITGLIED-02, -03) | Mitgliederverwaltung, Einlesen per CSV, Austritt, Löschen mit Bedenkzeit, Auskunft, Löschfristen (B) | Teilweise. Die Hauptliste wird ClubDesk (K-05.1, K-14.2); gebraucht wird vor allem das Einlesen per CSV, kaum die eigene Pflege (`Annahme K-14.2`, siehe [ClubDesk](#clubdesk)) |
| Rollen Mitglied, Vorstand, Administration (A-ROLLE-01 bis -04) | Rollen mit Rechteprüfung im Server, *Ansicht als …* (B) | Prinzip ja; drei Rollen, dazu Lesezugang für Passivmitglieder (K-05.3, K-14.4) |
| Profil (A-PROFIL-01 bis -06) | Eigene Angaben ändern, Rufname (B) | Teilweise. Level, Präferenzen und Verfügbarkeit sind neu |
| Informationen des Vorstands, Push (A-INFO-01 bis -06, N-APP-02) | Mitteilungen per Push und E-Mail an den Verein und zu Anlässen (B) | Weitgehend. Übersicht vergangener Mitteilungen und Hervorheben prüfen (V) |
| Open Court, Anmeldung mit Plätzen (A-OPENCOURT-01 bis -05) | Anlässe mit An- und Abmeldung, Kalenderdatei (B; dort selbst noch ein Vorschlag an den TCO-Vorstand) | Teilweise. Begrenzung und Mindestzahl neu (V) |
| Clubturniere (A-TURNIER-01 bis -06) | Clubmeisterschaft mit Kategorien, Einzel und Doppel mit Partner-Anfrage, Wildcard (B) | Teilweise. Die CM ist auf Tennis und Swiss Tennis zugeschnitten; ein einfaches Clubturnier ist kleiner (V) |
| Spielpartner für Turniere (A-SUCHE-08) | Auswahl eines bekannten Doppelpartners per Namenssuche in der CM (B) | Nein. Jemand Unbekannten mit passendem Niveau finden ist neu |
| Feldreservation und -freigabe (A-FELD-01 bis -11) | — | Neu |
| Aushilfe, spontanes Spielen, Gruppen (A-SUCHE-01 bis -07, -09) | — | Neu |
| Kontakt unter Mitgliedern (A-SUCHE-03, A-PROFIL-06) | Gespräch mit der Turnierleitung: Nachrichten in der App mit Antwort (B) | Nicht gebraucht: K-13 verlangt keine Nachrichten in der App, nur freigegebene Kontaktdaten im Profil |
| Austausch unter Mitgliedern (A-AUSTAUSCH-04, -05) | Mitteilungen des Vorstands (B) | Weitgehend: Nur der Vorstand schreibt (K-12.2); Mitglieder lösen über Formulare Einträge aus, das gehört zur Spielersuche. A-AUSTAUSCH-01 bis -03 sind verworfen |
| Helfereinsätze (A-FELD-09) | — | Neu, falls K-04 sie in die App holt |

Etwa die Hälfte der Grundlagen gäbe es schon (S). Die Kernfunktionen von Badibeach sind aber neu:
Felder, Spielersuche und Austausch.

### ClubDesk

Der Verein führt in den nächsten Wochen die Vereinssoftware ClubDesk ein (K-05.1), und die
Mitglieder sollen nur an einem Ort gepflegt werden (K-14.2). Aus dem Verein kann niemand sagen,
welche Schnittstellen ClubDesk hat; der Stand unten stammt von der Website des Anbieters
(clubdesk.ch, gelesen am 29.11.2026). **B** heisst belegt, **N** heisst: auf den gelesenen
Seiten nicht gefunden. Die Hilfe-Seiten von ClubDesk liessen sich nicht auswerten.

| Thema | ClubDesk | Für die App |
|-------|----------|-------------|
| Mitglieder | Mitgliederverwaltung; Import per Assistent aus CSV oder Excel, Export jederzeit vollständig, auch gefilterte Listen nach Excel (B, [Funktionen](https://www.clubdesk.ch/de/funktionen), [Import](https://www.clubdesk.ch/de/mitgliederverwaltung/mitgliederdaten-importieren)) | ClubDesk ist die Hauptliste, die App liest sie ein |
| Schnittstelle | Keine öffentlich dokumentierte API, keine Webhooks (N). [GetApp](https://www.getapp.de/software/2037647/clubdesk) nennt eine API ohne Details; eine Meldung auf der Startseite nennt einen Datenaustausch mit nuLiga und dem DTB, es gibt also Anbindungen für Partner (B, [Startseite](https://www.clubdesk.ch/de/startseite)) | Bis eine Schnittstelle belegt ist, gilt `Annahme K-14.2`: Abgleich per CSV-Export, von Hand angestossen. Klären kann das nur der Anbieter ([#4](https://github.com/konstantinniedermann/bb-app/issues/4)) |
| Login für fremde Apps | Kein Single Sign-on oder OAuth gefunden (N) | Die App braucht ihr eigenes Login (Code per E-Mail, K-06) |
| Kalender, Anlässe | Vereinskalender mit Serienterminen, An- und Abmeldung mit Frist, Abo per iCal (B, [Vereinskalender](https://www.clubdesk.ch/de/vereinskalender)); Teilnehmerlimit und Warteliste nicht gefunden (N) | Überschneidung mit Open Court und Clubturnieren; prüfen, sobald der Projektleiter die erste Etappe festlegt (K-01.1) |
| Reservation von Plätzen | Nicht gefunden (N); Doppelbelegungen sollen nur über den Kalender sichtbar werden | Die Feldreservation bleibt Sache der App oder des Formulars (K-02.1) |
| Mitglieder-App, Push | Mobile Webseiten für Mitglieder, keine eigene App und keine Push-Mitteilungen gefunden (N) | Push (N-APP-02) bleibt Sache der App |
| Hosting, Datenschutz | Rechenzentrum in der Schweiz, DSG und DSGVO, Vertrag zur Auftragsbearbeitung bei der Kontoeröffnung (B, [Datenschutz](https://www.clubdesk.ch/de/vorteile/datensicherheit-und-datenschutz-verein)) | Die App hält eine Kopie der Mitgliederdaten; Löschfristen und Abgleich beim Austritt (A-MITGLIED-03) müssen dazu passen |
| Kosten | Für 101 bis 250 Mitglieder CHF 240 pro Jahr, für 251 bis 500 CHF 432 (B, [Preise](https://www.clubdesk.ch/de/preise)) | Kosten des Vereins, nicht der App (N-KOSTEN-01) |

Damit verschiebt sich das Gewicht: Die eigene Mitgliederverwaltung von MyTCO zählt weniger,
das Einlesen aus einer fremden Hauptliste mehr. Was ClubDesk nicht abdeckt (Felder,
Spielersuche, Push), bleibt der Kern der App.

### Wie eng die Grundteile der tco-app an den TCO gebunden sind

Gelesen im Code der tco-app am 29.11.2026 (Stand `bdde46f` auf `dev`), alles **B**:

| Baustein | Was auf den TCO zugeschnitten ist |
|----------|-----------------------------------|
| Tabelle `mitglied` | Pflichtadresse, Klassierung von Swiss Tennis, Lizenznummer, Markierung *für Fairgate offen* |
| Tabelle `konto` | Brief-Code und die Themen *Anlässe*, *Clubmeisterschaft*, *Verein* als feste Spalten |
| Tabelle `konto_rolle` | Die Rollen `mytco`, `mitglieder`, `cm`, `lizenz` sind in der Datenbank als einzige Werte erlaubt |
| Tabelle `mitteilung` | Bezug nur auf Anlass, Verein oder Turnier |
| Einlesen per CSV (`src/lib/server/admin/einlesen.ts`) | Erwartet die Spalten im Schema von MyTCO |

Login, Sitzung, Push, Rechteprüfung und die Antworten des Servers haben dagegen je einen festen
Ort ([ADR-013 der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/adr/adr-013-gemeinsame-bausteine.md));
sie lassen sich kopieren, ohne den Rest mitzunehmen.

## Optionen

| Option | Dafür | Dagegen |
|--------|-------|---------|
| A: **Kopie.** Das Gerüst von MyTCO kopieren (Login, Rollen, Mitglieder, Mitteilungen, Bauregeln, CI), danach getrennt weiterentwickeln | Schnellster Start; volle Freiheit für Badibeach; kein Verein hängt vom anderen ab | Sicherheits- und Datenschutz-Korrekturen zweimal; die Apps laufen mit der Zeit auseinander |
| B: **Gemeinsamer Kern.** Die gemeinsamen Teile (Login, Sitzung, Rollen, Mitglieder, Push, Mitteilungen) als eigener Baustein, den beide Apps nutzen; jeder Verein hat seine App und seinen Server | Pflege der Grundlagen einmal; jede App bleibt eigenständig | Der Schnitt kostet Aufwand in der laufenden tco-app; Änderungen am Kern müssen beiden passen; mehr Abstimmung |
| C: **Eine App für zwei Vereine.** Ein Code und ein Server, Daten pro Verein getrennt; jeder Verein sieht nur seine Bereiche | Ein Betrieb, eine Sicherung, Kosten teilbar | Die Trennung der Vereinsdaten ist sicherheitskritisch; beide Vorstände müssen zustimmen (K-11 hier, Gegenstück bei TCO); Verträge zur Auftragsbearbeitung und Übergabe an eine Nachfolge werden schwieriger |
| D: **Neu bauen.** Nur Erfahrungen und Bauregeln übernehmen. **Verworfen am 29.11.2026** (siehe Konsequenzen) | Passt genau zu Badibeach | Teuerste Option; baut Login und Datenschutz noch einmal |

## Entscheidung

**Badibeach teilt den Code mit MyTCO und hat einen eigenen Server (Weg 2 der
[Liste für den Vorstand](../k-11-mytco-teilen.md)); umgesetzt in zwei Schritten.** Entscheid des
Projektleiters vom 29.11.2026; der Vorstand hat Weg 2 am selben Tag bestätigt (K-11).

1. **Jetzt: Kopie mit Herkunftsvermerk (A).** Die Grundteile werden aus der tco-app kopiert und
   für Badibeach angepasst ([Übernahme aus MyTCO](../uebernahme-mytco.md)). Dabei gilt eine
   **Trennlinie:** Die kopierten Grundteile (Login, Sitzung, Push, Rechteprüfung, Antworten und
   Fehlerform des Servers, Abruf der Oberfläche) bleiben so nah wie möglich am Original; was nur
   Badibeach braucht, steht in eigenen Dateien daneben. Die Übernahme-Seite hält fest, von
   welchem Stand der tco-app jeder Baustein kopiert ist. Eine Korrektur in MyTCO wird gezielt
   nachgezogen.
2. **Später: gemeinsamer Baustein (B).** Sobald MyTCO live ist und das Fundament der
   Badibeach-App steht, werden die Grundteile, die in beiden Apps gleich geblieben sind, an einen
   gemeinsamen Ort gelegt, den beide Apps nutzen.

**Begründung:** Ein gemeinsamer Baustein sofort hiesse, die tco-app mitten im Pilot umzubauen
(Rollen, Konto und Mitglied sind auf den TCO zugeschnitten, siehe oben), und der Schnitt wäre
geraten. Eine Kopie ohne Vermerk (Weg 1) liesse die Apps auseinanderlaufen. Die Kopie mit
Trennlinie startet schnell, lässt die tco-app unberührt und bereitet den Schnitt vor: Was beim
Nachziehen gleich bleibt, ist der spätere Baustein. **C** (eine App für zwei Vereine) ist
verworfen: Die Ersparnis ist klein gegenüber der Abhängigkeit (Liste für den Vorstand), und der
Vorstand hat Weg 2 gewählt. **D** (neu bauen) war schon verworfen.

## Konsequenzen

- Jede Korrektur an einem kopierten Grundteil in MyTCO ist auch für Badibeach zu prüfen. Die
  [Übernahme aus MyTCO](../uebernahme-mytco.md) nennt dafür Pfad und Stand.
- Bis zum zweiten Schritt wird eine Korrektur zweimal eingespielt; das ist der Preis für den
  schnellen Start.
- Badibeach hängt nicht vom TCO ab: eigener Server, eigene Daten, vollständige Kopie des Codes.
  Wird MyTCO eingestellt, pflegt Badibeach die Grundteile allein weiter.
- Die Technik ist dieselbe wie bei MyTCO ([ADR-004](adr-004-technik-wie-tco-app.md)); Rechte und
  Lizenz regelt [ADR-007](adr-007-lizenz-mit.md).
- Mit der Entscheidung ist [ADR-002](adr-002-erst-klaeren-dann-bauen.md) abgelöst; Code entsteht
  etappenweise ([ADR-006](adr-006-etappen-statt-codesperre.md)).
- Schon vorher galt (Entscheid des Projektleiters, 29.11.2026): Bei jeder Kernfunktion und jedem
  grösseren Feature wird zuerst geprüft, ob MyTCO es schon hat. Dann wird es übernommen oder
  kopiert und nur angepasst. Die Dauerregel steht in der `CLAUDE.md`.
- **Kopie in einem Schritt** (Entscheid des Projektleiters, 29.11.2026): Statt die Grundteile
  Baustein für Baustein zu kopieren, kam in Issue #7 alles Gemeinsame auf einmal, auch die
  Verwaltung und Code späterer Etappen (Stand `45086c3` der tco-app). Weggeschnitten ist, was es
  bei Badibeach nicht gibt: Interclub, Clubmeisterschaft, Turnierverwaltung, Gespräch mit der
  Turnierleitung, Brief mit Startcode. Die Issues #8 bis #13 passen das Kopierte an, wo
  Badibeach anders ist. Weil alles vom selben Stand stammt, lässt sich eine Korrektur in MyTCO
  mit einem einzigen `git diff 45086c3..origin/dev -- <Pfad>` in der tco-app prüfen; jede
  Abweichung der Kopie steht in der [Übernahme aus MyTCO](../uebernahme-mytco.md).
- Nummern im kopierten Code (Fachregeln, Rechte, Anforderungen, Fragen) meinen die tco-app und
  bleiben unverändert, damit das Nachziehen einfach bleibt. Badibeach-eigene Markierungen in
  Code und Tests tragen das Präfix `BB-` (Entscheid des Projektleiters, 29.11.2026).

## Reevaluations-Trigger

- MyTCO ist live und das Fundament der Badibeach-App steht: Dann wird der zweite Schritt
  (gemeinsamer Baustein) geplant.
- Eine Korrektur an einem Grundteil lässt sich nicht nachziehen, weil die Kopie zu weit vom
  Original abgewichen ist: Dann ist die Trennlinie verletzt und vor dem nächsten Baustein zu
  klären.
- Der Vorstand zieht seine Zustimmung zum Teilen des Codes zurück (K-11).
