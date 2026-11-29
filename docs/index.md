# Dokumentation Badibeach-App

Was hier verlinkt ist, existiert. Der Code ist eine angepasste Kopie der tco-app
([Übernahme aus MyTCO](uebernahme-mytco.md)) und wird etappenweise nach der
[Roadmap](roadmap.md) in Betrieb genommen ([ADR-006](adr/adr-006-etappen-statt-codesperre.md)).

## Projekt

| Dokument | Inhalt |
|----------|--------|
| [Roadmap](roadmap.md) | Etappen mit Anforderungen, Übernahme aus MyTCO und offenen Fragen; Issues des Fundaments |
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
| [Architektur (arc42)](arc42.md) | Ziele, Kontext mit ClubDesk und Mailversand, Lösungsstrategie, Bausteine |
| [ADR-Index](adr/adr-index.md) | Architektur-Entscheidungen mit Begründung, darunter das Verhältnis zur tco-app |
| [Übernahme aus MyTCO](uebernahme-mytco.md) | Je Baustein: übernommen, neu oder weggelassen, was die Issues noch anpassen; Herkunftsvermerk mit Stand der Kopie |
| [Fachmodell](fachmodell.md) | Objekte, Fachregeln und Lebenszyklen des Fundaments |
| [Rollen und Rechte](rollen-und-rechte.md) | Mitglied, Vorstand, Administration; Passivmitglieder; wer was darf |
| [UI-Leitbild](ui-leitbild.md) | Farben, Schrift, Bausteine und Regeln `UI-NN` der Oberfläche; verbindlich für jede Seite |
| [Testkonzept](testkonzept.md) | Wie getestet wird: Einheit, Datenbank, E2E, Prüfskripte, Nachweise |
| [Datenschutzkonzept (Entwurf)](datenschutz.md) | Kopie aus der tco-app, noch nicht auf Badibeach angepasst; Anpassung vor *Test beim Vorstand* (K-19) |
| [Datenschutzerklärung (Entwurf)](datenschutzerklaerung.md) | Text für die Mitglieder, Kopie aus der tco-app; Anpassung vor *Test beim Vorstand* (K-19) |

## Arbeitsweise

| Dokument | Inhalt |
|----------|--------|
| [Branch- und Release-Modell](adr/adr-005-branch-und-release-modell.md) | Worktree pro Änderung, Claude eröffnet den Pull Request nach `dev` und mergt auf Ok im Chat, Release `dev` → `main`; Ablauf im Skill `bb-branching` |
| [Context-Scopes](context-scopes.md) | Welche Pfade bei welcher Aufgabe relevant sind |
| [Beobachtungen](beobachtungen.md) | Posteingang für Befunde ausserhalb des Scopes |
