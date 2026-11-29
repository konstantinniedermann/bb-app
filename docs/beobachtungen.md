[← Übersicht](index.md)

# Beobachtungen

Posteingang für Befunde, die **kein eigener Vorgang** sind: Dinge, die beim Arbeiten an etwas
anderem auffallen, aber weder in den laufenden Scope gehören noch ein GitHub-Issue rechtfertigen.
Ausgewertet wird gemeinsam über den Skill `beobachtungen-auswerten`.

Form eines Eintrags:

```markdown
### JJJJ-MM-TT — Titel, der den Befund in einem Satz sagt

**Thema:** Kurzes Stichwort (bestehende wiederverwenden)

**Fundort:** Datei, Seite — worauf sich der Befund bezieht.

**Beobachtung:** Was auffiel.

**Ursprung:** Woraus der Befund fiel (Issue, Session).

**Einschätzung:** Erste Bewertung — ausdrücklich vorläufig.
```

## Offen

### 2026-11-29 — Die Werkzeuge für das Teaser-Video sind dokumentiert, ihre Freigabe nicht

**Thema:** Werkzeuge

**Fundort:** [`praesentation/README.md`](praesentation/README.md), [`teaser-quelle/Makefile`](praesentation/teaser-quelle/Makefile)

**Beobachtung:** Das Video wird mit `uv run --with playwright`, `numpy` und `scipy` erzeugt. Die
gemeinsame `CLAUDE.md` erlaubt solche Werkzeuge ausserhalb des Produkts, wenn das Projekt sie
festhält, verlangt für ein neues aber die Freigabe des Projektleiters. Eine Freigabe ist nirgends
vermerkt, und ADR-002 sagt «keine Dependencies».

**Ursprung:** Review von PR #2.

**Einschätzung:** Bestätigt der Projektleiter die Freigabe, genügt ein Satz im README der
Präsentation.

### 2026-11-29 — In der Einsammel-Tabelle sind K-01.1 und K-01.2 vertauscht

**Thema:** Einsammel-Tabelle

