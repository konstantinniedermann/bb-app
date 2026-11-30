# Badibeach-App

Mitglieder-App des **Badi.Beach Volleyball Verein Olten**. Sie soll den Spielbetrieb des
Vereins an einem Ort bündeln: Clubturniere und Open Court, Feldreservation mit Freigabe,
Spielersuche nach Niveau und die Kommunikation von Vorstand und Mitgliedern. Gedacht ist sie
fürs Smartphone (iOS und Android), mit Push-Mitteilungen.

## Stand

Die Umsetzung läuft nach der [Roadmap](docs/roadmap.md); als Erstes kommt die Etappe
**Fundament**: Login mit Code per E-Mail, Rollen, Mitglieder aus der Vereinssoftware ClubDesk,
Mitteilungen des Vorstands mit Push. Der Code ist eine Kopie von MyTCO ohne das, was nur der
Tennis-Club braucht; die Etappen passen ihn an und nehmen ihn in Betrieb, sobald ihre Fragen
beantwortet sind ([ADR-006](docs/adr/adr-006-etappen-statt-codesperre.md)).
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

## Entwickeln

Voraussetzungen: Node in genau der Hauptversion aus `.nvmrc` (Make und Hooks brechen sonst ab),
Docker Desktop (Datenbank und Mail-Fänger; Make startet es auf dem Mac bei Bedarf) und gitleaks
(Secret-Scan vor jedem Commit).

```bash
npm ci --ignore-scripts                              # Pakete installieren
npm exec --no -- playwright install chromium webkit  # Browser für die E2E-Tests
make hooks            # einmal pro Klon: Git-Hooks aktivieren (gilt für alle Worktrees)
cp .env.example .env  # je Ordner bzw. Worktree: lokale Einstellungen (nur erfundene Werte)
make help             # alle Befehle
make seed             # Datenbank migrieren, erfundene Testdaten anlegen
make dev              # Entwicklungsserver auf http://localhost:5174
make check            # alle Prüfungen wie in der CI (braucht Docker)
```

Die Codes für den Login landen lokal in Mailpit (http://localhost:59025). Vor einem Pull Request
muss `make check` grün sein; die Regeln für den Code stehen in der [`CLAUDE.md`](CLAUDE.md).

## Lizenz

Code und eigene Doku stehen unter der [MIT-Lizenz](LICENSE)
([ADR-007](docs/adr/adr-007-lizenz-mit.md)). Ausgenommen ist Material des Vereins, etwa die
[Abschrift des Anforderungsdokuments](docs/anforderungen/2026-11-16-anforderungsdokument.md) und
das Emblem aus dem Vereinslogo in den App-Symbolen (`static/favicon.svg`, `static/icon-192.png`,
`static/icon-512.png`, `static/apple-touch-icon.png`): Die Rechte daran liegen beim Verein.
