---
name: bb-branching
description: 'Use when working in bb-app (Badibeach-App) on an issue or any change, or ending a session there — Worktree anlegen, Branch ab origin/dev, Abschluss mit Push und Pull Request durch Claude, Merge nach dev auf Ok, Release dev → main, Worktree und Branch aufräumen. Triggers on "wir starten", "neues Issue", "Issue #", "Worktree", "Branch", "Pull Request", "PR", "mergen", "nach dev mergen", "Release", "dev nach main", "aufräumen", "wrap up", "Session beenden", "pushen". Nur für bb-app.'
---

# bb-branching — Ablauf pro Änderung und Release dev → main

Abgeleitet aus `tco-branching` (tco-app), ohne Versionsnummern und ohne Auslieferung nach Live,
solange es kein nummeriertes Release gibt und Live aus ist (`docs/roadmap.md`, ADR-006). Ein
Merge nach `dev` mit Code geht automatisch auf Test (`betrieb/README.md`). Begründung →
`docs/adr/adr-005-branch-und-release-modell.md`. Die Dauerregeln
(nie direkt auf `main` oder `dev`, nie `git add -A`, nur Merge-Commit, Merge nur auf Ok) stehen in
`CLAUDE.md` und werden hier nicht wiederholt.

## Arbeitsmodell

- **Hauptordner** (der erste Eintrag in `git worktree list`) steht immer auf `dev`. Dort wird nur
  aufgeräumt und released, nie gearbeitet.
- **Jede Session** arbeitet in einem eigenen Worktree unter
  `<Hauptordner>/.claude/worktrees/<name>` (gitignoriert): `issue-NNN`, ohne
  Issue ein Kurzname.
- **Abschluss durch Claude:** Ist die Arbeit fertig und belegt, committet Claude, pusht den
  Branch und eröffnet den PR gegen `dev` (Standard-Branch), ohne Rückfrage. Der Projektleiter
  übernimmt keine Handgriffe; `/ship` wird hier nicht verwendet.
- **Gemergt wird nur auf Ok des Projektleiters im Chat**, dann von Claude. Auf GitHub ist nur
  «Create a merge commit» möglich. `main` und `dev` sind geschützt: Ein Push dorthin wird
  abgewiesen, auch für Admins.

## Prüfungen und CI

- **Hooks:** `core.hooksPath` zeigt auf `.githooks` und gilt für alle Worktrees des Repos;
  `make hooks` ist pro Worktree nicht nötig (nur einmal im Hauptordner, falls
  `git config core.hooksPath` leer ist).
- **pre-commit:** Secret-Scan (gitleaks), dann bei reiner Doku `make docs`, sobald Code dabei ist
  `make check-schnell` (Doku, Lint, Svelte-Check, Prüfskripte, Einheitstests).
- **pre-push:** Kein Push auf `main`. Enthält der Push Code, läuft `make check`, ausser der
  Stand ist schon grün geprüft und seither kam nur Doku dazu (gemerkter grüner Stand).
- **CI:** `check.yml` und `secret-scan.yml` laufen auf jedem PR gegen `dev` oder `main` und auf
  Pushes nach `dev` und `main`, nicht auf Feature-Branches.
- **Vor dem PR:** `make check` grün (bei reiner Doku genügt `make docs`). Nie `--no-verify`.

## Pro Änderung

**1 — Start (Session läuft im Hauptordner):**

```bash
M=$(git worktree list | head -1 | cut -d' ' -f1)
git -C $M fetch origin
git -C $M worktree add .claude/worktrees/issue-NNN -b <typ>/issue-NNN origin/dev
gh issue edit NNN -R konstantinniedermann/bb-app --add-label in-arbeit
```

`<typ>` ist das Commit-Präfix (`docs`, `feat`, `fix`, `refactor`, `test`). Shell-Variablen wie
`M` überleben zwischen zwei Bash-Aufrufen nicht: jeden Block als einen Aufruf ausführen. Danach
mit dem Tool `EnterWorktree` und **`path`** in den Worktree wechseln (nicht mit `name`). Ab da
gelten Pfade relativ zum Worktree; der Hauptordner wird bis zum Aufräumen nicht angefasst. Aus
dem Worktree heraus weist Claude Code `git -C <Hauptordner>` ab.

**2 — Arbeiten:** Änderungen im Worktree. Commits sind erlaubt, gepusht wird erst in Schritt 3.
Zum Nachweis gehört `make check` grün; bei Doku, dass alle neuen und geänderten Links auf
existierende Dateien zeigen (`make docs`).

**3 — Abschluss:** Agent `merge-reviewer` über die Änderung, Befunde beheben. Vor **jedem** Push,
auch bei Korrekturen danach, gilt ADR-001: Im Diff gegen `origin/dev` nach Personennamen suchen
(die Namen kennt die Session aus `intern/` und der Einsammel-Tabelle; Testpersonen sind
erfunden). Dann committen, `dev` einmergen (Konflikte lösen) und pushen:

