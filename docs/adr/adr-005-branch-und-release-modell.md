[← ADR-Index](adr-index.md)

# ADR-005: Jede Änderung kommt per Pull Request nach `dev`, ein Release ist der Pull Request `dev` → `main`

**Status:** Entschieden · **Datum:** 2026-11-29

## Kontext

Bisher wurde direkt auf `main` bzw. `dev` committet. Das Projekt arbeitet mit GitHub-Issues, und
mehrere Sessions von Claude Code sollen parallel an verschiedenen Issues arbeiten können. Später
kommen CI, eine Test-Umgebung und der Livebetrieb dazu; bis dahin gilt
[ADR-002](adr-002-erst-klaeren-dann-bauen.md) (keine CI, kein Build).

MyTCO arbeitet schon mit `dev` und `main` und einem Worktree pro Issue (Skill `tco-branching`
der tco-app). Der Projektleiter will für den Abschluss einer Arbeit keine Handgriffe übernehmen:
Er gibt nur das Ok zum Merge.

## Optionen

**Branch-Struktur**

| Option | Dafür | Dagegen |
|--------|-------|---------|
| A: weiter direkt auf `dev` | Kein Aufwand | Parallele Sessions stören sich; kein Review vor dem Merge; später kein Ort für Test vor Live |
| B: Feature-Branches direkt nach `main` | Einfach, ein dauerhafter Branch | Sobald es Test und Live gibt, fehlt die Stufe dazwischen; Umstellung später |
| C: Feature-Branch im Worktree → PR nach `dev`, Release = PR `dev` → `main` | Dieselbe Branch-Struktur wie MyTCO und Munica; parallele Sessions im eigenen Worktree; `dev` und `main` passen schon jetzt zu Test und Live | Zwei dauerhafte Branches; ein Release ist ein eigener Schritt |

**Abschluss einer Arbeit**

| Option | Dafür | Dagegen |
|--------|-------|---------|
| 1: `/ship` von Claude Code | Committet, pusht, eröffnet und beobachtet den PR | Nur der Projektleiter kann es starten, also ein Handgriff pro Änderung; mergt nie |
| 2: Claude schliesst selbst ab, Merge auf Ok im Chat | Kein Handgriff ausser dem Ok; Review und Namensprüfung laufen vor jedem Push in derselben Session | Claude pusht ohne Rückfrage auf seine Branches; die Prüfung vor dem Push hängt am Skill, nicht an einem Hook |

## Entscheidung

**Jede Änderung entsteht in einem eigenen Worktree auf einem Branch ab `origin/dev` und kommt
per Pull Request nach `dev`. Ein Release ist der Pull Request `dev` → `main` (C). Claude schliesst
eine Arbeit selbst ab und mergt auf ein Ok des Projektleiters im Chat (2), Entscheid des
Projektleiters.**

- Ist eine Arbeit fertig und belegt, laufen `merge-reviewer` und die Suche nach Personennamen
  ([ADR-001](adr-001-repo-oeffentlich.md)). Dann committet Claude, pusht den Branch und eröffnet
  den Pull Request gegen `dev`, ohne Rückfrage. Das ist der projekteigene Ablauf für Push im
  Sinn der gemeinsamen `CLAUDE.md`.
- Gemergt wird nur auf ein Ok des Projektleiters im Chat, dann von Claude, immer mit
  Merge-Commit. Danach räumt Claude Worktree und Branch auf.
- `dev` ist der Standard-Branch auf GitHub.
- `main` und `dev` sind auf GitHub geschützt: Änderungen nur per Pull Request, auch für Admins;
  gemergt wird nur, wenn die Prüfungen «Prüfen (Lint, Tests, Build)», «Doku (make docs)» und
  «gitleaks (ganze Historie)» grün sind (wie bei der tco-app auf `main`; eine übersprungene
  Prüfung, etwa «Prüfen» bei reiner Doku, zählt als grün). Das Repo erlaubt nur Merge-Commits
  (kein Squash, kein Rebase) und löscht den Branch nach dem Merge selbst.
- Die CI läuft auf Pull Requests gegen `dev` und `main` und auf Pushes nach `dev` und `main`
  (`.github/workflows/check.yml`).
  **Auslieferung:** Ein Merge nach `dev`, der Code ändert, geht nach grüner CI automatisch auf
  die Test-Umgebung (Server nach [ADR-008](adr-008-hosting-infomaniak-mail-google.md),
  Erstaufbau in [`betrieb/README.md`](../../betrieb/README.md#erstaufbau)). Ein Merge nach
  `main` live ist vorbereitet, aber noch aus (Variable `AUSLIEFERUNG_LIVE`).

Der Ablauf (Start, Abschluss, Merge, Release, Aufräumen) steht im Skill `bb-branching`
(`.claude/skills/bb-branching/SKILL.md`).

## Konsequenzen

- Auch reine Doku geht über einen Pull Request nach `dev`; auf `main` erscheint sie erst mit dem
  nächsten Release.
- Der Skill `session-wrap-up` pusht hier nie nach `main`; es gilt seine Ausnahme für Projekte mit
  Dev/Prod-Trennung.
- Ein offener Pull Request wartet auf das Ok. Kommt es nicht in derselben Session, nennt ihn die
  nächste Session beim Start und fragt danach (Skill `bb-branching`, «Reste anderer Sessions»).
- Keine laufenden Kosten: Schutzregeln für Branches sind für öffentliche Repos gratis.

## Reevaluations-Trigger

- Live wird eingeschaltet: diese ADR und den Release-Abschnitt im Skill `bb-branching`
  nachführen (Prüfung auf Test vor dem Release, Vorbild `tco-branching`).
- Eine Namensprüfung wird vor einem Push vergessen: dann einen Pre-Push-Hook einrichten, der
  die Namen aus `intern/` sucht (heute ein Schritt im Skill `bb-branching`,
  [ADR-001](adr-001-repo-oeffentlich.md)).
- Das Ok pro Pull Request wird zur Last, etwa bei vielen kleinen Doku-Änderungen: Auto-Merge für
  bestimmte Pfade prüfen.
