[← Übersicht](index.md)

# Übernahme aus MyTCO

Welche Bausteine der Badibeach-App aus MyTCO ([tco-app](https://github.com/konstantinniedermann/tco-app))
stammen, was an ihnen anders ist und warum. Die Badibeach-App **kopiert** die Bausteine und
passt sie an; das ist der erste Schritt von Weg 2, Code teilen mit eigenem Server
([ADR-003](adr/adr-003-verhaeltnis-zur-tco-app.md)). Diese Seite ist der
**Herkunftsvermerk**: Sie sagt, woher ein Baustein kommt und von welchem Stand der tco-app er
kopiert ist. So lässt sich eine Korrektur in MyTCO später gezielt nachziehen. Rechte und Lizenz
sind dieselben ([ADR-007](adr/adr-007-lizenz-mit.md)).

**Legende:** **B** = belegt (Doku oder Code der tco-app, gelesen am 29.11.2026, Stand `bdde46f`
auf `dev`) · **V** = Vermutung, beim Kopieren am Code zu prüfen.

**Entscheid:** *übernehmen* (kopieren, nur Namen und Texte anpassen) · *anpassen* (kopieren und
fachlich ändern) · *neu* (in MyTCO nicht vorhanden) · *weglassen* (bei Badibeach nicht gebraucht)
· *später* (übernehmen in einer späteren Etappe der [Roadmap](roadmap.md)).

**Trennlinie:** Die Grundteile (Login, Sitzung, Push, Rechteprüfung, Antworten und Fehlerform
des Servers, Abruf der Oberfläche) bleiben beim Kopieren so nah wie möglich am Original. Was nur
Badibeach braucht, steht in eigenen Dateien daneben. Je kleiner der Unterschied, desto einfacher
das Nachziehen und desto klarer der spätere gemeinsame Baustein (ADR-003, zweiter Schritt).

**Kopiert von:** Die Spalte bleibt leer, bis der Baustein kopiert ist. Dann steht dort der
Commit der tco-app, von dem kopiert wurde. Ein Baustein, der kopiert und danach in MyTCO
korrigiert wurde, lässt sich so mit `git diff <commit>..origin/dev -- <Pfad>` in der tco-app
prüfen.

## Fundament

| Baustein | Pfad in der tco-app | Entscheid | Was bei Badibeach anders ist | Begründung | Kopiert von |
|----------|---------------------|-----------|------------------------------|------------|-------------|
| Gerüst: SvelteKit, TypeScript, Drizzle, PostgreSQL, Docker für die lokale Datenbank, Mailpit | `package.json`, `vite.config.ts`, `drizzle.config.ts`, `docker-compose.yml`, `src/app.*` (B) | übernehmen | Name der App, Ports, keine Pakete für Briefe und Swiss Tennis (V) | Technik wie MyTCO ([ADR-004](adr/adr-004-technik-wie-tco-app.md)) | |
| Befehle und Hooks | `Makefile`, `scripts/pruefe-node.sh`, `scripts/docker-bereit.sh`, Git-Hooks (B) | übernehmen | Ohne `musterbrief`, `ic-import`, `dev-handy` mit anderen Rollen (V) | `make help` als Einstieg wie in allen CAS-Projekten | |
| CI und Prüfungen | `.github/workflows/check.yml`, `secret-scan.yml`, `scripts/pruefungen/` (B) | anpassen | Ohne Versionsprüfung pro Merge, solange es kein Release mit Nummer gibt; Bauregel und Importrichtung bleiben (V) | Fertig heisst nachgewiesen; die Regeln halten die Struktur fest ([ADR-013 der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/adr/adr-013-gemeinsame-bausteine.md)) | |
| Gemeinsame Server-Bausteine: Antworten, Fehlerform, Zusammenbau der Dienste, Zeit | `src/lib/server/http.ts`, `src/lib/fehler.ts`, `src/lib/server/dienste.ts`, `src/lib/server/datum.ts` (B) | übernehmen | Dienste ohne Interclub, CM, Briefe (V) | Ein Ort je Baustein ([ADR-013 der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/adr/adr-013-gemeinsame-bausteine.md)) | |
| Abruf und Wächter der Oberfläche | `src/lib/abruf.ts`, `src/lib/login/waechter.ts` (B) | übernehmen | Weniger Seiten in der Wächter-Tabelle (V) | wie oben | |
| Design und Bausteine der Oberfläche | `src/lib/design/`, `src/lib/ui/`, `static/manifest.webmanifest`, Icons (B) | anpassen | Farben, Logo und Name von Badibeach; Logo erst nach K-20 bzw. Klärung im Vorstand ([Beobachtungen](beobachtungen.md)) | Mobile-first, installierbare Web-App (N-APP-01) | |
| Login per Code an die E-Mail, Sitzung, Bremse gegen Fehlversuche | `src/lib/server/login/` (ohne Brief und Passkey), `src/lib/login/`, `src/routes/login/`, `src/hooks.server.ts` (B) | anpassen | Kein Brief-Code: Der erste Login läuft wie jeder weitere über den Code an die E-Mail (K-06). Tabelle `konto` ohne Brief-Felder | A-MITGLIED-01; Einmal-Code ohne Passwort ([ADR-004 der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/adr/adr-004-login-einmal-code.md)) | |
| Mailversand | `src/lib/server/login/mail.ts`, Versand in `dienste.ts` (B) | anpassen | Absender über das Google Workspace des Vereins (K-10.2); lokal Mailpit | [ADR-004](adr/adr-004-technik-wie-tco-app.md) | |
| Rollen und Rechte der Verwaltung | `src/lib/server/admin/rechte.ts`, `src/lib/server/admin/rollen.ts`, `src/lib/verwaltung/bereiche.ts`, `src/lib/verwaltung/rollen-namen.ts`, `src/routes/verwaltung/rollen/` (B) | anpassen | Rollen *Vorstand* und *Administration* statt `mytco`, `mitglieder`, `cm`, `lizenz`; Passivmitglieder lesen nur ([Rollen und Rechte](rollen-und-rechte.md)) | A-ROLLE-01 bis -04, K-14.4 | |
| Zugang zur Verwaltung mit Bestätigung per Code | `src/lib/server/admin/zugang.ts`, `src/routes/verwaltung/bestaetigen/` (B) | übernehmen | — | Schutz der Verwaltung (RR-09 der tco-app) | |
| *Ansicht als …* | `src/lib/server/admin/ansicht.ts`, `src/lib/verwaltung/AnsichtWahl.svelte` (B) | anpassen | Für die Administration; wählbar *Mitglied*, *Passivmitglied*, *Vorstand* | Der Vorstand sieht, was Mitglieder sehen, ohne zweites Konto | |
| Erste Administration festlegen | `src/lib/server/admin/erster-admin.ts`, `scripts/admin-festlegen.ts` (B) | anpassen | Legt das Mitglied mit Mitgliedernummer, Name und E-Mail an, ohne die Pflichtfelder von MyTCO (Adresse); Rolle *Administration* statt `mytco` und `mitglieder` (FR-01) | Ohne ersten Admin kommt niemand in die Verwaltung | |
| Mitglieder ansehen und bearbeiten | `src/lib/server/admin/mitglieder.ts`, `angaben.ts`, `src/routes/verwaltung/mitglieder/` (B) | anpassen | Weniger Felder: keine Adresse, Klassierung, Lizenz, Geschlecht, Jahrgang; neu *Mitgliedsart* (aktiv, passiv). Gepflegt wird in ClubDesk; in der App ändert die Administration nur, was ClubDesk nicht führt (Rollen, Zugang) | A-MITGLIED-02, -04: nur ein Ort der Pflege (K-14.2) | |
| Mitglieder mit ClubDesk abgleichen | Vorbild `src/lib/server/admin/einlesen.ts`, `csv.ts`, `src/routes/verwaltung/einlesen/` (B) | neu (auf Grundlage von *Einlesen*) | MyTCO liest einmal neue Mitglieder im eigenen Schema ein. Badibeach gleicht wiederholt mit dem Export aus ClubDesk ab: neu, geändert, fehlt; wer fehlt, wird zum Austritt vorgeschlagen ([Fachmodell](fachmodell.md#fachregeln)) | A-MITGLIED-02 bis -04, `Annahme K-14.2` | |
| Austritt und Wiedereintritt | `src/lib/server/admin/mitgliedschaft.ts` (B) | anpassen | Ausgelöst vom Abgleich, bestätigt von der Administration; ohne CM-Anmeldungen und Anlässe | A-MITGLIED-03 | |
| Änderungsverlauf | `src/lib/server/admin/verlauf.ts`, `src/routes/verwaltung/verlauf/` (B) | übernehmen | Neue Aktion *Abgleich mit ClubDesk* | Nachvollziehbar, wer was geändert hat | |
| Push: Abo je Gerät, Versand, Service Worker | `src/lib/server/mitteilung/abo.ts`, `web-push.ts`, `src/lib/push/`, `src/service-worker/` (B) | übernehmen | — | N-APP-02; Push gilt je Gerät nach Einschalten (FR-40 der tco-app) | |
| Mitteilungen versenden | `src/lib/server/mitteilung/versand.ts`, `empfaenger.ts`, `src/lib/verwaltung/Mitteilungsformular.svelte` (B) | anpassen | Absender ist der Vorstand; Empfänger alle aktiven Mitglieder, auch passive; Push nur auf Wunsch; längerer Text; die Löschung nach 365 Tagen entfällt, die Aufbewahrung legt Etappe 2 fest (FR-11) | A-INFO-01 bis -04, N-APP-02 | |
| Übersicht der Mitteilungen mit Anheften | — (MyTCO hat nur den Verlauf in der Verwaltung, `Mitteilungsverlauf.svelte`, B) | neu | Mitglieder sehen aktuelle und vergangene Mitteilungen; angeheftete stehen oben | A-INFO-05, -06, A-AUSTAUSCH-04 | |
| Profil: Rufname, Benachrichtigungen | `src/routes/profil/`, `src/lib/profil/`, `src/lib/server/profil/angaben.ts` (B) | anpassen | Ohne Klassierung, Geschlecht, Jahrgang; Themen nur *Mitteilungen des Vorstands* | A-PROFIL-01, -02 | |
| E-Mail-Adresse selbst ändern | `src/lib/server/profil/email-wechsel.ts`, `src/routes/profil/email/` (B) | übernehmen | Danach steht die Änderung auf der Liste *Für ClubDesk* | Die E-Mail ist die Login-Adresse; neue gilt erst nach je einem Code an alte und neue Adresse (FR-25 der tco-app), A-MITGLIED-05 | |
| Änderungen melden, Liste *Für ClubDesk* | Vorbild `src/lib/server/admin/fairgate.ts`, `src/routes/verwaltung/fairgate/` (B) | anpassen | MyTCO speichert die geänderte Adresse am Mitglied und listet sie für Fairgate. Badibeach speichert keine Adresse: Das Mitglied meldet die Änderung, die Meldung geht an die Administration und wird gelöscht, sobald sie in ClubDesk nachgeführt und abgehakt ist. Der Abgleich überschreibt Offenes nicht | A-MITGLIED-05 (Projektleiter, 29.11.2026): nur ein Ort der Pflege, Mitglieder melden in der App | |
| Testdaten und Seed | `scripts/erfundene-mitglieder.ts`, `seed-lokal.ts`, `testdaten.ts` (B) | anpassen | Erfundene Mitglieder mit Mitgliedsart; Personas je Rolle | Nie echte Mitgliederdaten (`CLAUDE.md`) | |

## Später

| Baustein | Pfad in der tco-app | Entscheid | Etappe |
|----------|---------------------|-----------|--------|
| Freiwilliger Passkey | `src/lib/server/login/passkey*.ts`, `src/lib/login/passkey.ts` (B) | später, übernehmen | Test beim Vorstand (braucht HTTPS) |
| Löschfristen mit täglichem Zeitgeber, Löschen mit Bedenkzeit, Auskunft | `src/lib/server/zeitgeber.ts`, `admin/loeschung.ts`, `admin/auskunft.ts` (B) | später, anpassen | Test beim Vorstand (echte Daten auf dem Server) |
| Datenschutzerklärung in der App | `src/routes/datenschutz/`, `src/lib/datenschutz/` (B) | später, anpassen | Test beim Vorstand (K-19) |
| Hilfe beim Start | `src/routes/hilfe/`, `src/routes/willkommen/` (B) | später, anpassen | Test beim Vorstand |
| Auslieferung, Sicherung, Test-Umgebung | `betrieb/`, `Dockerfile` (B) | später, anpassen | Test beim Vorstand (K-09.1) |
| Anlässe mit An- und Abmeldung | `src/lib/server/anlass/` (B) | später, prüfen | Turniere und Open Court (K-16) |

## Weggelassen

Brief-Code und Briefe (`admin/briefe.ts`, K-06), Clubmeisterschaft und Gespräch mit der Turnierleitung (`cm/`, `turnier/`, `gespraech/`),
Interclub (`interclub/`), Konten, die ein Elternteil führt (K-07). Alles B.
