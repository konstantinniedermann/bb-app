# Badibeach-App — Projektkontext für Claude Code

> Worum es geht → `README.md`, alle Dokumente → `docs/index.md`.

## Code — Dauerregel

- Code, Dependencies und Build nur für eine Etappe der `docs/roadmap.md`, deren Spalte
  «Wartet auf» erledigt ist oder für deren offene Fragen der Projektleiter eine Annahme
  freigegeben hat (`docs/adr/adr-006-etappen-statt-codesperre.md`). Für alles andere
  nur Doku, Fragen, ADRs und Klickentwürfe.

## Übernahme aus MyTCO — Dauerregel

- Vor jeder Kernfunktion und jedem grösseren Feature, schon beim Planen, zuerst in der tco-app
  (MyTCO, lokal `tco-app` neben dem Hauptordner, sonst
  github.com/konstantinniedermann/tco-app) prüfen, ob es dort gebaut oder entschieden ist. Gibt es das, wird
  es übernommen oder kopiert und nur angepasst, was bei Badibeach anders ist. Ein Neubau braucht
  eine Begründung im Plan oder in der ADR. Begründung → ADR-003, Konsequenzen.

## Mitgliederdaten — Dauerverbote

- Nie echte Mitgliederdaten (Namen, Adressen, Geburtsdaten, Kontaktdaten) in Repo, Tests,
  Fixtures, Seed-Daten, Issues, Logs oder Screenshots. Testdaten zu Personen sind erfunden.
- Nie Exporte, Mitgliederlisten, Reservations- oder Helferpläne mit Namen ins Repo kopieren.
  Echte Vereinsunterlagen, auch Originaldokumente mit Metadaten, liegen nur im gitignorierten
  Ordner `intern/`.
- Personen aus dem Verein werden in Doku, Commits und Issues mit ihrer Rolle benannt
  (Co-Präsidium, Kommunikation, Events, Turniere, Projektleiter), nie mit Namen. Einzige
  Ausnahme: der Rechteinhaber in `LICENSE` (ADR-007); die Namensprüfung lässt diese Zeile stehen.

## Branches — Dauerregeln

- Nie direkt auf `main` oder `dev` committen oder pushen. Jede Änderung entsteht in einem
  eigenen Worktree unter `.claude/worktrees/` auf einem Branch ab `origin/dev`; der Hauptordner
  bleibt auf `dev`.
- Claude schliesst eine fertige Arbeit selbst ab: nach `merge-reviewer` und der Suche nach
  Personennamen committen, den Branch pushen und den Pull Request gegen `dev` eröffnen, ohne
  Rückfrage. Nur die Pfade der Änderung stagen, nie `git add -A` oder `git add .`;
  Commit-Präfixe nach Konvention.
- Gemergt wird nur auf ein Ok des Projektleiters im Chat; dann mergt Claude, immer mit
  Merge-Commit, nie Squash. Nach `main` kommt nur der Release-PR aus `dev`, ebenfalls nur auf
  sein Ok.
- Ablauf (Start, Abschluss, Merge, Release, Aufräumen) → Skill `bb-branching`.

## Fragen an den Verein

- Fragen an den Verein stehen nur in `docs/abklaerungen.md` (Aufbau und Prioritäten dort).
  Wer ohne Antwort weiterarbeitet, markiert die Annahme mit `Annahme K-NN:`.

## Context-Scopes

Welche Pfade bei welcher Aufgabe zu laden sind → `docs/context-scopes.md`.
