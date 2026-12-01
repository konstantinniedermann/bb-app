[← Übersicht](index.md)

# Übernahme aus MyTCO

Welche Bausteine der Badibeach-App aus MyTCO ([tco-app](https://github.com/konstantinniedermann/tco-app))
stammen, was an ihnen anders ist und warum. Die Badibeach-App **kopiert** die Bausteine und
passt sie an; das ist der erste Schritt von Weg 2, Code teilen mit eigenem Server
([ADR-003](adr/adr-003-verhaeltnis-zur-tco-app.md)). Diese Seite ist der
**Herkunftsvermerk**: Sie sagt, woher ein Baustein kommt und von welchem Stand der tco-app er
kopiert ist. So lässt sich eine Korrektur in MyTCO später gezielt nachziehen. Rechte und Lizenz
sind dieselben ([ADR-007](adr/adr-007-lizenz-mit.md)).

**Stand der Kopie:** Mit Issue #7 kam alles Gemeinsame in einem Schritt in die Badibeach-App,
vom Commit `45086c3` der tco-app auf `dev` (am Code gleich wie `bdde46f`, der Stand, an dem
diese Seite geplant wurde). Weggeschnitten ist, was es bei Badibeach nicht gibt
([Weggelassen](#weggelassen)). Die Issues #8 bis #13 passen das Kopierte an, wo Badibeach
anders ist. Dateien und Ordner heissen in beiden Repos gleich; die Pfade in den Tabellen gelten
für beide. Die wenigen umbenannten und verschobenen Dateien stehen unter
[Abweichungen in der Kopie](#abweichungen-in-der-kopie).

**Korrekturen nachziehen:** Die tco-app meldet Korrekturen an diesen Bausteinen nicht von sich
aus; Badibeach holt sie selbst. Beim Planen jeder Etappe läuft in der tco-app
`git diff <Stand>..origin/dev -- <Pfade>` über die Pfade der Etappe und über die Grundteile mit
Sicherheits- oder Datenschutzbezug (Login, Rechte, Mitglieder), mit dem Stand aus der Tabelle.
Was zutrifft, wird nachgezogen und der Stand in der Tabelle nachgeführt.

**Legende:** **B** = belegt (Code der tco-app am Stand `45086c3` und Code der Kopie).

**Entscheid:** *übernommen* (kopiert; was noch anders wird, sagt die Spalte «Was bei Badibeach
anders ist» mit dem Issue, das es anpasst) · *neu* (in MyTCO nicht vorhanden) · *weglassen*
(bei Badibeach nicht gebraucht, nicht kopiert) · *übernommen, ruht* (kopiert, aber erst in einer
späteren Etappe der [Roadmap](roadmap.md) in Betrieb genommen und angepasst).

**Trennlinie:** Die Grundteile (Login, Sitzung, Push, Rechteprüfung, Antworten und Fehlerform
des Servers, Abruf der Oberfläche) bleiben so nah wie möglich am Original. Was nur Badibeach
braucht, steht in eigenen Dateien daneben. Je kleiner der Unterschied, desto einfacher das
Nachziehen und desto klarer der spätere gemeinsame Baustein (ADR-003, zweiter Schritt).

**Kopiert von:** der Commit der tco-app, von dem kopiert wurde. Eine Korrektur, die MyTCO
danach gemacht hat, zeigt in der tco-app `git diff <commit>..origin/dev -- <Pfad>`. Leer
bleibt die Spalte nur bei Bausteinen, die MyTCO nicht hat.

## Fundament

| Baustein | Pfad in der tco-app | Entscheid | Was bei Badibeach anders ist | Begründung | Kopiert von |
|----------|---------------------|-----------|------------------------------|------------|-------------|
| Gerüst: SvelteKit, TypeScript, Drizzle, PostgreSQL, Docker für die lokale Datenbank, Mailpit | `package.json`, `vite.config.ts`, `drizzle.config.ts`, `docker-compose.yml`, `src/app.*` (B) | übernommen | In #7: Paket `badibeach`, Umgebungsvariablen `BB_…`, eigene Ports, alle Pakete der tco-app ausser `qrcode-generator`, eine neue erste Migration statt der 24 der tco-app ([Abweichungen](#abweichungen-in-der-kopie)) | Technik wie MyTCO ([ADR-004](adr/adr-004-technik-wie-tco-app.md)) | `45086c3` |
| Befehle und Hooks | `Makefile`, `scripts/pruefe-node.sh`, `scripts/docker-bereit.sh`, `.githooks/` (B) | übernommen | In #7: ohne `musterbrief`, `ic-import`, `release-check` und Beispieldaten zu Interclub, CM und Turnier; Image `badibeach:lokal`. #9: `make dev-handy` und `make seed` mit den Personas je Rolle von Badibeach | `make help` als Einstieg wie in allen CAS-Projekten | `45086c3` |
| CI und Prüfungen | `.github/workflows/check.yml`, `secret-scan.yml`, `.github/dependabot.yml`, `scripts/pruefungen/` (B) | übernommen | In #7: ohne Versions- und Release-Apparat, Auslieferungs-Jobs ausgeschaltet; die Prüfungen von Test-IDs und Annahmen zählen in Code und Tests nur Markierungen mit `BB-`; `test-ids.ts` liest den Status über die Spaltenüberschrift, weil die Anforderungen nach «Status» noch «Hängt an» und «Etappe» haben; die Annahmen-Prüfung liest `docs/` vorerst nicht ([#54](https://github.com/konstantinniedermann/bb-app/issues/54)). Dependabot schlägt Updates monatlich statt wöchentlich vor (Entscheid des Projektleiters); Warnungen und Sicherheits-Updates sind in den Einstellungen des Repos eingeschaltet. Bauregel und Importrichtung bleiben, nur ohne die weggeschnittenen Themen und Listen | Fertig heisst nachgewiesen; die Regeln halten die Struktur fest ([ADR-013 der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/adr/adr-013-gemeinsame-bausteine.md)) | `45086c3` |
| Gemeinsame Server-Bausteine: Antworten, Fehlerform, Zusammenbau der Dienste, Zeit, Einstellungen, Status | `src/lib/server/http.ts`, `src/lib/fehler.ts`, `src/lib/server/dienste.ts`, `src/lib/server/datum.ts`, `einstellungen.ts`, `status.ts` (B) | übernommen | In #7: Dienste ohne Interclub, CM und Brief | Ein Ort je Baustein ([ADR-013 der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/adr/adr-013-gemeinsame-bausteine.md)) | `45086c3` |
| Abruf und Wächter der Oberfläche | `src/lib/abruf.ts`, `src/lib/login/waechter.ts` (B) | übernommen | In #7: ohne die Fälle des Gesprächs mit der Turnierleitung | wie oben | `45086c3` |
| Design und Bausteine der Oberfläche | `src/lib/design/`, `src/lib/ui/`, `static/manifest.webmanifest`, Icons (B) | übernommen | In #7: Farben aus dem Teaser-Video ([UI-Leitbild](ui-leitbild.md)), Name als Schriftzug statt Wappen; App-Symbol aus dem Emblem des Vereinslogos ([K-20.2](abklaerungen.md#beantwortet)), Name «myBadibeach» | Mobile-first, installierbare Web-App (N-APP-01) | `45086c3` |
| Login per Code an die E-Mail, Sitzung, Bremse gegen Fehlversuche | `src/lib/server/login/`, `src/lib/login/`, `src/routes/login/`, `src/hooks.server.ts` (B) | übernommen | In #7: Brief mit Startcode entfernt; der erste Login läuft wie jeder weitere über den Code an die E-Mail (K-06), Tabelle `konto` ohne Brief-Felder. Der Passkey ist mitkopiert und ruht ([Später](#später)). #8: FR-02 von Badibeach mit Tests belegt, das Verhalten der Kopie stimmte schon; nichts umgebaut | A-MITGLIED-01; Einmal-Code ohne Passwort ([ADR-004 der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/adr/adr-004-login-einmal-code.md)) | `45086c3` |
| Mailversand | `src/lib/server/login/mail.ts`, Versand in `dienste.ts` (B) | übernommen | Lokal Mailpit. #8: Einladungs-Mail (`baueEinladungsMail`, Text `Annahme K-22`). Absender über das Google Workspace des Vereins (K-10.2) mit dem Server in Etappe *Test beim Vorstand* | [ADR-004](adr/adr-004-technik-wie-tco-app.md) | `45086c3` |
| Einladung in die App | Vorbild `src/routes/verwaltung/briefe/` (B) | neu (auf Grundlage der *Briefe*) | MyTCO verschickt einen Brief mit Startcode. #8: Badibeach schickt eine Mail mit dem Link zur App, ohne Code; Seite *Einladungen* mit Auswahl wie bei den Briefen, gespeichert nur *eingeladen am* (`src/lib/server/admin/einladung.ts`) | A-MITGLIED-01, FR-15; K-06 (alle Adressen bekannt) | `45086c3` (*Briefe*) |
| Rollen und Rechte der Verwaltung | `src/lib/server/admin/rechte.ts`, `src/lib/server/admin/rollen.ts`, `src/lib/verwaltung/bereiche.ts`, `src/lib/verwaltung/rollen-namen.ts`, `src/routes/verwaltung/rollen/` (B) | übernommen | In #7: ohne die Rollen `cm` und `lizenz`. #9: Rollen `vorstand` (*Vorstand*) und `admin` (*Administration*) statt `mytco` und `mitglieder` (Migration `0002_rollen`); neuer Bereich *Mitteilungen* nur für den Vorstand; die Administration liest und schreibt ihre Bereiche selbst, statt wie der App-Admin alles zu lesen und nur Rollen zu schreiben ([Rollen und Rechte](rollen-und-rechte.md)). Passivmitglieder (RR-09) mit #10 | A-ROLLE-01 bis -04, K-14.4 | `45086c3` |
| Zugang zur Verwaltung mit Bestätigung per Code | `src/lib/server/admin/zugang.ts`, `src/routes/verwaltung/bestaetigen/` (B) | übernommen | — | Schutz der Verwaltung (RR-09 der tco-app) | `45086c3` |
| *Ansicht als …* | `src/lib/server/admin/ansicht.ts`, `src/lib/verwaltung/AnsichtWahl.svelte` (B) | übernommen | #9: für die Administration; wählbar *Mitglied* und *Vorstand*; *Passivmitglied* mit #10 | Der Vorstand sieht, was Mitglieder sehen, ohne zweites Konto | `45086c3` |
| Erste Administration festlegen | `src/lib/server/admin/erster-admin.ts`, `scripts/admin-festlegen.ts` (B) | übernommen | #9: nur die Rolle *Administration* statt `mytco` und `mitglieder`, den Vorstand vergibt sie selbst (FR-01); mit #10 ohne die Pflichtfelder von MyTCO (Adresse) | Ohne ersten Admin kommt niemand in die Verwaltung | `45086c3` |
| Mitglieder ansehen und bearbeiten | `src/lib/server/admin/mitglieder.ts`, `angaben.ts`, `src/routes/verwaltung/mitglieder/` (B) | übernommen | #10: weniger Felder, keine Adresse, Klassierung, Lizenz, Geschlecht, Jahrgang; neu *Mitgliedsart* (aktiv, passiv). Gepflegt wird in ClubDesk; in der App ändert die Administration nur, was ClubDesk nicht führt (Rollen, Zugang) | A-MITGLIED-02, -04: nur ein Ort der Pflege (K-14.2) | `45086c3` |
| Mitglieder mit ClubDesk abgleichen | Vorbild `src/lib/server/admin/einlesen.ts`, `csv.ts`, `src/routes/verwaltung/einlesen/` (B) | neu (auf Grundlage des kopierten *Einlesen*) | MyTCO liest einmal neue Mitglieder im eigenen Schema ein. #10: Badibeach gleicht wiederholt mit dem Export aus ClubDesk ab: neu, geändert, fehlt; wer fehlt, wird zum Austritt vorgeschlagen ([Fachmodell](fachmodell.md#fachregeln)). In #7 heisst die Vorlage `badibeach-einlesen-vorlage.csv` | A-MITGLIED-02 bis -04, `Annahme K-14.2` | `45086c3` (*Einlesen*) |
| Austritt und Wiedereintritt | `src/lib/server/admin/mitgliedschaft.ts` (B) | übernommen | In #7: ohne Turnier- und CM-Anmeldungen. #10: ausgelöst vom Abgleich, bestätigt von der Administration | A-MITGLIED-03 | `45086c3` |
| Änderungsverlauf | `src/lib/server/admin/verlauf.ts`, `src/routes/verwaltung/verlauf/` (B) | übernommen | In #7: ohne die Aktion zur CM-Anmeldung. #10: neue Aktion *Abgleich mit ClubDesk* | Nachvollziehbar, wer was geändert hat | `45086c3` |
| Push: Abo je Gerät, Versand, Service Worker | `src/lib/server/mitteilung/abo.ts`, `web-push.ts`, `src/lib/push/`, `src/service-worker/` (B) | übernommen | — | N-APP-02; Push gilt je Gerät nach Einschalten (FR-40 der tco-app) | `45086c3` |
| Mitteilungen versenden | `src/lib/server/mitteilung/versand.ts`, `empfaenger.ts`, `src/lib/verwaltung/Mitteilungsformular.svelte` (B) | übernommen | In #7: ohne Empfänger nach Turnier und CM und ohne die Empfängergruppe der Rolle `lizenz`. #13: Absender ist der Vorstand; an den Verein nur an alle aktiven Mitglieder, auch passive (`Annahme K-05.4`), ohne die Auswahl nach Rolle; neuer Weg *kein Versand* als Ausgangswert (Push nur auf Wunsch); Titel 80, Text 2000 Zeichen, der Push trägt höchstens 200 Zeichen Text (auch zu Anlässen, weil die Grenzen geteilt sind; die Vorlagen der Anlässe bleiben bei 50 und 200); der Link führt zur Mitteilung statt zur Startseite; die Mitteilung ist zugleich der Eintrag der Übersicht (Spalten *angeheftet*, *geändert am*, Migration `0003_mitteilungen`), der Vorstand bearbeitet, heftet an und löscht sie (`pflege.ts`, `Mitteilungspflege.svelte`); die Löschung nach 365 Tagen entfällt, die Aufbewahrung legt Etappe 2 fest (FR-11). Mitteilungen zu Anlässen bleiben bis Etappe 5, wie sie sind: Versand an Konten mit dem verborgenen Thema der Anlässe, Verlauf auf der ruhenden Seite des Anlasses | A-INFO-01 bis -04, N-APP-02 | `45086c3` |
| Übersicht der Mitteilungen mit Anheften | — (MyTCO hat nur den Verlauf in der Verwaltung, `Mitteilungsverlauf.svelte`, B) | neu | #13: `src/lib/server/mitteilung/uebersicht.ts`, `src/lib/mitteilung/`, `src/routes/mitteilungen/`; Mitglieder sehen aktuelle und vergangene Mitteilungen auf der Startseite und der Seite *Mitteilungen*, angeheftete stehen oben. Neubau, weil MyTCO keine Übersicht für Mitglieder hat | A-INFO-05, -06, A-AUSTAUSCH-04 | |
| Profil: Rufname, Benachrichtigungen | `src/routes/profil/`, `src/lib/profil/`, `src/lib/server/profil/angaben.ts` (B) | übernommen | In #7: ohne das Thema *Clubmeisterschaft*; die Klassierung liegt in eigenen Dateien ([Abweichungen](#abweichungen-in-der-kopie)). #11: zeigt nur E-Mail, Rufname, Name und Mitgliedernummer; selbst ändert das Mitglied nur E-Mail und Rufname (ohne Telefon, Adresse, Lizenznummer, Klassierung, Geschlecht, Jahrgang; die Spalten fallen mit #10). Benachrichtigungen nur zum Thema *Mitteilungen des Vorstands* (Thema `verein`); das Thema der Anlässe bleibt gespeichert und verborgen, der Server-Teil der Themen unverändert | A-PROFIL-01, -02 | `45086c3` |
| E-Mail-Adresse selbst ändern | `src/lib/server/profil/email-wechsel.ts`, `src/routes/profil/email/` (B) | übernommen | #12: danach steht die Änderung auf der Liste *Für ClubDesk* | Die E-Mail ist die Login-Adresse; neue gilt erst nach je einem Code an alte und neue Adresse (FR-25 der tco-app), A-MITGLIED-05 | `45086c3` |
| Änderungen melden, Liste *Für ClubDesk* | Vorbild `src/lib/server/admin/fairgate.ts`, `src/routes/verwaltung/fairgate/` (B) | übernommen (als Liste *Für Fairgate*) | MyTCO speichert die geänderte Adresse am Mitglied und listet sie für Fairgate. #12: Badibeach speichert keine Adresse; das Mitglied meldet die Änderung, die Meldung geht an die Administration und wird gelöscht, sobald sie in ClubDesk nachgeführt und abgehakt ist. Der Abgleich überschreibt Offenes nicht | A-MITGLIED-05 (Projektleiter, 29.11.2026): nur ein Ort der Pflege, Mitglieder melden in der App | `45086c3` |
| Testdaten und Seed | `scripts/erfundene-mitglieder.ts`, `seed-lokal.ts`, `testdaten.ts` (B) | übernommen | In #7: die erfundenen Personen der tco-app, ohne Beispieldaten zu Interclub, CM und Turnier. #9: Personas je Rolle (Erika beide, Mona Vorstand, Theo Administration); die erste Administration auf Test hat nur *Administration*; #10: Mitgliedsart | Nie echte Mitgliederdaten (`CLAUDE.md`) | `45086c3` |

## Später

Diese Bausteine sind mit #7 schon kopiert. Sie ruhen: Ihr Code bleibt bis zu seiner Etappe
unverändert, ausser eine Änderung der laufenden Etappe trifft ihn zwingend
([ADR-006](adr/adr-006-etappen-statt-codesperre.md)). In Betrieb genommen und angepasst werden
sie erst in ihrer Etappe.

| Baustein | Pfad in der tco-app | Entscheid | Etappe | Kopiert von |
|----------|---------------------|-----------|--------|-------------|
| Freiwilliger Passkey | `src/lib/server/login/passkey*.ts`, `src/lib/login/passkey.ts` (B) | übernommen, ruht | Test beim Vorstand (braucht HTTPS) | `45086c3` |
| Löschfristen mit täglichem Zeitgeber, Löschen mit Bedenkzeit, Auskunft | `src/lib/server/zeitgeber.ts`, `admin/loeschung.ts`, `admin/auskunft.ts` (B) | übernommen, ruht; anpassen | Test beim Vorstand (echte Daten auf dem Server). In #7 ohne die Daten von Interclub, CM und Gespräch | `45086c3` |
| Datenschutzerklärung in der App | `src/routes/datenschutz/`, `src/lib/datenschutz/`; Texte als Entwurf in [Datenschutzkonzept](datenschutz.md) und [Datenschutzerklärung](datenschutzerklaerung.md) (B) | übernommen, ruht; anpassen | Test beim Vorstand (K-19) | `45086c3` |
| Hilfe beim Start | `src/routes/hilfe/`, `src/routes/willkommen/` (B) | übernommen, ruht; anpassen | Test beim Vorstand | `45086c3` |
| Auslieferung, Sicherung, Test-Umgebung | `betrieb/`, `Dockerfile` (B) | übernommen, ruht; anpassen | Test beim Vorstand. In #7 umbenannt: `/opt/badibeach`, Benutzer `badibeach`, Units `badibeach-*` | `45086c3` |
| Prüflauf gegen den Test-Server | `scripts/test-pruefung*.ts`, `make test-pruefung` (B) | übernommen, ruht | Test beim Vorstand. In #7 ohne den Abruf von Interclub und die Zeilen zum Brief | `45086c3` |
| Anlässe mit An- und Abmeldung | `src/lib/server/anlass/` (B) | übernommen, ruht; prüfen | Turniere und Open Court (K-16); prüfen, was der Kalender von ClubDesk abdeckt | `45086c3` |

## Abweichungen in der Kopie

Was in #7 am kopierten Code anders gemacht wurde als in der tco-app, über die Schnitte hinaus.
Beim Nachziehen einer Korrektur aus MyTCO sind diese Stellen von Hand zu prüfen.

- **Datenbank:** eine neue erste Migration `drizzle/0000_start.sql` statt der 24 Migrationen
  der tco-app. Sie ergibt dasselbe Schema ohne die weggeschnittenen Tabellen (verglichen per
  `pg_dump`, nur die Reihenfolge der Spalten in vier Tabellen weicht ab). Ab hier gilt:
  Migrationen fügen nur hinzu.
- **Namen und Ports:** Paket `badibeach`, Umgebungsvariablen `BB_…` statt `MYTCO_…`, Image
  `badibeach:lokal` bzw. `badibeach:ci`, Compose-Projekt `badibeach`; Datenbank auf Port 56432,
  Mailpit 52025 (SMTP) und 59025 (Web), Entwicklungsserver 5174, Playwright 4174. So laufen
  beide Apps lokal gleichzeitig. Umbenannte Schlüssel:
  Sitzungs-Cookie `badibeach_sitzung`, Browser-Schlüssel `badibeach-mailanfrage` und
  `badibeach-email-wechsel`, Präfix der E2E-Datenbanken `badibeach_e2e_`, Git-Merker von
  `gruener-stand` `badibeach-gruene-staende` und `badibeach-check-beginn`.
- **Dienste der Mitteilungs-Verwaltung:** `MitteilungAdminDienste` hat in #8 zusätzlich `kontakt`
  (für die Einladungs-Mail); die Test-Konstrukteure setzen ihn mit.
- **`.mcp.json`:** der Svelte-MCP-Server `https://mcp.svelte.dev/mcp` vom Svelte-Projekt,
  übernommen aus der tco-app (Herkunft fremden ausführbaren Kontexts, wie die `CLAUDE.md` sie
  verlangt).
- **Umbenannte und verschobene Dateien** (alt in der tco-app → neu bei Badibeach):
  - `src/lib/turnier/klassierung.ts` (mit Test) → `src/lib/profil/klassierung.ts`, und
    `setzeKlassierung` aus `src/lib/server/cm/angaben.ts` → `src/lib/server/profil/klassierung.ts`:
    beide mit #11 entfernt, nur das Profil brauchte sie.
  - `static/mytco-einlesen-vorlage.csv` → `static/badibeach-einlesen-vorlage.csv`.
  - `betrieb/server/dateien/`: `journald-mytco.conf`, `logrotate-mytco`, `sshd-mytco.conf`,
    `mytco-anmeldungen.service` und `.timer` → dieselben Namen mit `badibeach` statt `mytco`.
  - `betrieb/systemd/mytco-sicherung.service` und `.timer` → `badibeach-sicherung.*`.
- **Rollen vergeben:** `Spielersuche.svelte` sucht in der Mitgliederliste statt über
  `/api/admin/spieler` (gehörte zu CM und Turnierverwaltung).
- **Rollen (#9):** Werte `admin` und `vorstand` statt `mytco` und `mitglieder`; Fehlerwort
  `letzter-admin` statt `letzter-mytco`; `istAdministration`, `waereLetzteAdministration` statt
  `istMytcoAdmin`, `waereLetzterMytco`; Empfängergruppen `rolle-admin`, `rolle-vorstand` (#13: entfallen, an den Verein geht es nur an alle). Bereich
  `mitteilungen` neu: Senden und der Verlauf an den Verein prüfen ihn, der Verlauf eines Anlasses
  weiter `mitglieder` (`bereichLesen`, `bereichSenden` in
  `src/lib/server/mitteilung/verwaltung-schnittstellen.ts`). Der
  Verlauf nennt alte Rollen der tco-app nicht mehr (`VERLAUF_ROLLEN` ohne `admin: 'Admin'`), der
  Filter «Wer» findet automatische Einträge unter «myBadibeach» (auch mit «badibeach»).
- **Navigation:** `reiterFuer()` hat keinen Parameter mehr (er unterschied die Reiter von
  Interclub und CM).
- **Änderungsverlauf:** die Aktion `cm-anmeldung-geaendert` gibt es nicht.
- **Brief mit Startcode:** `baueBriefCodeMail` heisst `baueTestdatenMail` (die Mail enthält
  keinen Code mehr); die Spalte `brief_code_benutzt_am` ist ersatzlos weg. In der Verwaltung
  heisst «ohne Login» jetzt «zurzeit kein gültiges Gerät».
- **E2E-Tests:** Die Testpersonen melden sich über eine direkt angelegte Sitzung an
  (`meldeMitSitzungAn`); den echten Weg mit Code an die E-Mail prüfen `login.test.ts` und
  `profil.test.ts`.
- **Prüfskripte:** `test-ids.ts` und `annahmen.ts` zählen in Code und Tests nur Markierungen mit
  `BB-`; Nummern ohne Präfix meinen die tco-app. `annahmen.ts` prüft `docs/` vorerst nicht
  ([#54](https://github.com/konstantinniedermann/bb-app/issues/54)).
- **Doku, die Code und Prüfskripte lesen:** [UI-Leitbild](ui-leitbild.md) und
  [Testkonzept](testkonzept.md) sind auf Badibeach angepasst; [Datenschutzkonzept](datenschutz.md)
  ist ein Entwurf, inhaltlich noch MyTCO; die [Datenschutzerklärung](datenschutzerklaerung.md)
  ist um die weggeschnittenen Teile gekürzt, Angaben des Vereins stehen als «noch offen (K-19)».

## Weggelassen

Nicht kopiert oder in #7 weggeschnitten, alles B:

- Brief mit Startcode samt Verwaltungsseite *Briefe*, Musterbrief und `brief.css` (K-06: der
  erste Login läuft über den Code an die E-Mail); dazu das Paket `qrcode-generator`.
- Clubmeisterschaft, Turnierverwaltung und Gespräch mit der Turnierleitung (`cm/`, `turnier/`,
  `gespraech/`), mit der Rolle `cm`.
- Interclub (`interclub/`, `ic-import`), mit den Beispieldaten von Swiss Tennis.
- Die Rolle `lizenz` (nicht zu verwechseln mit den Feldern Lizenznummer und Klassierung, die bis
  #10 bleiben).
- Versions- und Release-Apparat mit Nummern (`release.ts`, `version-merge.ts`,
  `versionsnotizen.sh`, Job `release`), solange es kein nummeriertes Release gibt.
- `tests/e2e/mockups.test.ts` (prüfte nur die Klickentwürfe der tco-app).
- Konten, die ein Elternteil führt (K-07).
- Reste dieser Schnitte, die zuerst mitkamen: `verlauf.css` (Verlauf der Mitteilungen und
  Sprechblase, ohne Nutzer), die Stile für Ergebnisse, Partien und Rangliste des Interclubs in `karten.css`,
  `formatiereDatum` in `src/lib/server/datum.ts`, der Parameter `trotzdem` des `Aktionsdialog`
  und das Fehlerwort `veraltet` im Profil.
