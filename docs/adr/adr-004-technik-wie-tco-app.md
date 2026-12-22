[← ADR-Index](adr-index.md)

# ADR-004: Die Badibeach-App nutzt dieselbe Technik wie MyTCO

**Status:** Entschieden (29.11.2026) · **Datum:** 2026-11-16

## Kontext

Die Anforderungen gleichen denen von MyTCO: Nutzung auf iOS und Android (N-APP-01), Push
(N-APP-02), Verwaltung durch den Vorstand (N-VERWALTUNG-01), kleines Budget (N-KOSTEN-01),
ehrenamtlicher Betrieb mit Übergabe (N-BETRIEB-01). Für MyTCO sind die Technik-Fragen mit
Begründung entschieden. Jede Option aus [ADR-003](adr-003-verhaeltnis-zur-tco-app.md) ausser D
setzt dieselbe Technik voraus.

## Optionen

| Option | Dafür | Dagegen |
|--------|-------|---------|
| A: Technik von MyTCO übernehmen | Begründung liegt vor, der Code ist gebaut und lokal nachgewiesen (Betriebserfahrung fehlt noch, MyTCO ist nicht live); Voraussetzung für Kopie, Kern oder gemeinsame App; ein Projektleiter, ein Stack | Was bei MyTCO auf den TCO zugeschnitten ist, passt nicht automatisch (Brief, Hosting) |
| B: eigene Technik wählen | Freie Wahl | Schliesst die Übernahme aus MyTCO praktisch aus; zwei Stacks für einen ehrenamtlichen Projektleiter |

## Entscheidung

**Die Badibeach-App übernimmt die Technik-Entscheide von MyTCO (A), soweit nicht unten anders
vermerkt.** Entschieden zusammen mit [ADR-003](adr-003-verhaeltnis-zur-tco-app.md) am 29.11.2026, Entscheid des Projektleiters.

| Thema | Übernommen aus MyTCO | Was bei Badibeach anders ist |
|-------|---------------------|------------------------------|
| App-Form | Installierbare Web-App mit Web Push, Store-App über Capacitor bei Bedarf ([ADR-001 der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/adr/adr-001-web-app-zuerst.md)) | Gleich: eine Web-App genügt, Store später möglich (K-08) |
| Sprache, Framework, Datenbank | TypeScript, SvelteKit, PostgreSQL, Drizzle ([ADR-002 der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/adr/adr-002-sveltekit-postgresql.md)) | — |
| Login | Einmal-Code ohne Passwort, Sitzung in einer Tabelle ([ADR-004 der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/adr/adr-004-login-einmal-code.md)), freiwilliger Passkey ([ADR-005 der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/adr/adr-005-passkey-simplewebauthn.md)) | Start per E-Mail statt per Brief, weil der Verein alle E-Mail-Adressen kennt (K-06). Der Passkey kommt mit der Etappe *Test beim Vorstand*, weil er HTTPS braucht ([Roadmap](../roadmap.md)) |
| Hosting | MyTCO: eigener Server in der Schweiz bei Infomaniak ([ADR-003 der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/adr/adr-003-hosting-infomaniak-vps.md)) | Eigener Server ([ADR-003](adr-003-verhaeltnis-zur-tco-app.md), Weg 2). Anbieter und Grösse werden vor der Etappe *Test beim Vorstand* entschieden, Vorschlag: Infomaniak VPS Lite ([ADR-008](adr-008-hosting-infomaniak-mail-google.md)), auf dem die Etappe aufbaut; der Server läuft, vorerst nur mit Test; Kostenfreigabe des Ressorts Finanzen (Projektleiter, 29.11.2026, präzisiert 30.11.2026): bis CHF 2000 für die Entwicklung, laufende Kosten getrennt davon (K-09.1) |
| Mailversand | MyTCO: Postfach des Vereins oder Scaleway (EU) | Versand über das Google Workspace des Vereins, von einer Adresse @badibeach.ch (K-10.2), Vorschlag: SMTP-Relay ([ADR-008](adr-008-hosting-infomaniak-mail-google.md)) |
| Mitgliederliste | MyTCO führt eine eigene Liste ([ADR-006 der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/adr/adr-006-eigenstaendig-ohne-fairgate.md)) | Die Hauptliste führt ClubDesk (K-05.1); die App liest sie ein (`Annahme K-14.2`: per CSV-Export, [ADR-003](adr-003-verhaeltnis-zur-tco-app.md#clubdesk)) |

## Konsequenzen

- Die Bauregeln der tco-app gelten auch hier; sie stehen in der `CLAUDE.md`.
- Kosten für den eigenen Server wie bei MyTCO, ca. CHF 95–175 pro Jahr (Schätzung der tco-app),
  ab der Etappe *Test beim Vorstand*.

## Reevaluations-Trigger

- Der Verein verlangt doch eine Store-App von Anfang an (heute: nicht nötig, K-08).
- Das Schloss von Türe und Materialcontainer öffnet nur über NFC oder Bluetooth (K-21): Eine
  Web-App kann das auf dem iPhone nicht, der Zutritt mit dem Handy (A-ZUTRITT-01) bräuchte die
  Store-App über Capacitor. Beim bevorzugten System Salto Homelok braucht es sie dafür nicht:
  Dort öffnet die App des Herstellers (Antwort vom 10.12.2026, K-21).
- Ein Bereich lässt sich mit der Technik von MyTCO nicht sinnvoll bauen (Begründung nach der
  Dauerregel «Übernahme aus MyTCO» in der `CLAUDE.md`).
