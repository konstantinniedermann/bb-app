[← Übersicht](index.md)

# Roadmap

Etappen der Badibeach-App mit Inhalt, Anforderungen und den Fragen, auf die sie warten. Eine
Etappe beginnt, wenn ihre Fragen beantwortet sind ([ADR-006](adr/adr-006-etappen-statt-codesperre.md)).
Die Reihenfolge legt der Projektleiter fest (K-01.1); einen Termin gibt der Verein nicht vor
(K-01.2). Was aus MyTCO kommt, steht im Einzelnen in der [Übernahme aus MyTCO](uebernahme-mytco.md).

**Stand 29.11.2026:** Etappe *Fundament* ist geplant, die Issues sind ein Vorschlag (siehe
[unten](#fundament-issues-vorschlag)).

```mermaid
flowchart LR
  F[1 Fundament] --> T[2 Test beim Vorstand]
  T --> S[3 Spielersuche]
  S --> A[4 Start für alle Mitglieder]
  A --> O[5 Turniere und Open Court]
  O --> R[6 Feldreservation]
  K091([K-09.1 Budget]) -.-> T
  K19([K-19 Datenschutz]) -.-> T
  K18([K-18 Spielniveau]) -.-> S
  K1516([K-15 und K-16]) -.-> O
  KFeld([K-02.1, K-03.3, K-04, K-14.3, K-17]) -.-> R
```

## Etappen

| Etappe | Inhalt | Anforderungen | Aus MyTCO | Wartet auf |
|--------|--------|---------------|-----------|------------|
| **1 Fundament** | Gerüst mit CI; Login per Code an die E-Mail; Rollen Mitglied, Vorstand, Administration; Mitglieder mit ClubDesk abgleichen; Änderungen melden (*Für ClubDesk*); Mitteilungen des Vorstands mit Übersicht, Anheften und Push. Nachgewiesen lokal mit Tests, E2E und Screenshots, ohne Server | A-MITGLIED-01 bis -05, A-ROLLE-01 bis -04, A-INFO-01 bis -06, A-AUSTAUSCH-04, A-PROFIL-01, -02, N-APP-01, -02, N-VERWALTUNG-01, N-BEDIENUNG-01 | Gerüst, Login, Sitzung, Rechteprüfung, Push, Versand von Mitteilungen, Liste *Für Fairgate* (kopiert und angepasst); neu sind der Abgleich mit ClubDesk und die Übersicht der Mitteilungen | — |
| **2 Test beim Vorstand** | Server und Test-Umgebung, `app.badibeach.ch`, Mailversand über Google Workspace, Datenschutzerklärung, Löschfristen und Auskunft, Hilfe beim Start, freiwilliger Passkey. Der Vorstand und eine Handvoll weiterer Mitglieder testen auf dem Handy | N-DATENSCHUTZ-01, N-KOSTEN-01, N-BETRIEB-01 | Auslieferung und Sicherung, Zeitgeber für Löschfristen, Auskunft, Datenschutzerklärung, Hilfe, Passkey | K-09.1, K-19 |
| **3 Spielersuche** | Profil mit Niveau, Präferenzen, Verfügbarkeit und freigegebenen Kontaktdaten; Suchanfragen für Aushilfe, spontanes Spielen und Training; Push an Passende; Spielgruppen | A-SUCHE-01 bis -07, -09, A-PROFIL-03 bis -06, A-AUSTAUSCH-05 | Push und Themen; die Suche selbst ist neu | K-18 |
| **4 Start für alle Mitglieder** | Alle Mitglieder bekommen Zugang. Vorher gibt es mit der Spielersuche einen Grund, die App zu installieren | A-MITGLIED-01 (für alle) | Ablauf des Pilots und der Testgruppe als Vorbild | Etappe 3 |
| **5 Turniere und Open Court** | Clubturniere und Open-Court-Termine ausschreiben, An- und Abmeldung, Plätze und Mindestzahl, Erinnerung; Spielpartner für Turniere. Prüfen, was der Kalender von ClubDesk schon abdeckt | A-TURNIER-01 bis -06, A-OPENCOURT-01 bis -05, A-SUCHE-08 | Anlässe mit An- und Abmeldung; Turnier und Partner-Anfrage der Clubmeisterschaft als Vorbild | K-15, K-16 |
| **6 Feldreservation** | Felder reservieren und zuteilen, Belegungsplan, Freigabe und Übernahme, Sperrtage, eventuell Helfereinsätze | A-FELD-01 bis -11 | — (neu) | K-02.1, K-03.3, K-04, K-14.3, K-17 |
| Später | Türe und Materialcontainer mit dem Handy, Helfereinsätze (falls nicht in Etappe 6), Eintrag in den App Stores | A-ZUTRITT-01, A-FELD-09 | Store-App über Capacitor ([ADR-001 der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/adr/adr-001-web-app-zuerst.md)) | K-21, K-04 |

Verworfen und in keiner Etappe: A-AUSTAUSCH-01 bis -03 (nur der Vorstand schreibt, K-12.2).

## Fundament: Issues (Vorschlag)

Ein Issue je Baustein, im Milestone *Fundament*; `F1` bis `F7` sind Arbeitsnummern bis zum Anlegen. Angelegt werden sie erst nach dem Ok des
Projektleiters. Fachliche Regeln: [Fachmodell](fachmodell.md), Rollen:
[Rollen und Rechte](rollen-und-rechte.md).

| Nr. | Issue | Inhalt | Blocked by | Verwandt |
|---|-------|--------|------------|----------|
| F1 | Gerüst als Kopie der tco-app | SvelteKit, Drizzle, PostgreSQL, Make, Hooks, CI, Bauregeln, Design mit Farben von Badibeach, Testdaten; Bauregeln in die `CLAUDE.md`; *Kopiert von* in der Übernahme-Seite | — | ADR-003, ADR-004 |
| F2 | Login per Code an die E-Mail | Code anfordern und einlösen, Sitzung je Gerät, Bremse gegen Fehlversuche, Mailversand lokal über Mailpit; ohne Brief-Code | F1 | — |
| F3 | Rollen, Rechte und Zugang zur Verwaltung | Rollen Vorstand und Administration, Rechteprüfung im Server, Bestätigung der Verwaltung per Code, Rollen vergeben, *Ansicht als …*, erste Administration per Befehl, Passivmitglieder nur lesen | F2 | — |
| F4 | Mitglieder mit ClubDesk abgleichen | CSV hochladen, Vorschau neu / geändert / fehlt, bestätigen; Austritt und Wiedereintritt; Änderungsverlauf; Spalten nach `Annahme K-14.2` | F3 | Issue #4 (Schnittstelle von ClubDesk) |
| F5 | Änderungen melden (*Für ClubDesk*) | Mitglied meldet neue Adresse, Telefon usw.; E-Mail sofort nach zwei Codes; Liste *Für ClubDesk* für die Administration; der Abgleich überschreibt Offenes nicht | F4, F6 | — |
| F6 | Push einschalten und Profil | Push je Gerät ein- und ausschalten, Rufname, Benachrichtigungen | F2 | — |
| F7 | Mitteilungen des Vorstands | Schreiben, bearbeiten, anheften; Übersicht aktuell und vergangen für alle Mitglieder; Versand wahlweise mit Push oder E-Mail | F3, F6 | — |

## Vorerst nicht dabei

Chat oder Beiträge von Mitgliedern (K-12.2, K-13), eine Schnittstelle zu ClubDesk, solange keine
belegt ist (`Annahme K-14.2`), ein gemeinsamer Baustein mit MyTCO vor dem Live beider Apps
([ADR-003](adr/adr-003-verhaeltnis-zur-tco-app.md)), eine App für beide Vereine.
