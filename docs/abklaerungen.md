[← Übersicht](index.md)

# Abklärungen beim Verein

Fragen an den Vorstand, deren Antwort die **erste Entwicklung** verändert: Datenmodell, Login,
Hosting, Kosten, Umfang der ersten Etappe, Übernahme aus MyTCO, Architektur. Detailfragen, die sich beim Bau
eines Bereichs klären lassen, stehen unter [Zurückgestellt](#zurückgestellt).
Ansprechpersonen sind das **Co-Präsidium** und die **Kommunikation**; das Anforderungsdokument
stammt vom Co-Präsidium. Für Anlässe ist das Ressort
**Events** zuständig, für Turniere das Ressort **Turniere**. Fragen haben eine feste ID (`K-NN`),
auf die Anforderungen und ADRs verweisen. Personen werden mit ihrer Rolle benannt, nicht mit
Namen.

**So wird die Liste gepflegt:**

- Beantwortete Fragen wandern mit Datum und Antwort nach [Beantwortet](#beantwortet). Was sich
  an den Anforderungen ändert, kommt ins
  [Änderungsprotokoll](anforderungen/README.md#änderungsprotokoll).
- Wer ohne Antwort weiterarbeitet, markiert die Annahme dort, wo sie wirkt:
  `Annahme K-NN: <was angenommen ist>`.
- Zusammengesetzte Fragen haben Unterfragen (`K-03.2`). Die ID der ganzen Frage bleibt gültig.
- **Priorität 1:** gebraucht für den Entscheid über die Übernahme aus MyTCO
  ([ADR-003](adr/adr-003-verhaeltnis-zur-tco-app.md)), den Umfang der ersten Etappe oder einen
  Entscheid zur Architektur, auch wenn die Etappe dazu erst später kommt (K-21). Seit
  29.11.2026 sperrt eine offene Frage nur noch die Etappe, die in der [Roadmap](roadmap.md) auf sie
  wartet ([ADR-006](adr/adr-006-etappen-statt-codesperre.md)).
  **Priorität 2:** gebraucht, bevor der betroffene Bereich gebaut wird.

**Einsammeln:** wie bei MyTCO über die Google-Tabelle *Badibeach-App – Fragen an den Vorstand*
im Drive des Projektleiters. Blätter: Vorstand, Feldreservation & Helfer, Kommunikation, dazu
*Wer ist wer* und *Beantwortet*. Runde 1 enthält nur die Fragen der Priorität 1, aufgeteilt in
Unterfragen, mit Auswahlliste und Freitext. Runde 2 bringt die Fragen der Priorität 2 jeweils vor
ihrer Etappe, zuerst K-19 (seit 29.11.2026). K-21.4 und K-23 gehören zur Priorität 1 und stehen
seit 30.11.2026 in der Tabelle, unabhängig von ihrer Etappe; K-21.1 und K-21.2 beantwortet die
Beschaffung des Schliesssystems, K-21.3 entfällt. K-19.4, K-19.5, K-24 und K-25 stehen ebenfalls seit 30.11.2026 darin, K-24 und K-25 vor ihrer Etappe (Projektleiter).
Seit 01.12.2026 läuft die Runde zu den Kernfunktionen (Projektleiter): Neu in der Tabelle sind
K-05.4, K-15, K-16, K-17, K-18, K-22 und K-26, alle vor ihrer Etappe; K-02.1 ist neu gefasst.
K-07 und K-11 stehen im Blatt *Beantwortet*, K-21.1 bis K-21.3 sind aus der Tabelle genommen. Immer wählbar sind
auch «Noch offen» und «Weiss ich nicht – bitte jemand anderen fragen». Diese Seite bleibt die
Hauptliste. Welche Person im Verein welche Aufgabe hat, kommt nur in die Tabelle, nicht ins Repo.

## Priorität 1 — offen, sperrt nur die Etappe, die darauf wartet

Stand nach Runde 1 (Rückmeldungen vom 16.11. und 28.11.2026, Nachträge des Projektleiters vom
29.11.2026, K-07 und K-11 beantwortet am 29.11.2026, das Logo aus K-20.2 am 30.11.2026): Hier stehen nur noch die offenen
Fragen und Unterfragen. Was zurückkam, ohne die Frage zu beantworten, steht in der Zeile als
*Rückmeldung*.

| ID | Frage | An wen | Wozu |
|----|-------|--------|------|
| K-02 | (K-02.1) Soll die App die Feldreservation **ersetzen**, also Antrag und Zuteilung in der App? Oder bleibt die Zuteilung beim Formular, und die App zeigt nur den Plan und erlaubt Freigabe und Übernahme? *Rückmeldung (Kommunikation, 28.11.2026):* Das hängt davon ab, was ClubDesk bietet. Auf der Website von ClubDesk ist keine Reservation von Plätzen zu finden ([ADR-003](adr/adr-003-verhaeltnis-zur-tco-app.md#clubdesk)). *Neu gefasst (01.12.2026):* Die Frage geht mit diesem Hinweis noch einmal hinaus: ClubDesk bietet keine Reservation, die Wahl ist App oder Formular. K-02.2 ist beantwortet. | Co-Präsidium, zuständige Person Feldreservation | A-FELD-02; Umfang des grössten neuen Bereichs |
| K-03 | (K-03.3, Rest) Wird an Sperrtagen die ganze Anlage gesperrt oder nur einzelne Felder? K-03.1 und K-03.2 sind beantwortet, K-03.3 zum Teil. | Zuständige Person Feldreservation | A-FELD-10; Datenmodell der Sperrtage |
| K-04 | Helfereinsätze: Heute leistet jeder reservierende Spieler einen Einsatz, der Plan kommt als PDF. Im Anforderungsdokument fehlen sie. (K-04.1) Soll die App auch die Helfereinsätze führen (Einsätze ausschreiben, sich eintragen, Pflicht erfüllt ja/nein)? (K-04.2) Was ist ein Einsatz (Art, Dauer, bei welchen Anlässen), und was passiert, wenn jemand seinen Einsatz nicht leistet? Laut [Website](https://badibeach.ch/feldreservation-beantragen/) sind pro Feld mindestens vier Einsätze zu leisten, auch bei weniger Spielern. Die Ergänzung zu K-04.2 ist neu (01.12.2026): Davon hängt ab, ob die App die Pflicht nur anzeigt oder durchsetzt. K-04.3 ist beantwortet. | Co-Präsidium, Events | A-FELD-09; Umfang und Datenmodell |
| K-09 | (K-09.1) Wie viel darf die App pro Jahr höchstens kosten (Server, Mailversand; bei MyTCO geschätzt ca. CHF 95–175 pro Jahr)? K-09.2 ist beantwortet. *Kostenfreigabe des Ressorts Finanzen (Projektleiter, 29.11.2026, präzisiert 30.11.2026): bis CHF 2000 für die Entwicklung von myBadibeach. Laufende Kosten der App sind davon getrennt; K-09.1 bleibt dafür offen und blockiert keine Etappe. Das Schliesssystem zahlt der Verein separat.* | Vorstand | N-KOSTEN-01; Hosting, [ADR-004](adr/adr-004-technik-wie-tco-app.md) |
| K-14 | (K-14.3) Wer teilt in der App Felder zu oder korrigiert Reservationen? *Rückmeldung (Kommunikation, 28.11.2026):* Hängt an K-02.1. Eine automatische Zuteilung wäre gut, wenn die App die Vorgaben prüft (Angaben vollständig, Helfereinsätze eingetragen). K-14.1, K-14.2 und K-14.4 sind beantwortet. | Vorstand | A-FELD-02; Rollenmodell |
| K-20 | Das Repo der App ist öffentlich auf GitHub, wie bei MyTCO: Anforderungen, diese Fragen und später der Code sind für alle sichtbar, aber nie Namen oder Daten von Mitgliedern. (K-20.1) Ist der Vorstand einverstanden, dass dort auch das Anforderungsdokument im Wortlaut steht (als Abschrift, ohne Personennamen)? K-20.2 ist erledigt: Das Logo ist freigegeben ([Beantwortet](#beantwortet)), das Teaser-Video bleibt ausserhalb des Repos (Projektleiter, 30.11.2026), die Frage dazu entfällt | Co-Präsidium | [ADR-001](adr/adr-001-repo-oeffentlich.md) |
| K-21 | Zutritt mit dem Handy: (K-21.1) Welches Schliesssystem haben Türe und Materialcontainer heute (Hersteller, Art des Badges), und wer verwaltet die Badges? (K-21.2) Lässt das System zu, dass ein Handy statt des Badges öffnet oder dass die App ein Schloss freigibt? (K-21.3) Was kostet das, einmalig und pro Jahr? (K-21.4) Soll der Zutritt automatisch an der Mitgliedschaft hängen, also freigeschaltet, sobald der Beitrag bezahlt ist, und gesperrt beim Austritt? Wo ist erfasst, wer bezahlt hat (künftig in ClubDesk)? *Stand (Projektleiter, 30.11.2026):* Der Verein sucht gerade einen Anbieter für ein neues Schliesssystem. Was die App vom System braucht (A-ZUTRITT-02 bis -04), geht vor dem Kauf an die zuständige Person; K-21.1 und K-21.2 beantwortet die Beschaffung. Alle Türen bekommen Strom und Internet. Die Kosten des Systems trägt der Verein separat, sie betreffen die App nicht, solange die Funktionen für sie machbar sind; K-21.3 entfällt. *Nachtrag (Projektleiter, 01.12.2026):* Für das bevorzugte System liegt eine Offerte vor. Die drei Punkte A-ZUTRITT-02 bis -04 gingen vor der Bestellung direkt an den Anbieter, mit der Bitte um ein Ja oder Nein pro Punkt. *Antwort (Hersteller Salto über den Händler Secusuisse, 10.12.2026) zum System Salto Homelok:* (1) Über die API lassen sich Personen anlegen und Berechtigungen setzen, «grundsätzlich»; den Zugang zur API beantragt der Entwickler bei Salto, nach einem Onboarding-Call geht der Antrag ans Mutterhaus. (2) Apple Wallet und Google Wallet werden aktuell nicht unterstützt; mit dem Handy öffnet nur die App des Herstellers. (3) Zur Fernöffnung verweist Salto auf die [Anleitung](https://support.saltosystems.com/homelok/user-guide/property-manager/doors/remote-operations/): Sie ist pro Türe und pro Person standardmässig aus; bei der Rolle «Unit Manager» ist sie immer an, Mitglieder dürfen diese Rolle also nicht bekommen. Eine Sperre wirkt laut [Anleitung](https://support.saltosystems.com/homelok/user-guide/keyholder/faqs/general-key-questions/) erst, wenn das Handy wieder online ist. *Noch offen:* ob der Schlüssel nach dem Freischalten über die API ohne Handarbeit des Vereins aufs Handy kommt (von Hand zugewiesen, aktiviert ihn das Mitglied laut [Anleitung](https://support.saltosystems.com/homelok/user-guide/property-manager/users/assign-keys/) über eine E-Mail), ob Mitglieder ihren Zutritt weitergeben können, die Bewilligung und die Dokumentation der API (öffentlich nicht gefunden, 22.12.2026). Den Antrag stellt der Projektleiter erst, wenn er die Offerte gesehen hat (22.12.2026). *Vorgezogen aus Priorität 2 (Projektleiter, 29.11.2026):* Die Funktion ist zentral, und die Antwort entscheidet über die Architektur: Gibt der Hersteller das Schloss über eine Schnittstelle im Internet frei, genügt die Web-App; öffnet es nur über NFC oder Bluetooth, braucht es die Store-App über Capacitor, weil eine Web-App das auf dem iPhone nicht kann; öffnet die App des Herstellers und schaltet unsere App nur über die Schnittstelle frei, genügt die Web-App (so bei Salto Homelok, sofern der Zugang zur API bewilligt wird); kann es beides nicht, wäre ein neues Schloss eine Kostenfrage. Sperrt nur die Etappe *Später* | Co-Präsidium, zuständige Person Schliesssystem | A-ZUTRITT-01 bis -04; entscheidet, ob die Funktion machbar ist und ob die App als Web-App genügt ([ADR-004](adr/adr-004-technik-wie-tco-app.md), [ADR-001 der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/adr/adr-001-web-app-zuerst.md)); Hosting ([ADR-008](adr/adr-008-hosting-infomaniak-mail-google.md), vorgeschlagen, bis der Zutritt ausgearbeitet ist) |
| K-23 | Mitglieder aus ClubDesk: Könnt ihr, sobald ClubDesk läuft, einen Export der Mitglieder schicken, nur mit der Kopfzeile oder mit erfundenen Daten? Daraus sehen wir die Spalten und wie ClubDesk die Arten der Mitgliedschaft nennt (laut Website Aktiv, Aktiv für Jugendliche bis 20, Studierende und Lernende, Passiv). Bestätigt `Annahme K-14.2` und sperrt nicht. Neu (30.11.2026). | Co-Präsidium | #10: Spaltenzuordnung und Mitgliedsart im Abgleich (FR-03, FR-04) |

## Priorität 2 — vor dem Bau des betroffenen Bereichs

Diese Fragen gingen nicht in der ersten Runde hinaus. Sie werden gestellt, bevor ihre Etappe der
[Roadmap](roadmap.md) beginnt ([ADR-006](adr/adr-006-etappen-statt-codesperre.md)): K-19 vor
*Test beim Vorstand*, K-22 vor den ersten echten Einladungen in *Test beim Vorstand*, K-18 und K-24 vor *Spielersuche*, K-05.4 vor *Start für alle Mitglieder*, K-15, K-16 und K-25 vor *Turniere und Open Court*,
K-17 und K-26 vor *Feldreservation*. Seit 01.12.2026 stehen alle in der Tabelle.

| ID | Frage | An wen | Wozu |
|----|-------|--------|------|
| K-05 | (K-05.4) Welchen Zugang bekommen Passivmitglieder: gar keinen oder einen beschränkten? In der App wird es auch Einladungen zur GV und Informationen geben, die nur Mitglieder etwas angehen. Falls beschränkt: Was dürfen Passivmitglieder sehen, und was nicht? *Stellt K-05.3 neu (Projektleiter, 29.11.2026):* Passivmitglieder haben sicher nur einen beschränkten Zugang; ob überhaupt, klärt der Vorstand. `Annahme K-05.4: Passivmitglieder lesen wie bisher angenommen (K-05.3), bis der Vorstand entschieden hat`. K-05.1 und K-05.2 sind beantwortet. | Vorstand | A-ROLLE-01, RR-09, FR-11; #9 (*Ansicht als Passivmitglied*), #13 (Empfänger), Einladung in die App (#8, mit der Mitgliedsart aus #10); Etappe *Start für alle Mitglieder* |
| K-22 | Passt der Text der Einladungs-Mail, mit der die App ein Mitglied einlädt? Entwurf: *Betreff:* myBadibeach ist da. *Text:* Hallo <Rufname oder Vorname>, ab sofort gibt es myBadibeach, die App von Badibeach: <Link>. So meldest du dich an: Gib diese E-Mail-Adresse ein, du bekommst einen Code per Mail. Tipp: Speichere die App auf dem Startbildschirm, dann öffnet sie sich wie eine normale App. Fragen? <Kontakt>. Vorstand Badibeach. `Annahme K-22: Text wie im Entwurf` | Kommunikation | A-MITGLIED-01; Einladung (#8) |
| K-15 | Clubturniere: (K-15.1) Meldet man sich einzeln oder als Team an, und wie gross ist ein Team (z. B. 2er, 4er)? (K-15.2) Gibt es eine Warteliste, wenn ein Clubturnier oder ein Open Court voll ist? (K-15.3) Soll die App nur die An- und Abmeldung führen, oder auch Spielplan und Resultate? (K-15.4) Kostet die Teilnahme etwas, und muss die App das abbilden? K-15.3 und K-15.4 sind neu (01.12.2026). | Turniere, Events | A-TURNIER-02, -04, -05, A-OPENCOURT-05, A-SUCHE-08; Umfang der Etappe *Turniere und Open Court* |
| K-16 | Open Court: (K-16.1) Was ist ein Open-Court-Termin genau (wer leitet, für wen, kostet er etwas)? (K-16.2) Was passiert, wenn die Mindestzahl nicht erreicht ist (Absage, Frist, Benachrichtigung)? | Events, Turniere | A-OPENCOURT-01, -02, -04; [Glossar](glossar.md) |
| K-17 | Feldfreigabe: (K-17.1) Bis wann muss ein Feld freigegeben werden? (K-17.2) Wer ein freigegebenes Feld will: Bekommt es, wer zuerst klickt? (K-17.3) Sollen Mitglieder benachrichtigt werden, wenn ein Feld frei wird (alle, nur Interessierte)? | Zuständige Person Feldreservation | A-FELD-05, -07 |
| K-18 | Spielniveau: (K-18.1) Wie wird das Niveau beschrieben (z. B. Level 1–5, Einsteiger bis Lizenz)? (K-18.2) Legt es jedes Mitglied selbst fest, oder bestimmt es der Verein? | Turniere | A-PROFIL-03, A-SUCHE-02, -04 |
| K-19 | Datenschutz, seit 29.11.2026 in der Tabelle (Runde 2, Blatt *Vorstand*): (K-19.1) Wer ist im Verein Ansprechperson für den Datenschutz (Fragen, Auskunft, Löschen)? (K-19.2) Darf die Datenschutzerklärung auf badibeach.ch um die App ergänzt werden, oder bekommt die App eine eigene? (K-19.3) Dürfen die jüngsten Mitglieder (17) der App selbst zustimmen, ohne ihre Eltern (`Annahme K-07`)? (K-19.4) Wie lange bleiben die Daten eines Mitglieds nach dem Austritt in der App, falls es zurückkommt? Vorschlag: ein Jahr, wie bei MyTCO. (K-19.5) Wie lange bleiben Mitteilungen des Vorstands in der Übersicht und gespeichert? Vorschlag: zwei Saisons. K-19.4 und K-19.5 sind neu (30.11.2026). `Annahme K-19: Test mit erfundenen Daten läuft schon vor K-19; echte Mitglieder kommen erst danach darauf` (Projektleiter, 30.11.2026). | Co-Präsidium (K-19.1, K-19.3 bis K-19.5), Kommunikation (K-19.2) | N-DATENSCHUTZ-01, A-MITGLIED-03, FR-11; Löschfristen im [Datenschutzkonzept](datenschutz.md#löschen) (noch die Fristen von MyTCO, für Mitteilungen keine bis K-19.5); vor der Etappe *Test beim Vorstand* |
| K-24 | Spielersuche: (K-24.1) Ist eine Spielgruppe in der App dieselbe wie die Spielgemeinschaft, die zusammen ein Feld reserviert, oder eine lose Gruppe für spontane Abende? Darf jedes Mitglied beitreten, oder nimmt die Gruppe auf? (K-24.2) Mitspielende für Trainings suchen: Geht es um Trainings des Vereins mit Leitung oder um Trainings, die Mitglieder unter sich abmachen? | Kommunikation | A-SUCHE-06, -07; [Glossar](glossar.md) (*Spielgruppe*, *Spielgemeinschaft*) |
| K-25 | Vereinsanlässe: Sollen weitere Anlässe des Vereins (etwa Saisoneröffnung, GV, Helferessen) mit An- und Abmeldung in die App, oder bleiben sie im Kalender von ClubDesk? | Events | Anlässe mit An- und Abmeldung (mit #7 aus MyTCO kopiert, ruhen bis Etappe 5); Überschneidung mit dem Kalender von ClubDesk ([ADR-003](adr/adr-003-verhaeltnis-zur-tco-app.md#clubdesk)) |
| K-26 | Regeln der Zuteilung, falls die App die Felder zuteilt (K-02.1): (K-26.1) Laut [Website](https://badibeach.ch/feldreservation-beantragen/) gilt «First in / first serves», jeder Antrag nennt drei Wunschzeiten. Soll die App das so übernehmen (wer zuerst beantragt, bekommt seine erste freie Wunschzeit), oder gibt es weitere Regeln, etwa Vorrang für Bisherige? (K-26.2) Darf eine Spielgemeinschaft mehrere Abende pro Woche reservieren, oder gilt eine Obergrenze? (K-26.3) Laut [Feldreservationsplan](https://badibeach.ch/feldreservationsplan/) werden alle gemeldet, die regelmässig auf dem Feld spielen möchten. Müssen sie alle Aktivmitglied sein, und gibt es eine Höchstzahl pro Feld? Laut Website gilt die Reservation von der Saisoneröffnung bis zur GV, eine Antragsfrist nennt sie nicht. Vorschlag: Die zuständige Person legt Saison und Frist in der App fest. Neu (01.12.2026). | Zuständige Person Feldreservation | A-FELD-02 (Bezug zu A-FELD-09 und -11); automatische Zuteilung (K-14.3) |

## Zurückgestellt

Jede «Noch zu klärende Anforderung» aus dem Anforderungsdokument steht hier. Entweder geht sie in
einer Frage oben auf, oder sie verändert die erste Entwicklung nicht: Dann wird sie geklärt, wenn
ihr Bereich gebaut wird, und bis dahin gilt der Vorschlag.

| Frage im Dokument | Abschnitt | Wo sie geklärt wird / Vorschlag |
|-------------------|-----------|---------------------------------|
| Anmeldung einzeln oder als Team? | DOK 2 | K-15.1 |
| Warteliste bei ausgebuchten Veranstaltungen? | DOK 2 | K-15.2 |
| Wer darf Turniere und Open-Court-Termine erstellen und verwalten? | DOK 2 | Beantwortet mit K-14.1: das Ressort Events oder Turniere |
| Automatische Erinnerungen vor den Veranstaltungen? | DOK 2 | Vorschlag: ja, eine Push-Mitteilung am Vortag, abschaltbar (A-TURNIER-06) |
| Wer darf Spielfelder reservieren? | DOK 3 | Aktivmitglieder; Passivmitglieder lesen nur (K-05.3). Wie reserviert wird, klärt K-02.1; ob alle gemeldeten Spieler Aktivmitglied sein müssen, K-26.3 |
| Reservationen selbstständig bearbeiten oder löschen? | DOK 3 | Vorschlag: ergibt sich aus K-02.1. Freigeben darf jedes Mitglied seine eigene Reservation, ändern und löschen nur, wer die Felder zuteilt (K-14.3) |
| Bis wann muss ein Feld freigegeben werden? | DOK 3 | K-17.1 |
| Wie wird verhindert, dass ein Feld doppelt genutzt wird? | DOK 3 | Vorschlag: Die App lässt pro Feld und Zeitfenster nur eine Reservation zu, auch bei der Übernahme (K-17.2) |
| Benachrichtigung bei freigegebenem Feld? | DOK 3 | K-17.3 |
| Wie wird das Spielniveau definiert? | DOK 4.4 | K-18.1 |
| Level selbst festlegen oder durch den Verein? | DOK 4.4 | K-18.2 |
| Suchanfragen für alle Mitglieder sichtbar? | DOK 4.4 | Vorschlag: ja, für alle eingeloggten Mitglieder, nie öffentlich |
| Kontaktaufnahme per Chat, Direktnachricht oder Kontaktdaten? | DOK 4.4 | Beantwortet mit K-13: Telefon und E-Mail aus dem Profil, wenn freigegeben; kein Chat |
| Suchanfragen verschwinden nach dem Spieltermin? | DOK 4.4 | Vorschlag: ja, automatisch am Tag danach |
| Sollen alle Mitglieder Beiträge veröffentlichen können? | DOK 5.2 | Beantwortet mit K-12.2: nur der Vorstand; Mitglieder nutzen Formulare (A-AUSTAUSCH-05) |
| Separate Bereiche für Vorstand und Mitglieder? | DOK 5.2 | Beantwortet mit K-12.3: nein, ein Bereich für die Mitteilungen des Vorstands |
| Kommentarfunktion? | DOK 5.2 | Beantwortet mit K-12.2: keine Kommentare von Mitgliedern |
| Push-Benachrichtigungen für neue Beiträge? | DOK 5.2 | Vorschlag: Push für Mitteilungen des Vorstands; Einträge aus Formularen (z. B. Suche Mitspieler) einzeln abschaltbar |
| Wichtige Informationen dauerhaft anpinnen? | DOK 5.2 | Vorschlag: ja, der Vorstand pinnt an (deckt A-INFO-05) |

## Beantwortet

Antworten aus der Google-Tabelle, sinngemäss und ohne Namen. *Einschätzung* heisst: Die Person hat
für sich geantwortet, gefragt war eine andere Rolle oder der ganze Vorstand. Das gilt, bis jemand
widerspricht.

| ID | Frage | Antwort | Von, am | Folgen |
|----|-------|---------|---------|--------|
| K-01.1 | Welcher Bereich macht heute am meisten Mühe, was kommt zuerst? | Die Reihenfolge spielt keine grosse Rolle; das Projekt kann einfach starten und legt sie selbst fest | Projektleiter, 29.11.2026 | Die erste Etappe wählt der Projektleiter; kein Bereich hat Vorrang |
| K-01.2 | Muss etwas zur Saisoneröffnung 2027 bereit sein? | Kein Termin vorgegeben (mit K-01.1: einfach starten) | Projektleiter, 29.11.2026 | Keine Rückwärtsplanung von einem Termin; der Trigger «Termin» in [ADR-002](adr/adr-002-erst-klaeren-dann-bauen.md) entfällt |
| K-02.2 | Wer teilt die Felder heute zu, und mit welchem Werkzeug? | Die Antworten aus dem Google-Formular werden als Excel exportiert, die Felder danach von Hand eingeteilt | Kommunikation, 28.11.2026 | Die App löst den Export und die Handarbeit ab, keine bestehende Planungstabelle |
| K-03.1 | Gilt eine Reservation für einen festen Wochentag und eine feste Zeit die ganze Saison, oder für einzelne Abende? | Fester Wochentag, ganze Saison | Kommunikation, 28.11.2026 | A-FELD-11; ob auch die Zeit fest ist, klärt K-03.2 |
| K-03.2 | Wie viele Felder gibt es, und in welchen Zeitfenstern wird reserviert? | Wie auf der Website: drei Felder, eines davon das blaue Feld (Feld 1). Montag bis Freitag in festen Zeitfenstern 17:00–18:00, 18:00–19:00, 19:00–20:00 und 20:00–21:30; das blaue Feld nur 20:30–21:30 | Antwort ohne Angabe; Angaben vom Projektleiter aus [Über uns](https://badibeach.ch/ueber-uns/) und dem Reservationsformular der Saison 2026 ([Feldreservationsplan](https://badibeach.ch/feldreservationsplan/)), 29.11.2026 | A-FELD-01, -04, -08, -11; die Zeitfenster sind fest, nicht frei wählbar |
| K-03.3 | Wie werden Felder an Turnier- und Anlasstagen gesperrt? | Sperrtage werden von Hand eingetragen, auch für Anlässe Dritter wie das Kantiturnier. Ganze Anlage oder einzelne Felder: offen (K-03.3 bleibt dafür in Priorität 1) | Kommunikation (Einschätzung; gefragt war die zuständige Person Feldreservation), 28.11.2026 | A-FELD-10 präzisiert |
| K-04.3 | Schuldet, wer ein freigegebenes Feld übernimmt, dafür einen Helfereinsatz? | Nein | ohne Angabe | A-FELD-07: Übernahme ohne Bezug zu den Helfereinsätzen |
| K-05.1 | Wo führt der Verein die Mitgliederliste, und wer pflegt sie? | Google-Tabelle in der gemeinsamen Drive-Ablage, gepflegt vom Co-Präsidium. In den nächsten Wochen führt der Verein die Vereinssoftware ClubDesk ein | Projektleiter, 16.11.2026; ClubDesk bestätigt vom Projektleiter, 29.11.2026 | ClubDesk wird die Hauptliste der Mitglieder; A-MITGLIED-04, [ADR-003](adr/adr-003-verhaeltnis-zur-tco-app.md#clubdesk) |
| K-05.2 | Lässt sich die Liste als Datei ausgeben? | Ja | Projektleiter, 16.11.2026 | Einlesen per CSV wie bei MyTCO möglich |
| K-05.3 | Bekommen Passivmitglieder einen Zugang? | Ja, aber nur zum Lesen | Projektleiter, 16.11.2026 | A-ROLLE-01: Passivmitglieder lesen, reservieren nicht; neu gestellt mit K-05.4 (29.11.2026) |
| K-06 | Kennt der Verein von allen Mitgliedern eine E-Mail-Adresse, die sie lesen? | Ja, von allen. Der Verein kommuniziert heute nur per Mail, der Newsletter wird oft geöffnet. Vorschlag: Beim Eintritt die E-Mail-Adresse als Pflicht ausweisen und im Formular doppelt abfragen | Projektleiter, 16.11.2026; ergänzt von Kommunikation, 28.11.2026 | Login mit Code per E-Mail, ohne Brief. Der Vorschlag betrifft das Eintrittsformular der Website, nicht die App |
| K-07 | Gibt es Mitglieder unter 18 Jahren, und ab welchem Alter? Bekommen sie ein eigenes Konto? | Keine Kinder; die jüngsten Mitglieder sind 17 und älter, alle haben ein Smartphone und eine eigene E-Mail-Adresse. Jedes Mitglied bekommt ein eigenes Konto | Projektleiter, 29.11.2026 | A-MITGLIED-01 erfasst; kein Konto, das ein Elternteil führt (anders als bei MyTCO). `Annahme K-07: 17-Jährige willigen für die App selbst ein`; mit K-19.3 und der Datenschutzerklärung bestätigen |
| K-08 | Muss die App in den App Store und zu Google Play? | Wäre schön, ist aber nicht nötig | Projektleiter, 16.11.2026; Kommunikation stimmt zu, 28.11.2026 | Start als installierbare Web-App, Store später möglich; N-APP-01, [ADR-004](adr/adr-004-technik-wie-tco-app.md) |
| K-09.2 | Wer gibt die Kosten frei? | Das Ressort Finanzen, solange das Budget reicht | Projektleiter, 16.11.2026 | Vor einer Bestellung Finanzen fragen |
| K-10.1 | Darf die App unter einer Adresse von badibeach.ch laufen? | Ja | Projektleiter, 16.11.2026; Kommunikation stimmt zu, 28.11.2026 | `app.badibeach.ch`, keine eigene Domain nötig |
| K-10.2 | Darf die App über das Google Workspace des Vereins Mails senden? | Ja | Projektleiter, 16.11.2026; Kommunikation stimmt zu, 28.11.2026 | Mailversand über Google Workspace ([ADR-004](adr/adr-004-technik-wie-tco-app.md)) |
| K-10.3 | Wer verwaltet Hostpoint und Google Workspace? | Der Projektleiter | Projektleiter, 16.11.2026 | Adresse und Mailversand richtet der Projektleiter selbst ein |
| K-11 | Wäre der Vorstand einverstanden, wenn die App Code oder sogar Server mit MyTCO teilt? | Ja, aber nur den Code, eigener Server (Weg 2 der Liste [Mit MyTCO teilen?](k-11-mytco-teilen.md)) | Vorstand, 29.11.2026 (übermittelt vom Projektleiter) | [ADR-003](adr/adr-003-verhaeltnis-zur-tco-app.md) entschieden: Code teilen, zuerst als Kopie mit Herkunftsvermerk, später als gemeinsamer Baustein; C verworfen |
| K-12.1 | Worüber tauschen sich die Mitglieder heute aus, und soll die App das ersetzen? | Es geht vor allem um die kurzfristige Spielersuche. Die App ersetzt sie mit Formularen, freien Austausch gibt es in der App nicht | Kommunikation, 28.11.2026; entschieden vom Projektleiter, 29.11.2026 | A-AUSTAUSCH-05, Spielersuche (A-SUCHE); eine Befragung der Mitglieder ist dafür nicht nötig |
| K-12.2 | Sollen alle Mitglieder Beiträge veröffentlichen und kommentieren können, oder nur der Vorstand? | Nur der Vorstand schreibt. Mitglieder schreiben keine Beiträge, sie lösen nur über Formulare etwas aus, z. B. «Suche Mitspieler». Die Mail bleibt der offizielle Kanal zum Vorstand; eine Moderation von Beiträgen der Mitglieder ist nicht zu leisten | Kommunikation, 28.11.2026; präzisiert vom Projektleiter, 29.11.2026 | A-AUSTAUSCH-01 bis -03 verworfen, neu A-AUSTAUSCH-05 |
| K-12.3 | Genügt ein Bereich mit Beiträgen und Kommentaren, oder braucht es getrennte Bereiche? | Entfällt: Nur der Vorstand schreibt (K-12.2), es gibt einen Bereich für seine Mitteilungen | Projektleiter, 29.11.2026 | Keine getrennten Bereiche |
| K-13 | Wie kontaktieren sich Mitglieder: Nachrichten in der App, oder Telefon und E-Mail anzeigen? | Telefon und E-Mail anzeigen, wenn das Mitglied es im Profil freigibt; möglichst niederschwellig | Kommunikation, 28.11.2026 | Kein Chat; A-SUCHE-03, A-PROFIL-06 |
| K-14.1 | Wer legt Clubturniere und Open-Court-Termine an? | Das Ressort Events oder das Ressort Turniere | Kommunikation (Einschätzung; gefragt war der Vorstand), 28.11.2026 | A-TURNIER-01, A-ROLLE-02 |
| K-14.2 | Wer pflegt in der App die Mitglieder und ihre Zugänge? | Co-Präsidium bzw. Aktuariat. Gepflegt werden soll nur an einem Ort, eventuell mit einer Schnittstelle zu ClubDesk, die abgleicht | Projektleiter, 16.11.2026 | A-ROLLE-03, A-MITGLIED-04; `Annahme K-14.2: Die App übernimmt die Mitglieder per CSV-Export aus ClubDesk, solange keine Schnittstelle belegt ist` |
| K-14.4 | Reichen die Rollen Mitglied, Vorstand und Administration? | Lieber eine klare Aufgabenverteilung als viele Rollen | Kommunikation (Einschätzung), 28.11.2026 | Die drei Rollen, dazu Lesezugang für Passivmitglieder (K-05.3); keine Rechte pro Ressort |
| K-20.2 | Dürfen das Vereinslogo und das Teaser-Video für den Vorstand im öffentlichen Repo liegen? | Das Logo ja. Das Teaser-Video bleibt ausserhalb des Repos, die Frage dazu entfällt (Projektleiter, 30.11.2026) | Vorstand, 30.11.2026 (übermittelt vom Projektleiter) | Das Emblem des Logos ist das App-Symbol ([UI-Leitbild](ui-leitbild.md#schriftzug-und-app-symbol)) |
