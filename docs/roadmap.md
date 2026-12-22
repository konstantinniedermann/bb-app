[← Übersicht](index.md)

# Roadmap

Etappen der Badibeach-App mit Inhalt, Anforderungen und den Fragen, auf die sie warten. Eine
Etappe beginnt, wenn ihre Fragen beantwortet sind ([ADR-006](adr/adr-006-etappen-statt-codesperre.md)).
Die Reihenfolge legt der Projektleiter fest (K-01.1); einen Termin gibt der Verein nicht vor
(K-01.2). Was aus MyTCO kommt, steht im Einzelnen in der [Übernahme aus MyTCO](uebernahme-mytco.md).

**Stand 29.11.2026:** Etappe *Fundament* läuft. Mit #7 ist alles Gemeinsame der tco-app in
einem Schritt kopiert (Stand `45086c3`), auch Code späterer Etappen, der bis zu seiner Etappe
ruht; die übrigen Issues passen das Kopierte an (siehe [unten](#fundament-issues)). Jede Etappe
ist ein Milestone auf GitHub.

```mermaid
flowchart LR
  F[1 Fundament] --> T[2 Test beim Vorstand]
  T --> S[3 Spielersuche]
  S --> A[4 Start für alle Mitglieder]
  A --> O[5 Turniere und Open Court]
  O --> R[6 Feldreservation]
  K19([K-19 Datenschutz]) -.-> T
  K18([K-18 und K-24 Spielersuche]) -.-> S
  K054([K-05.4 Passivmitglieder]) -.-> A
  K1516([K-15, K-16 und K-25]) -.-> O
  KFeld([K-02.1, K-03.3, K-04, K-14.3, K-17, K-26]) -.-> R
```

## Etappen

| Etappe | Inhalt | Anforderungen | Aus MyTCO | Wartet auf |
|--------|--------|---------------|-----------|------------|
| **1 Fundament** | Gerüst mit CI; Login per Code an die E-Mail; Rollen Mitglied, Vorstand, Administration; Mitglieder mit ClubDesk abgleichen; Änderungen melden (*Für ClubDesk*); Mitteilungen des Vorstands mit Übersicht, Anheften und Push. Nachgewiesen lokal mit Tests, E2E und Screenshots, ohne Server | A-MITGLIED-01 bis -05, A-ROLLE-01 bis -04, A-INFO-01 bis -06, A-AUSTAUSCH-04, A-PROFIL-01, -02, N-APP-01, -02, N-VERWALTUNG-01, N-BEDIENUNG-01 | Alles Gemeinsame in #7 kopiert, angepasst in #8 bis #13: Gerüst, Login, Sitzung, Rechteprüfung, Push, Versand von Mitteilungen, Liste *Für Fairgate*; neu sind der Abgleich mit ClubDesk und die Übersicht der Mitteilungen | — |
| **2 Test beim Vorstand** | Server und Test-Umgebung, `app.badibeach.ch`, Mailversand über Google Workspace, Datenschutzerklärung, Löschfristen und Auskunft, Hilfe beim Start, freiwilliger Passkey. Der Vorstand und eine Handvoll weiterer Mitglieder testen auf dem Handy | N-DATENSCHUTZ-01, N-KOSTEN-01, N-BETRIEB-01 | Auslieferung und Sicherung, Zeitgeber für Löschfristen, Auskunft, Datenschutzerklärung, Hilfe, Passkey; schon mit #7 kopiert, hier in Betrieb genommen und angepasst | K-19. `Annahme K-19: Test mit erfundenen Daten läuft schon vor K-19; echte Mitglieder kommen erst danach darauf` (Projektleiter, 30.11.2026); Ausnahme: Vorstand auf Test (unter der Tabelle, [Datenschutzkonzept](datenschutz.md#test-beim-vorstand)). Vor den ersten echten Einladungen K-22 (Text der Einladung; sperrt nicht). Entwicklung freigegeben bis CHF 2000, laufende Kosten getrennt davon (K-09.1 bleibt offen, ohne zu sperren) |
| **3 Spielersuche** | Profil mit Niveau, Präferenzen, Verfügbarkeit und freigegebenen Kontaktdaten; Suchanfragen für Aushilfe, spontanes Spielen und Training; Push an Passende; Spielgruppen | A-SUCHE-01 bis -07, -09, A-PROFIL-03 bis -06, A-AUSTAUSCH-05 | Push und Themen; die Suche selbst ist neu | K-18, K-24 |
| **4 Start für alle Mitglieder** | Alle Mitglieder bekommen Zugang. Vorher gibt es mit der Spielersuche einen Grund, die App zu installieren | A-MITGLIED-01 (für alle) | Ablauf des Pilots und der Testgruppe als Vorbild | Etappe 3, K-05.4 (Zugang der Passivmitglieder) |
| **5 Turniere und Open Court** | Clubturniere und Open-Court-Termine ausschreiben, An- und Abmeldung, Plätze und Mindestzahl, Erinnerung; Spielpartner für Turniere. Prüfen, was der Kalender von ClubDesk schon abdeckt | A-TURNIER-01 bis -06, A-OPENCOURT-01 bis -05, A-SUCHE-08 | Anlässe mit An- und Abmeldung (schon mit #7 kopiert); Turnier und Partner-Anfrage der Clubmeisterschaft als Vorbild (nicht kopiert) | K-15, K-16, K-25 |
| **6 Feldreservation** | Felder reservieren und zuteilen, Belegungsplan, Freigabe und Übernahme, Sperrtage, eventuell Helfereinsätze | A-FELD-01 bis -11 | — (neu) | K-02.1, K-03.3, K-04, K-14.3, K-17, K-26 |
| Später | Türe und Materialcontainer mit dem Handy, Helfereinsätze (falls nicht in Etappe 6), Eintrag in den App Stores | A-ZUTRITT-01 bis -04, A-FELD-09 | Store-App über Capacitor ([ADR-001 der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/adr/adr-001-web-app-zuerst.md)) | K-21, K-04 |

Der Zutritt mit dem Handy ist zentral, steht aber am Schluss, weil er am Schliesssystem hängt.
Der Verein beschafft ein neues Schliesssystem; was die App davon braucht, ging vor dem Kauf an den
Anbieter. Seine Antwort zu Salto Homelok (10.12.2026, K-21): Freischalten und Sperren über eine
Schnittstelle ist grundsätzlich möglich, der Zugang dazu muss beantragt werden (A-ZUTRITT-02).
Mitglieder öffnen mit der App des Herstellers, nicht mit einem Schlüssel im Wallet (A-ZUTRITT-03);
die Fernöffnung ist pro Person einstellbar (A-ZUTRITT-04). Bestätigt sich das, genügt für den
Zutritt die Web-App. Offen sind die Bestellung, die Bewilligung der Schnittstelle und die Punkte in
K-21, vor allem ob das Freischalten ohne Handarbeit geht.

Verworfen und in keiner Etappe: A-AUSTAUSCH-01 bis -03 (nur der Vorstand schreibt, K-12.2).

**Vorstand auf Test vor K-19** (Entscheid Projektleiter, 30.11.2026): Abweichend von der Annahme
zu K-19 testen Vorstandsmitglieder auf Test schon jetzt als sie selbst, mit echtem Namen und
ihrer Adresse `@badibeach.ch`. Nur an diese Domain gehen auf Test echte Mails, über Google
Workspace ([Datenschutzkonzept](datenschutz.md#test-beim-vorstand),
[ADR-008](adr/adr-008-hosting-infomaniak-mail-google.md)). Alle übrigen Mitglieder kommen erst
nach K-19 auf die App.

## Fundament: Issues

Im Milestone *Fundament*. #7 kopiert die tco-app; #8 bis #13 passen je einen Baustein des
Kopierten an Badibeach an ([Übernahme aus MyTCO](uebernahme-mytco.md)). Fachliche Regeln:
[Fachmodell](fachmodell.md), Rollen: [Rollen und Rechte](rollen-und-rechte.md).

| Issue | Titel | Inhalt | Blocked by | Verwandt |
|---|-------|--------|------------|----------|
| #7 | Gerüst als Kopie der tco-app | Alles Gemeinsame der tco-app in einem Schritt kopiert (Stand `45086c3`), ohne Interclub, CM, Turnierverwaltung, Gespräch und Brief; Namen, Ports und Design von Badibeach; Prüfungen, Hooks und CI; Bauregeln in der `CLAUDE.md`; Herkunft auf der Übernahme-Seite | — | ADR-003, ADR-004, ADR-006 |
| #8 | Login per Code an die E-Mail | Anpassen: Einladungs-Mail mit Link zur App (der Brief ist schon mit #7 weg); Verhalten nach FR-02 von Badibeach | #7 | — |
| #9 | Rollen, Rechte und Zugang zur Verwaltung | Anpassen: Rollen *Vorstand* und *Administration* statt der Rollen von MyTCO, *Ansicht als …* mit Mitglied und Vorstand; erste Administration | #8 | — |
| #10 | Mitglieder mit ClubDesk abgleichen | Neu auf Grundlage des kopierten *Einlesen*: CSV hochladen, Vorschau neu / geändert / fehlt, bestätigen; Austritt und Wiedereintritt; Spalten nach `Annahme K-14.2`. Dazu Felder auf Badibeach kürzen, Mitgliedsart mit *Ansicht als Passivmitglied* und RR-09 (Passivmitglieder schreiben nur Eigenes); ob Passivmitglieder in der Liste *Einladungen* stehen, nach K-05.4 | #9 | Issue #4 (Schnittstelle von ClubDesk) |
| #12 | Änderungen melden (*Für ClubDesk*) | Anpassen: Liste *Für ClubDesk* statt *Für Fairgate*, Adresse wird nicht gespeichert; der Abgleich überschreibt Offenes nicht | #10, #11 | — |
| #11 | Push einschalten und Profil | Anpassen: Profil ohne Telefon, Adresse, Lizenznummer, Klassierung, Geschlecht, Jahrgang; Benachrichtigungen nur zu *Mitteilungen des Vorstands* | #8 | — |
| #13 | Mitteilungen des Vorstands | Anpassen: Absender Vorstand, Empfänger alle aktiven Mitglieder; neu die Übersicht aktuell und vergangen mit Anheften | #9, #11 | — |

Vor *Test beim Vorstand* müssen die Felder von MyTCO, die Badibeach nicht führt (Adresse,
Klassierung, Lizenz), aus Schema und Oberfläche verschwunden sein.

## Vorerst nicht dabei

Chat oder Beiträge von Mitgliedern (K-12.2, K-13), eine Schnittstelle zu ClubDesk, solange keine
belegt ist (`Annahme K-14.2`), ein gemeinsamer Baustein mit MyTCO vor dem Live beider Apps
([ADR-003](adr/adr-003-verhaeltnis-zur-tco-app.md)), eine App für beide Vereine.