```bash
git add <Pfade der Änderung>
git commit -F - <<'EOF'
<typ>: …
EOF
git fetch origin && git merge origin/dev
git push -u origin <typ>/issue-NNN
gh pr create -R konstantinniedermann/bb-app --base dev --title "<typ>: …" --body-file - <<'EOF'
…
EOF
```

Gehört die Arbeit zu einem Issue, steht `Closes #NNN` in der PR-Beschreibung. Auf die CI des
PRs warten (`gh pr checks <N> -R konstantinniedermann/bb-app --watch`); ist sie rot, beheben und
neu pushen. Dem Projektleiter den Link zum PR geben, kurz sagen, was drin ist, und nach dem Ok
fragen.

**4 — Merge:** Nur auf Ok des Projektleiters im Chat, für genau diesen PR. Dann mergt Claude:

```bash
gh pr merge <N> -R konstantinniedermann/bb-app --merge
```

**5 — Aufräumen direkt nach dem Merge:** Worktree mit `ExitWorktree` (`keep`) verlassen, dann im
Hauptordner:

```bash
M=$(git worktree list | head -1 | cut -d' ' -f1)
git -C $M status --short                      # muss leer sein
git -C $M pull --ff-only origin dev
git -C $M worktree remove .claude/worktrees/issue-NNN
git -C $M branch -d <typ>/issue-NNN
git -C $M fetch --prune origin
gh issue edit NNN -R konstantinniedermann/bb-app --remove-label in-arbeit
```

Den Branch auf GitHub löscht GitHub nach dem Merge selbst (Einstellung «Automatically delete
head branches»).

`Closes #NNN` schliesst das Issue beim Merge nach `dev`, weil `dev` der Standard-Branch ist.
Prüfen, welche Issues dadurch frei werden (`Blocked by:` im Body).

## Release `dev` → `main` (bewusste Entscheidung des Projektleiters)

1. Skill `doku-audit` im Worktree eines Release-Branches ab `origin/dev`; Kleinigkeiten dort
   beheben, alles andere in `docs/beobachtungen.md`; Abschluss wie oben per PR nach `dev`.
2. Release-PR im Hauptordner:

   ```bash
   gh pr create -R konstantinniedermann/bb-app --base main --head dev --title "Release: …" --body-file <datei>
   ```

3. Mergen nur mit Ok des Projektleiters für genau dieses Release:
   `gh pr merge <N> -R konstantinniedermann/bb-app --merge`.

Kein Realign von `dev` auf `main`: `dev` ist geschützt, und der Merge-Commit auf `main` stört den
nächsten Release-PR nicht.

Die CI läuft auch auf dem Release-PR; gemergt wird nur, wenn sie grün ist. **Sobald Live
eingeschaltet wird** (ADR-005, Reevaluations-Trigger): Diesen Abschnitt um die Prüfung auf Test und die
Freigabe vor dem Release ergänzen, Vorbild `tco-branching`.

## Session-Ende

Skill `session-wrap-up` gilt, aber **ohne** dessen `git push origin main`; Beobachtungs-Einträge
kommen wie jede Änderung über einen PR. Offene PRs nennt Claude im Bericht und fragt nach dem Ok. Am Ende steht kein gemergter Worktree und kein gemergter
Branch mehr. Nicht fertige Arbeit bleibt ungepusht im Worktree, committet oder nicht (abweichend
von «nichts uncommitted» im Wrap-up), und kommt in den Bericht. Wird sie abgegeben (niemand führt sie
weiter), `in-arbeit` am Issue entfernen.

## Konflikte in `docs/beobachtungen.md`

Parallele Sessions hängen unter «Offen» an: bei einem Konflikt beide neuen Einträge behalten.
Auf der anderen Seite gelöschte Einträge bleiben gelöscht (eine Auswertung hat sie erledigt).
Kein `merge=union`: Es holt gelöschte Einträge still zurück.

## Reste anderer Sessions

Bei Session-Start und Wrap-up, aus dem Hauptordner (vorher `ExitWorktree` mit `keep`): Offene
Pull Requests nennt Claude dem Projektleiter und fragt nach dem Ok
(`gh pr list -R konstantinniedermann/bb-app --state open`).
Worktrees und Branches, deren Branch in einem Merge-Commit auf `origin/dev` steht und deren
Worktree sauber ist, gehören niemandem mehr und werden wie in Schritt 5 entfernt. Vorher im
Worktree `git status --short` prüfen. Alles andere stehen lassen und im Bericht nennen.

```bash
M=$(git worktree list | head -1 | cut -d' ' -f1)
git -C $M fetch --prune origin
git -C $M log origin/dev --merges --format=%s | grep -E "^Merge (branch|pull request)"
git -C $M worktree list
```
