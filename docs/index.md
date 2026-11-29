# Dokumentation Badibeach-App

Was hier verlinkt ist, existiert. Code gibt es noch keinen
([ADR-002](adr/adr-002-erst-klaeren-dann-bauen.md)).

## Projekt

| Dokument | Inhalt |
|----------|--------|
| [Anforderungen](anforderungen/README.md) | Quellen, heutiger Ablauf laut Website, Änderungsprotokoll |
| [Anforderungen mit IDs](anforderungen/anforderungen.md) | Jede Anforderung mit ID, Quelle, Status und offener Frage |
| [Anforderungsdokument (Abschrift)](anforderungen/2026-11-16-anforderungsdokument.md) | Das Dokument des Vereins im Wortlaut |
| [Abklärungen beim Verein](abklaerungen.md) | Fragen an den Vorstand nach Priorität; zurückgestellte Detailfragen mit Vorschlag |
| [Glossar](glossar.md) | Begriffe des Vereins und der App |
| [Präsentationen](praesentation/README.md) | Teaser-Video für den Vorstand: Ablauf, Annahmen, Quelle zum Neu-Erzeugen |
| [Mit MyTCO teilen? Pro und Kontra](k-11-mytco-teilen.md) | Antwort auf K-11 für den Vorstand: drei Wege, Folgen, Vorschlag |

## Architektur

| Dokument | Inhalt |
|----------|--------|
| [ADR-Index](adr/adr-index.md) | Architektur-Entscheidungen mit Begründung, darunter das Verhältnis zur tco-app |

## Arbeitsweise

| Dokument | Inhalt |
|----------|--------|
| [Branch- und Release-Modell](adr/adr-005-branch-und-release-modell.md) | Worktree pro Änderung, Claude eröffnet den Pull Request nach `dev` und mergt auf Ok im Chat, Release `dev` → `main`; Ablauf im Skill `bb-branching` |
| [Context-Scopes](context-scopes.md) | Welche Pfade bei welcher Aufgabe relevant sind |
| [Beobachtungen](beobachtungen.md) | Posteingang für Befunde ausserhalb des Scopes |