**Fundort:** Google-Tabelle *Badibeach-App – Fragen an den Vorstand*, Blatt *Beantwortet*;
[Abklärungen](abklaerungen.md#beantwortet)

**Beobachtung:** Im Repo ist K-01.1 «Welcher Bereich macht am meisten Mühe?» und K-01.2 «Muss
etwas zur Saisoneröffnung bereit sein?». In der Tabelle ist es umgekehrt. Beide Fragen sind
beantwortet, die Antworten passen zu beiden Fassungen.

**Ursprung:** Einarbeiten der Antworten aus Runde 1.

**Einschätzung:** Ohne Folgen für den Inhalt. Für Runde 2 die Unterfragen direkt aus den
Abklärungen in die Tabelle übernehmen.

### 2026-11-29 — Die tco-app hat keine Lizenz; Badibeach dürfte geteilten Code ohne den Projektleiter nicht sicher nutzen

**Thema:** Übernahme aus MyTCO

**Fundort:** tco-app (GitHub zeigt keine Lizenz); hier
[Mit MyTCO teilen?](k-11-mytco-teilen.md), Abschnitt «Das grössere Risiko ist die Person»

**Beobachtung:** Beide Repos sind öffentlich, aber ohne Lizenz. Ohne Lizenz bleiben alle Rechte
beim Autor; eine Nachfolge oder der Verein hätten kein belegtes Recht, den Code weiter zu nutzen.
Das gilt auch für bb-app selbst.

**Ursprung:** Liste mit Pro und Kontra zu K-11.

**Einschätzung:** Vor dem ersten Code eine Lizenz für beide Repos wählen (Entscheid des
Projektleiters, gehört dann in eine ADR). Hängt mit ADR-003 zusammen.

### 2026-11-29 — Ob ClubDesk eine Schnittstelle für Mitgliederdaten hat, kann nur der Anbieter sagen

**Thema:** ClubDesk

**Fundort:** [ADR-003, ClubDesk](adr/adr-003-verhaeltnis-zur-tco-app.md#clubdesk); `Annahme K-14.2` in
[Abklärungen](abklaerungen.md#beantwortet) und [Anforderungen](anforderungen/anforderungen.md)

**Beobachtung:** Die Website von ClubDesk dokumentiert keine API und keine Webhooks, nur Import
und Export per CSV und Excel. Ein Vergleichsportal nennt eine API, und es gibt Anbindungen für
Partner (nuLiga). Im Verein kann das niemand beantworten. Bis dahin gilt `Annahme K-14.2`
(Übernahme per CSV-Export, von Hand angestossen).

**Ursprung:** Einarbeiten der Antworten aus Runde 1.

**Einschätzung:** Eine Anfrage beim Support von ClubDesk klärt es. Sie ist nach aussen gerichtet,
also Sache des Projektleiters. Dringend wird sie erst, wenn ADR-003 entschieden wird oder der
Bereich Mitglieder gebaut wird.

### 2026-11-16 — Bei der tco-app fehlt eine Frage wie K-11 an den TCO-Vorstand

**Thema:** Übernahme aus MyTCO

**Fundort:** tco-app `docs/abklaerungen.md`; hier [ADR-003](adr/adr-003-verhaeltnis-zur-tco-app.md)

**Beobachtung:** ADR-003 Option C (eine App für zwei Vereine) braucht auch die Zustimmung des
TCO-Vorstands. In den Abklärungen der tco-app gibt es dazu noch keine Frage.

**Ursprung:** Initialisierung des Repos.

**Einschätzung:** In einer Session der tco-app als neue Frage aufnehmen, wenn Option C nach den
Antworten von Badibeach noch im Rennen ist.

### 2026-11-16 — Die Namensprüfung vor dem Push steht in ADR-001, aber nirgends als Regel oder Hook

**Thema:** Öffentliches Repo

**Fundort:** [ADR-001](adr/adr-001-repo-oeffentlich.md), Konsequenzen; `CLAUDE.md`

**Beobachtung:** ADR-001 sagt, vor jedem Push werde nach Personennamen gesucht. Die Zeile in der
`CLAUDE.md` wurde nach der Aufnahmeregel entfernt (Ablauf, keine Dauerregel). Ein Pre-Push-Hook
oder ein Schritt im Wrap-up fehlt.

**Ursprung:** Review der Initialisierung.

**Einschätzung:** Ein kleiner Pre-Push-Hook mit einer Namensliste aus `intern/` wäre der robuste
Weg; bis dahin hängt es an der Disziplin beim Push. Nachtrag 2026-11-29: Seit
[ADR-005](adr/adr-005-branch-und-release-modell.md) pusht Claude ohne Rückfrage auf seinen
Branch, auch Korrekturen nach einem Review. Die Prüfung steht im Skill `bb-branching` (Schritt 3)
vor jedem Push; ein Hook würde sie von der Disziplin unabhängig machen.

### 2026-11-25 — Ob Vereinslogo und Teaser-Video ins öffentliche Repo dürfen, ist nicht entschieden

**Thema:** Öffentliches Repo

**Fundort:** [`praesentation/README.md`](praesentation/README.md), Abschnitt Ablage; `intern/teaser/`

**Beobachtung:** Das Teaser-Video und das Logo von badibeach.ch liegen nur im gitignorierten
`intern/teaser/`. Damit gibt es vom Video keine Sicherung im Repo, und wer die Quelle neu rendern
will, braucht das Logo von anderswo. K-20 fragt nur nach dem Anforderungsdokument, nicht nach
Logo und Präsentationsmaterial.

**Ursprung:** Session Teaser-Video für den Vorstand.

**Einschätzung:** Nach der Vorführung im Vorstand mündlich klären und K-20 um Logo und Video
ergänzen; bis dahin das Video ausserhalb des Repos sichern.

### 2026-11-25 — Der Glossar-Eintrag «Badge» sagt nichts über Türe und Materialcontainer

**Thema:** Zutritt

**Fundort:** [`glossar.md`](glossar.md), Zeile «Badge»; A-ZUTRITT-01, K-21

**Beobachtung:** Das Glossar beschreibt den Badge als Mitgliederausweis gegen Depot. Dass er
Türe und Materialcontainer öffnet, steht erst in A-ZUTRITT-01, und wie das Schliesssystem
arbeitet, ist unbekannt.

**Ursprung:** Session Teaser-Video für den Vorstand.

**Einschätzung:** Mit der Antwort auf K-21 den Glossar-Eintrag ergänzen; vorher wäre es geraten.
