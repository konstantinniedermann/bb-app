[← ADR-Index](adr-index.md)

# ADR-008: Die Badibeach-App läuft auf einem eigenen Server bei Infomaniak und versendet ihre Mails über Google Workspace

**Status:** Vorgeschlagen · **Datum:** 2026-11-29

## Kontext

[ADR-004](adr-004-technik-wie-tco-app.md) verlangt, Anbieter und Grösse des Servers vor der
Etappe *Test beim Vorstand* zu entscheiden ([Roadmap](../roadmap.md)). Randbedingungen:

- **Technik:** Node-Server mit PostgreSQL ([ADR-004](adr-004-technik-wie-tco-app.md)). Der
  Betriebsordner `betrieb/` ist aus MyTCO kopiert und auf einen eigenen Server bei Infomaniak
  zugeschnitten: Firewall von Infomaniak, Caddy mit automatischem HTTPS, Sicherung mit restic, auf
  Test ein Mail-Fänger ([Übernahme aus MyTCO](../uebernahme-mytco.md)).
- **Datenschutz:** Server, Datenbank, Backups und Mailversand in der Schweiz oder EU/EWR (DS-01),
  Vertrag zur Auftragsbearbeitung (DS-02), Logs ohne Inhalte und Löschfristen (DS-06)
  ([Datenschutzkonzept](../datenschutz.md#vorgaben-für-technik-und-hosting)).
- **Kosten:** Freigabe des Ressorts Finanzen bis CHF 2000 für die Entwicklung. Laufende Kosten wie
  Hosting sind davon getrennt (K-09.1, N-KOSTEN-01).
- **Betrieb:** ehrenamtlich, übergebbar an eine Nachfolge (N-BETRIEB-01).
- **Adresse und Mail:** Die App läuft unter `app.badibeach.ch` (K-10.1) und versendet über das
  Google Workspace des Vereins (K-10.2). Hostpoint (Domain) und Google Workspace verwaltet der
  Projektleiter (K-10.3).
- **Offen: Zutritt mit dem Handy** (A-ZUTRITT-01, K-21). Ob und wie die App Türe und
  Materialcontainer öffnet, ist noch nicht ausgearbeitet. Das kann die Wahl des Servers
  verändern:
  - Hängt das Öffnen der Türe am Server, sperrt ein Ausfall die Mitglieder aus. Ein Server ohne
    SLA und ohne Snapshots (VPS Lite) reicht dann vielleicht nicht.
  - Das Schliesssystem bringt vielleicht eine eigene Cloud oder ein Gerät vor Ort mit, das mit dem
    Server sprechen muss (Netz, feste Adresse, Schnittstelle des Herstellers).
  - Ein Zutrittsprotokoll sind neue Personendaten, eventuell beim Hersteller ausserhalb CH/EU
    (DS-01).
  - Das Schliesssystem und seine Kosten trägt der Verein separat, nicht die App. Alle Türen
    bekommen Strom und Internet (Projektleiter, 30.11.2026).
  - Stand 22.12.2026: Beim bevorzugten System Salto Homelok öffnen Mitglieder mit der App des
    Herstellers; unsere App würde über dessen Schnittstelle nur freischalten und sperren (K-21).
    Das Öffnen hinge damit nicht an unserem Server. Bestellung und Zugang zur Schnittstelle
    stehen aus, die ADR bleibt ein Vorschlag.

Darum bleibt diese ADR ein Vorschlag, bis der Zutritt ausgearbeitet ist. Die Etappe *Test beim
Vorstand* wartet nicht darauf: Sie baut auf dem Vorschlag auf (Projektleiter, 29.11.2026), und
der Zutritt bestätigt oder ändert ihn später.

Wie bei MyTCO verweist diese ADR auf deren Entscheid
([ADR-003 der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/adr/adr-003-hosting-infomaniak-vps.md))
und hält nur fest, was bei Badibeach anders ist.

**Legende:** **B·n** = belegt mit Quelle n · **S** = Schätzung · **V** = Vermutung.

## Optionen

**Server**

| Option | CHF/Jahr | Dafür | Dagegen |
|--------|----------|-------|---------|
| **A · Eigener Server bei Infomaniak** — VPS Lite 2 vCPU / 4 GB in einer eigenen Infomaniak-Organisation für Badibeach, wie MyTCO | ca. 113–153 (S) | `betrieb/` passt ohne Umbau; Schweizer Firma und Rechenzentrum, DPA vorhanden (B·1, B·2); getrennt von MyTCO, übergebbar; dieselben Container laufen bei jedem Hoster | Updates und Sicherung in eigener Verantwortung; keine Snapshots, kein SLA (B·8) |
| B · Mit auf dem Server von MyTCO | fast 0 (S) | Kein zweiter Server zu pflegen | Zwei Vereine auf einem Server: Ein Ausfall oder eine Panne trifft beide; Kosten, Vertrag zur Auftragsbearbeitung und Übergabe lassen sich nicht nach Verein trennen |
| C · Hostpoint, wo die Domain liegt | — | Bestehende Kundenbeziehung des Vereins | Kein PostgreSQL im Angebot; Node.js nur auf Managed Flex Servern ab Grösse M (B·3, B·4) |
| D · Andere Anbieter aus der tco-app (Scaleway, Render, fly.io, Exoscale) | ca. 130–650 (S, aus der tco-app) | Kaum Betrieb | Bei MyTCO verworfen: teurer, EU statt CH oder US-Firma ([ADR-003 der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/adr/adr-003-hosting-infomaniak-vps.md), Optionen B, C, F); `betrieb/` müsste umgebaut werden |

**Mailversand**

| Option | Dafür | Dagegen |
|--------|-------|---------|
| **a · Google Workspace des Vereins**, über den SMTP-Relay von Google | Vom Verein so gewollt (K-10.2); Absender @badibeach.ch ohne neuen Dienst; MX, SPF und ein DKIM-Schlüssel der Domain sind schon für Google eingetragen (B·10), bei Hostpoint ist für die Mails nichts zu ändern | Google LLC ist eine US-Firma: DS-01 hält das nicht ein und braucht eine Ausnahme. Gesetzlich zulässig, weil Google nach dem Swiss-US Data Privacy Framework zertifiziert ist, das der Bundesrat seit 15.09.2024 als angemessen anerkennt (B·5, B·9) |
| b · Versanddienst in CH/EU (Infomaniak, Scaleway) | DS-01 ohne Ausnahme | Neuer Dienst und neues Konto; der Absender @badibeach.ch braucht zusätzliche DNS-Einträge bei Hostpoint |

## Entscheidung

**Vorgeschlagen: Die Badibeach-App läuft auf einem Infomaniak VPS Lite 2 vCPU / 4 GB in einer
eigenen Infomaniak-Organisation für Badibeach, mit App, PostgreSQL und Caddy als
Docker-Container wie MyTCO. Mails versendet sie über den SMTP-Relay des Google Workspace des
Vereins, mit einer dokumentierten Ausnahme von DS-01.** Entschieden wird, wenn der Zutritt
(A-ZUTRITT-01, K-21) ausgearbeitet ist und den Vorschlag bestätigt oder ändert. Bis dahin baut
die Etappe *Test beim Vorstand* auf dem Vorschlag auf.

**Stand 01.12.2026:** Der Server läuft nach diesem Vorschlag, vorerst nur mit Test. Der Speicher
für die Sicherung steht (Infomaniak Object Storage, Region `gva2`, Schweiz) und ist mit einer
Probesicherung von Test belegt; die nächtliche Sicherung und Live fehlen noch
([Erstaufbau](../../betrieb/README.md#erstaufbau)).

Begründung:

- **Vom Projektleiter gewählt** (Server A, Mail a, 29.11.2026), mit dem Vorbehalt Zutritt.
- **Übernahme statt Neubau:** Der kopierte Betriebsordner läuft so, wie er ist. Abweichungen von
  MyTCO gibt es nur bei Namen, Adressen und Mail.
- **Eigener Server statt Mitlaufen bei MyTCO:** Zwei Vereine mit eigenen Daten, eigenen Kosten
  und eigener Nachfolge bleiben getrennt (N-BETRIEB-01). Gegenüber Option B kostet das rund
  CHF 100 pro Jahr mehr.
- **Mail über Google:** Der Verein arbeitet ohnehin mit Google Workspace; ein weiterer Dienst mit
  eigenem Konto und eigenem Vertrag fällt weg. Die Ausnahme von DS-01 ist gesetzlich gedeckt
  (B·5, B·6, B·9).

**Betrieb in Grundzügen** (was bei MyTCO gleich ist, steht in der
[ADR-003 der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/adr/adr-003-hosting-infomaniak-vps.md)
und in [`betrieb/README.md`](../../betrieb/README.md)):

| Thema | Vorschlag |
|-------|-----------|
| Server | Infomaniak VPS Lite 2 vCPU / 4 GB (B·1), Linux mit automatischen Sicherheits-Updates (eingerichtet von `betrieb/`) |
| Konto | Eigene Infomaniak-Organisation für Badibeach, vorerst auf den Projektleiter; die Kosten trägt der Verein. Umzug auf den Verein ohne Neuaufbau, wie bei MyTCO |
| Adressen | `app.badibeach.ch` (Live) und `test.app.badibeach.ch` (Test), je ein A-Eintrag bei Hostpoint auf die feste IPv4-Adresse des Servers; AAAA nur, wenn der Server über IPv6 erreichbar ist, sonst erreichen Geräte, die zuerst IPv6 versuchen, die App nicht, und das Zertifikat kann scheitern (V). HTTPS holt Caddy selbst. Die Domain hat einen Wildcard-Eintrag `*.badibeach.ch` auf das Webhosting von Hostpoint (B·10): Bis die zwei Einträge stehen, zeigen beide Adressen dorthin; die eigenen Einträge gehen ihm vor, er selbst bleibt. Website, MX, SPF, DKIM und DMARC bleiben unverändert |
| Mail Live | `smtp-relay.gmail.com`, Port 587 mit TLS. Der Relay nimmt nur Mails von der festen Adresse des Servers an, auf dem Server liegt kein Passwort. Absender `app@badibeach.ch`. Jede Mail geht an genau einen Empfänger (DS-05) |
| Mail Test | Mails an `@badibeach.ch` gehen über denselben Relay echt hinaus, mit `[Test]` im Betreff, damit der Vorstand mit seinen Adressen des Vereins testet; alle anderen fängt der Mail-Fänger auf dem Server ab (Entscheid Projektleiter, 30.11.2026, [Betrieb](../../betrieb/README.md#mails-auf-test)) |
| Sicherung | Wie MyTCO: nächtlich verschlüsselt mit restic auf Infomaniak Object Storage (Schweiz), 30 Tage (DS-06) |

**Bei der Inbetriebnahme zu klären** (ohne Einfluss auf die Wahl):

- Wie viele Mails der Relay pro Tag zulässt. Google nennt dafür eine eigene Grenze, die hier noch
  nicht belegt ist (B·7). Beim gewöhnlichen Versand sind es 3000 externe Empfänger pro Tag (B·7);
  das reicht für den Verein (S).
- Ob der Relay die Sammelverbindungen der Mitteilungen annimmt (mehrere Mails pro Verbindung;
  Google nennt höchstens 100 Empfänger pro Verbindung, V).
- Ob `app@badibeach.ch` ein Postfach, eine Gruppe oder nur ein Absender ohne Postfach wird, und
  wohin Antworten gehen.
- Ob Google mit dem veröffentlichten DKIM-Schlüssel (Selektor `google`, B·10) auch signiert:
  in der Google Admin Console unter *Gmail → E-Mails authentifizieren* prüfen. SPF erlaubt
  Google schon (`include:_spf.google.com`), DMARC steht auf `p=quarantine` (B·10); ohne gültige
  Signatur und ohne passendes SPF landen Mails der App im Spam.
- Ob die Ausgabe des Vereins (Workspace for Nonprofits oder eine bezahlte) den SMTP-Relay ohne
  Aufpreis enthält (V).

**Geklärt am 30.11.2026** beim Einrichten für Test ([SMTP-Relay von Google](../../betrieb/README.md#smtp-relay-von-google)):
Die Ausgabe des Vereins enthält den Relay ohne Aufpreis; freigegeben ist nur die IPv4-Adresse
des Servers, mit TLS. `app@badibeach.ch` ist eine Google-Gruppe, Antworten landen dort. Google
signiert mit DKIM (Admin Console: *Authenticating email with DKIM*). Google weist den Namen ab,
mit dem sich der Container meldet; die App meldet sich darum als `app.badibeach.ch`. Eine Probemail aus dem App-Container kam im Posteingang an, mit SPF, DKIM und DMARC je *pass* und TLS 1.3. Offen bleiben die Tagesgrenze des Relays und
die Sammelverbindungen der Mitteilungen.

## Konsequenzen

**Mit dem Entscheid:**

- DS-01 im [Datenschutzkonzept](../datenschutz.md) bekommt (für Test schon am 30.11.2026 eingetragen) die Ausnahme «Mailversand über Google
  Workspace (Google LLC, zertifiziert nach dem Swiss-US Data Privacy Framework)»; DS-02 nennt
  Infomaniak und Google mit ihrem Vertrag zur Auftragsbearbeitung. Der Abschnitt *Testgruppe*
  (Versand in CH/EU) wird an den Weg der Mails auf Test angepasst.
- Die [Datenschutzerklärung](../datenschutzerklaerung.md) nennt Infomaniak (Schweiz) als Hoster
  und Google als Empfänger der Mails.
- [ADR-005](adr-005-branch-und-release-modell.md) bekommt die Auslieferung: ein Merge nach `dev`
  auf Test, ein Merge nach `main` live.

**Leichter:** Der Betrieb gleicht MyTCO. Was der Projektleiter dort lernt, gilt hier auch.

**Schwerer:** Zwei Server statt einem zu pflegen, mit Updates, Prüfung der Sicherung und
Reaktion bei Ausfall, ohne SLA (B·8). Die Wiederherstellung aus der Sicherung muss geübt sein.

**Kosten** (Stand 29.11.2026):

| Posten | CHF/Jahr inkl. MwSt | Status |
|--------|----------|--------|
| VPS Lite 2 vCPU / 4 GB, 12 Monate | ca. 93 (CHF 7.20/Monat exkl. MwSt bei Jahreszahlung, B·1) | belegt |
| Sicherungsspeicher (Infomaniak Object Storage) | ca. 20–60 | S, aus der tco-app |
| Mailversand | 0, im bestehenden Google Workspace | bestätigt (Relay in der Ausgabe des Vereins enthalten) |
| Domain | 0, Subdomain von badibeach.ch (K-10.1) | bestätigt |
| **Total** | **ca. 113–153** | S |

Die laufenden Kosten sind von der Freigabe für die Entwicklung (CHF 2000) getrennt (K-09.1). Das
Schliesssystem ist nicht enthalten, es zahlt der Verein separat.

## Reevaluations-Trigger

1. **Zutritt ausgearbeitet** (K-21 beantwortet, A-ZUTRITT-01 entworfen): bestätigen und auf
   *Entschieden* setzen, oder ändern. Zu prüfen sind dabei Verfügbarkeit, Netz und
   Datenschutz des Schliesssystems.
2. **Google nimmt die Mails nicht an** oder die Grenze des Relays reicht nicht → Versanddienst in
   CH/EU (Option b).
3. **Die Schweiz hebt die Anerkennung des Swiss-US Data Privacy Framework auf**, oder Google
   verliert die Zertifizierung → Option b.
4. Die Trigger der [ADR-003 der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/adr/adr-003-hosting-infomaniak-vps.md)
   gelten sinngemäss: Betrieb wird zu viel, Infomaniak bietet verwaltetes PostgreSQL im Budget,
   ein Ausfall stört stärker als erwartet, VPS Lite wird teurer oder gestrichen.

## Quellen

Abgerufen am 29.11.2026, Quelle 10 am 30.11.2026.

1. [Infomaniak: VPS Lite](https://www.infomaniak.com/de/hosting/vps-lite) — 2 vCPU / 4 GB CHF 7.20/Monat bei Jahreszahlung
2. [Infomaniak: Datenschutz und DPA](https://www.infomaniak.com/de/support/faq/2820/verstehen-sie-datensicherheit-dsgvo-und-datenschutzgesetz)
3. [Hostpoint: Managed Flex Server](https://www.hostpoint.ch/en/managed-flex-server/managed-flex-server-offers.html) — Dienste MariaDB, Memcached, Valkey, Node.js; kein PostgreSQL genannt
4. [Hostpoint: Node.js auf Flex Servern](https://support.hostpoint.ch/en/products/flex-server/frequently-asked-questions-about-managed-server/node-js-on-flex-servers) — Node.js-Anwendungen ab Managed Flex Server M
5. [Google Cloud: Alternative Transfer Solution](https://cloud.google.com/terms/alternative-transfer-solution) — Google LLC ist nach dem Swiss-US Data Privacy Framework zertifiziert
6. [Google: Cloud Data Processing Addendum](https://cloud.google.com/terms/data-processing-terms) — Vertrag zur Auftragsbearbeitung für Google Workspace
7. [Google: Versandlimits in Google Workspace](https://support.google.com/a/answer/166852) — 10 000 Empfänger pro Tag, davon 3000 extern; für den SMTP-Relay gelten eigene Grenzen
8. [ADR-003 der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/adr/adr-003-hosting-infomaniak-vps.md), Quelle 1 dort — VPS Lite ohne Snapshots und ohne SLA, Port 25 gesperrt
9. [Bundesrat: Swiss-US Data Privacy Framework](https://www.admin.ch/gov/de/start/dokumentation/medienmitteilungen.msg-id-102054.html) (Medienmitteilung 14.08.2024) — zertifizierte US-Unternehmen bieten angemessenen Schutz, in Kraft seit 15.09.2024
10. Öffentliche DNS-Einträge von badibeach.ch, abgefragt mit `dig` am 30.11.2026 — Nameserver Hostpoint; MX Google; SPF `v=spf1 include:_spf.google.com ~all`; DKIM-Schlüssel unter `google._domainkey`; DMARC `p=quarantine`; Wildcard `*.badibeach.ch` mit A-Eintrag auf das Webhosting; kein CAA-Eintrag
