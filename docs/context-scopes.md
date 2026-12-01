[← Übersicht](index.md)

# Context-Scopes

Welche Pfade bei welcher Aufgabe geladen werden. Für Arbeit am Code gelten immer die Bauregeln
in der `CLAUDE.md`, für die Oberfläche zusätzlich das [UI-Leitbild](ui-leitbild.md), für Tests
das [Testkonzept](testkonzept.md). Woher ein Baustein in der tco-app stammt und was an ihm
anders ist: [Übernahme aus MyTCO](uebernahme-mytco.md); dieselben Pfade gelten in beiden Repos, bis auf die wenigen umbenannten Dateien, die dort stehen.

## Doku und Planung

| Aufgabe | Relevante Pfade | Nicht nötig |
|---------|-----------------|-------------|
| Anforderungen klären, Antworten einarbeiten | `docs/anforderungen/`, `docs/abklaerungen.md`, `docs/glossar.md` | `docs/adr/` (ausser die ADR, auf die eine Frage verweist), `src/` |
| Architektur, Übernahme aus MyTCO | `docs/adr/`, `docs/arc42.md`, `docs/uebernahme-mytco.md`, `docs/anforderungen/anforderungen.md`, `docs/abklaerungen.md`; aus der tco-app nur `README.md`, `docs/adr/` und `docs/abklaerungen.md` | `intern/` |
| Etappen planen, Issues schneiden | `docs/roadmap.md`, `docs/anforderungen/anforderungen.md`, `docs/abklaerungen.md`, `docs/uebernahme-mytco.md` | `intern/`, `docs/praesentation/`, `src/` |
| Funktion planen oder bauen | `docs/roadmap.md`, `docs/fachmodell.md`, `docs/rollen-und-rechte.md`, `docs/uebernahme-mytco.md`, `docs/anforderungen/anforderungen.md`, `docs/adr/`, `docs/glossar.md`; aus der tco-app zuerst `README.md`, `docs/roadmap.md`, `docs/fachmodell.md`, `docs/rollen-und-rechte.md`, `docs/adr/`, dann der Code des betroffenen Bereichs (Tabelle unten) | `intern/`, `docs/praesentation/` |
| Teaser-Video ändern oder neu erzeugen | `docs/praesentation/`, `intern/teaser/` (Logo, fertiges Video) | `docs/adr/`, `src/` |
| Arbeitsweise, Branches und Release | `CLAUDE.md`, `.claude/skills/`, `docs/adr/adr-005-branch-und-release-modell.md`, `docs/beobachtungen.md`, `docs/context-scopes.md` | `docs/anforderungen/`, `src/` |

## Code

Zu jedem Bereich gehören die Tests neben den Dateien (`*.test.ts`, `*.db.test.ts`) und die
E2E-Tests unter `tests/e2e/` mit demselben Thema im Namen.

| Aufgabe | Relevante Pfade | Nicht nötig |
|---------|-----------------|-------------|
| Login, Sitzung, Passkey | `src/lib/server/login/`, `src/lib/server/sitzung/`, `src/lib/login/`, `src/routes/login/`, `src/routes/api/login/`, `src/routes/api/sitzung/`, `src/routes/api/passkey/`, `src/routes/willkommen/`, `src/hooks.server.ts` | `src/lib/server/admin/`, `src/lib/server/anlass/`, `betrieb/` |
| Rollen, Rechte, Zugang zur Verwaltung | `src/lib/server/admin/rechte.ts`, `rollen.ts`, `zugang.ts`, `ansicht.ts`, `erster-admin.ts`, `src/lib/server/ansicht-riegel.test.ts`, `src/lib/verwaltung/bereiche.ts`, `rollen-namen.ts`, `AnsichtWahl.svelte`, `src/routes/verwaltung/rollen/`, `src/routes/verwaltung/bestaetigen/`, `scripts/admin-festlegen.ts`, `tests/hilfen/verwaltungs-listen.ts` | `src/lib/server/anlass/`, `betrieb/` |
| Verwaltung, Mitglieder, Einlesen und Abgleich | `src/lib/server/admin/`, `src/routes/verwaltung/`, `src/routes/api/admin/`, `src/lib/verwaltung/`, `src/lib/server/db/schema.ts`, `drizzle/` | `src/lib/server/login/`, `betrieb/` |
| Push und Profil | `src/lib/push/`, `src/service-worker/`, `src/lib/server/mitteilung/abo.ts`, `web-push.ts`, `themen.ts`, `src/lib/profil/`, `src/lib/server/profil/`, `src/routes/profil/`, `src/routes/api/profil/`, `src/routes/api/benachrichtigungen/` | `src/lib/server/admin/`, `betrieb/` |
| Änderungen melden, Liste *Für ClubDesk* | `src/lib/server/admin/fairgate.ts`, `src/routes/verwaltung/fairgate/`, `src/routes/api/admin/fairgate/`, `src/lib/server/profil/email-wechsel.ts`, `src/routes/profil/email/` | `src/lib/server/anlass/`, `betrieb/` |
| Mitteilungen | `src/lib/server/mitteilung/`, `src/lib/mitteilung/`, `src/lib/verwaltung/Mitteilungsformular.svelte`, `Mitteilungsverlauf.svelte`, `Mitteilungspflege.svelte`, `mitteilung-api.ts`, `src/routes/verwaltung/mitteilungen/`, `src/routes/api/admin/mitteilungen/`, `src/routes/mitteilungen/`, `src/routes/api/mitteilungen/`, `src/routes/+page.svelte` | `src/lib/server/login/`, `betrieb/` |
| Gemeinsame Server-Bausteine | `src/lib/server/http.ts`, `src/lib/fehler.ts`, `src/lib/server/dienste.ts`, `datum.ts`, `einstellungen.ts`, `status.ts`, `eslint.config.js` (Importrichtung) | `src/routes/` |
| Design und Oberfläche | `src/lib/design/`, `src/lib/ui/`, `src/routes/+layout.svelte`, `static/`, `docs/ui-leitbild.md` | `src/lib/server/`, `betrieb/` |
| Datenbank und Migrationen | `src/lib/server/db/`, `drizzle/`, `drizzle.config.ts`, `scripts/migrate.ts` | `src/routes/` |
| Testdaten und Seed | `scripts/erfundene-mitglieder.ts`, `seed-lokal.ts`, `testdaten.ts`, `beispiel-*.ts`, `tests/hilfen/`, `tests/e2e/hilfen/` | `betrieb/` |
| Prüfskripte, Hooks und CI | `scripts/pruefungen/`, `scripts/check-docs.sh`, `.githooks/`, `.github/`, `Makefile`, `eslint.config.js`, `docs/testkonzept.md` | `src/routes/`, `betrieb/` |
| Code späterer Etappen (ruht bis dahin): Löschfristen, Auskunft, Datenschutz, Hilfe, Anlässe | `src/lib/server/zeitgeber.ts`, `src/lib/server/admin/loeschung.ts`, `auskunft.ts`, `src/routes/datenschutz/`, `src/lib/datenschutz/`, `docs/datenschutz.md`, `docs/datenschutzerklaerung.md`, `src/routes/hilfe/`, `src/lib/hilfe/`, `src/lib/server/anlass/`, `src/routes/anlass/` | übrige `src/` |
| Betrieb, Auslieferung, Test-Server (Test läuft, Live noch aus) | `betrieb/`, `Dockerfile`, `tests/betrieb/`, `scripts/test-pruefung*.ts`, `tests/test-server/` | `src/routes/`, `src/lib/ui/` |
