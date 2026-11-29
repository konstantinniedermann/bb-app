# Badibeach-App

Mitglieder-App des **Badi.Beach Volleyball Verein Olten**. Sie soll den Spielbetrieb des
Vereins an einem Ort bündeln: Clubturniere und Open Court, Feldreservation mit Freigabe,
Spielersuche nach Niveau und die Kommunikation von Vorstand und Mitgliedern. Gedacht ist sie
fürs Smartphone (iOS und Android), mit Push-Mitteilungen.

## Stand

Die Umsetzung ist geplant ([Roadmap](docs/roadmap.md)); als Erstes kommt die Etappe
**Fundament**: Login mit Code per E-Mail, Rollen, Mitglieder aus der Vereinssoftware ClubDesk,
Mitteilungen des Vorstands mit Push. Code gibt es noch keinen; er entsteht etappenweise, sobald
die Fragen einer Etappe beantwortet sind ([ADR-006](docs/adr/adr-006-etappen-statt-codesperre.md)).
Die App teilt den Code mit [MyTCO](https://github.com/konstantinniedermann/tco-app), der App des
Tennis-Club Olten, und hat einen eigenen Server: zuerst als Kopie mit Herkunftsvermerk, später
als gemeinsamer Baustein ([ADR-003](docs/adr/adr-003-verhaeltnis-zur-tco-app.md),
[Übernahme aus MyTCO](docs/uebernahme-mytco.md)). Offene Fragen an den Vorstand:
[Abklärungen](docs/abklaerungen.md).

## Einstieg

| Wofür | Wo |
|-------|----|
| Doku-Übersicht | [`docs/index.md`](docs/index.md) |
| Anforderungen | [`docs/anforderungen/`](docs/anforderungen/README.md) |
| Fragen an den Verein | [`docs/abklaerungen.md`](docs/abklaerungen.md) |
| Architektur-Entscheidungen | [`docs/adr/adr-index.md`](docs/adr/adr-index.md) |
| Arbeitsregeln für Claude Code | [`CLAUDE.md`](CLAUDE.md) |

## Lizenz

Code und eigene Doku stehen unter der [MIT-Lizenz](LICENSE)
([ADR-007](docs/adr/adr-007-lizenz-mit.md)). Ausgenommen ist Material des Vereins, etwa die
[Abschrift des Anforderungsdokuments](docs/anforderungen/2026-11-16-anforderungsdokument.md):
Die Rechte daran liegen beim Verein.
