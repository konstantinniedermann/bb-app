[← Übersicht](index.md)

# Context-Scopes

Welche Pfade bei welcher Aufgabe geladen werden. Solange es keinen Code gibt, ist die Tabelle kurz;
die Zeilen für den Code kommen mit dem Gerüst (Etappe *Fundament*).

| Aufgabe | Relevante Pfade | Nicht nötig |
|---------|-----------------|-------------|
| Anforderungen klären, Antworten einarbeiten | `docs/anforderungen/`, `docs/abklaerungen.md`, `docs/glossar.md` | `docs/adr/` (ausser die ADR, auf die eine Frage verweist) |
| Architektur, Übernahme aus MyTCO | `docs/adr/`, `docs/arc42.md`, `docs/uebernahme-mytco.md`, `docs/anforderungen/anforderungen.md`, `docs/abklaerungen.md`; aus der tco-app nur `README.md`, `docs/adr/` und `docs/abklaerungen.md` | `intern/` |
| Etappen planen, Issues schneiden | `docs/roadmap.md`, `docs/anforderungen/anforderungen.md`, `docs/abklaerungen.md`, `docs/uebernahme-mytco.md` | `intern/`, `docs/praesentation/` |
| Funktion planen oder bauen | `docs/roadmap.md`, `docs/fachmodell.md`, `docs/rollen-und-rechte.md`, `docs/uebernahme-mytco.md`, `docs/anforderungen/anforderungen.md`, `docs/adr/`, `docs/glossar.md`; aus der tco-app zuerst `README.md`, `docs/roadmap.md`, `docs/fachmodell.md`, `docs/rollen-und-rechte.md`, `docs/adr/`, dann der Code des betroffenen Bereichs | `intern/`, `docs/praesentation/` |
| Teaser-Video ändern oder neu erzeugen | `docs/praesentation/`, `intern/teaser/` (Logo, fertiges Video) | `docs/adr/` |
| Arbeitsweise, Branches und Release | `CLAUDE.md`, `.claude/skills/`, `docs/adr/adr-005-branch-und-release-modell.md`, `docs/beobachtungen.md`, `docs/context-scopes.md` | `docs/anforderungen/` |
