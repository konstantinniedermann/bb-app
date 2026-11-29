[← Übersicht](../index.md)

# Architektur-Entscheidungen (ADRs)

Architecture Decision Records halten Entscheidungen mit Tragweite fest, also *warum* etwas so
gebaut wird und nicht nur *wie*. Jede ADR nennt die geprüften Optionen, die Entscheidung, die
Konsequenzen und einen **Reevaluations-Trigger**: wann die Entscheidung neu zu bewerten ist.
Vorlage: [`vorlage.md`](vorlage.md). Status: *Offen* (Optionen stehen, noch kein Vorschlag),
*Vorgeschlagen*, *Entschieden*, *Ersetzt durch ADR-NNN*. Dateiname: `adr-NNN-kurztitel.md`.

Wo eine Entscheidung der tco-app (MyTCO) übernommen wird, verweist die ADR auf deren ADR, statt
die Begründung zu kopieren. Sie hält nur fest, was bei Badibeach anders ist.

| ADR | Titel | Status | Datum |
|-----|-------|--------|-------|
| [ADR-001](adr-001-repo-oeffentlich.md) | Das Repo ist öffentlich | Entschieden | 2026-11-16 |
| [ADR-002](adr-002-erst-klaeren-dann-bauen.md) | Code entsteht erst, wenn die Fragen der Priorität 1 beantwortet sind und ADR-003 entschieden ist | Ersetzt durch ADR-006 | 2026-11-16 |
| [ADR-003](adr-003-verhaeltnis-zur-tco-app.md) | Verhältnis zur tco-app: Code teilen, eigener Server; zuerst als Kopie mit Herkunftsvermerk, später als gemeinsamer Baustein | Entschieden | 2026-11-16 |
| [ADR-004](adr-004-technik-wie-tco-app.md) | Die Badibeach-App nutzt dieselbe Technik wie MyTCO | Entschieden | 2026-11-16 |
| [ADR-005](adr-005-branch-und-release-modell.md) | Jede Änderung kommt per Pull Request nach `dev`, ein Release ist der Pull Request `dev` → `main` | Entschieden | 2026-11-29 |
| [ADR-006](adr-006-etappen-statt-codesperre.md) | Code entsteht etappenweise, sobald die Fragen der Etappe beantwortet sind | Entschieden | 2026-11-29 |
| [ADR-007](adr-007-lizenz-mit.md) | Badibeach-App und MyTCO stehen unter der MIT-Lizenz | Entschieden | 2026-11-29 |
| [ADR-008](adr-008-hosting-infomaniak-mail-google.md) | Die Badibeach-App läuft auf einem eigenen Server bei Infomaniak und versendet ihre Mails über Google Workspace | Vorgeschlagen | 2026-11-29 |
