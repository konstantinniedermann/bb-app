[← Übersicht](index.md)

# Architektur nach arc42

Gesamtbild der Badibeach-App für eine Nachfolge und neue Claude-Sessions. Die Seite verweist auf
die Einzeldokumente und wiederholt sie nicht. Kapitel ohne eigene Aussage fehlen. Der Code ist
eine angepasste Kopie der tco-app ([Übernahme aus MyTCO](uebernahme-mytco.md)); beschrieben ist
der Stand der Planung vom 29.11.2026.

## 1 Ziele und Randbedingungen

Die App bündelt den Spielbetrieb des Vereins: Mitteilungen des Vorstands, Spielersuche,
Clubturniere und Open Court, Feldreservation ([README](../README.md),
[Anforderungen](anforderungen/anforderungen.md), [Roadmap](roadmap.md)).

| Qualitätsziel | Bedeutet | Anforderung |
|---------------|----------|-------------|
| **Einfach** | Fürs Handy zuerst, ohne Anleitung bedienbar | N-BEDIENUNG-01, N-APP-01 |
| **Datenschutz** | Nur nötige Daten; Mitglieder werden in ClubDesk gepflegt, die App hält eine Kopie | N-DATENSCHUTZ-01, A-MITGLIED-04 |
| **Übergabefähig** | Ehrenamtlich gebaut und betrieben; eine Nachfolge kann übernehmen, auch ohne MyTCO | N-BETRIEB-01, [ADR-007](adr/adr-007-lizenz-mit.md) |

**Randbedingungen:** Kosten im Rahmen, den der Verein festlegt; im ersten Jahr bis CHF 2000 für
Entwicklung, Hosting und alles Weitere (N-KOSTEN-01, K-09.1);
Technik wie MyTCO ([ADR-004](adr/adr-004-technik-wie-tco-app.md)); Code geteilt mit MyTCO, eigener
Server ([ADR-003](adr/adr-003-verhaeltnis-zur-tco-app.md)); öffentliches Repo ohne
Mitgliederdaten ([ADR-001](adr/adr-001-repo-oeffentlich.md)).

## 3 Kontextabgrenzung

```mermaid
flowchart LR
  M([Mitglieder, Handy]) -->|Web-App auf dem Startbildschirm| APP[Badibeach-App]
  V([Vorstand und Administration]) -->|Verwaltung im selben Browser| APP
  CD[ClubDesk] -->|CSV-Export, von Hand hochgeladen| APP
  APP -->|Liste Für ClubDesk, von Hand nachgeführt| CD
  APP -->|Codes und Mitteilungen per E-Mail| GW[Google Workspace des Vereins]
  GW --> M
  APP -->|Push-Mitteilungen| PD[Push-Dienste von Apple und Google]
  PD --> M
```

| Nachbar | Schnittstelle | Quelle |
|---------|---------------|--------|
| ClubDesk | Hauptliste der Mitglieder; Export als CSV, Abgleich von Hand angestossen. Eine API ist nicht belegt | `Annahme K-14.2`, [ADR-003, ClubDesk](adr/adr-003-verhaeltnis-zur-tco-app.md#clubdesk), Issue #4 |
| Google Workspace | Mailversand von einer Adresse @badibeach.ch | K-10.2 |
| Push-Dienste | Web Push der Browser | N-APP-02 |
| MyTCO | Keine Laufzeit-Verbindung; nur geteilter Code | [Übernahme aus MyTCO](uebernahme-mytco.md) |

## 4 Lösungsstrategie

| Entscheid | ADR |
|-----------|-----|
| Code mit MyTCO teilen, eigener Server; zuerst als Kopie mit Herkunftsvermerk | [ADR-003](adr/adr-003-verhaeltnis-zur-tco-app.md) |
| Installierbare Web-App mit SvelteKit, TypeScript, PostgreSQL, Login per Einmal-Code | [ADR-004](adr/adr-004-technik-wie-tco-app.md) |
| Code etappenweise, sobald die Fragen der Etappe beantwortet sind | [ADR-006](adr/adr-006-etappen-statt-codesperre.md) |
| MIT-Lizenz | [ADR-007](adr/adr-007-lizenz-mit.md) |
| Vorgeschlagen: eigener Server bei Infomaniak, Mailversand über Google Workspace | [ADR-008](adr/adr-008-hosting-infomaniak-mail-google.md) |
| Branches, Pull Requests und Release | [ADR-005](adr/adr-005-branch-und-release-modell.md) |

## 5 Bausteinsicht

Die Bausteine des Fundaments, ihre Herkunft aus MyTCO und was an ihnen anders ist:
[Übernahme aus MyTCO](uebernahme-mytco.md). Die fachlichen Objekte und Regeln:
[Fachmodell](fachmodell.md). Wer was darf: [Rollen und Rechte](rollen-und-rechte.md). Der Aufbau
im Code folgt der tco-app ([Bausteinsicht der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/arc42.md#5-bausteinsicht)).
