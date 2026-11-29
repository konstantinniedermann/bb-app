# Badibeach-App — Projektkontext für Claude Code

> Für alle Aktionen → `make help`. Worum es geht → `README.md`, alle Dokumente → `docs/index.md`.

## Code — Dauerregeln

- Code, Dependencies und Build nur für eine Etappe der `docs/roadmap.md`, deren Spalte
  «Wartet auf» erledigt ist oder für deren offene Fragen der Projektleiter eine Annahme
  freigegeben hat (`docs/adr/adr-006-etappen-statt-codesperre.md`). Für alles andere
  nur Doku, Fragen, ADRs und Klickentwürfe.
- Code einer späteren Etappe, der mit der Übernahme aus MyTCO gekommen ist, bleibt bis zu seiner
  Etappe unverändert, ausser eine Änderung der laufenden Etappe trifft ihn zwingend (z. B. ein
  entferntes Feld oder eine entfernte Tabelle).
- Vor Svelte- oder SvelteKit-Code die aktuelle Doku holen: über den Svelte-MCP-Server
  (`.mcp.json`), ohne ihn über svelte.dev/llms.txt; nie aus dem Gedächtnis.
- Unter `src/routes` keine Server-Dateien ausser `+server.ts`; keine Form Actions,
  keine Remote Functions (Bauregel →
  [ADR-002 der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/adr/adr-002-sveltekit-postgresql.md)).
- Oberfläche nur aus den Tokens und Bausteinen von `docs/ui-leitbild.md`; was dort fehlt,
  kommt erst ins Leitbild, dann in den Code.
- Nummern im Code und in Tests (`FR-`, `RR-`, `A-`, `N-`, `DS-`, `K-`) ohne `BB-` davor meinen
  die tco-app und bleiben unverändert. Badibeach-eigene Markierungen tragen das Präfix `BB-`
  (`BB-FR-NN`, `BB-RR-NN`, `BB-A-…`, `Annahme BB-K-NN:`); nur sie zählen die Prüfskripte.

## Übernahme aus MyTCO — Dauerregel

- Vor jeder Kernfunktion und jedem grösseren Feature, schon beim Planen, zuerst in der tco-app
  (MyTCO, lokal `tco-app` neben dem Hauptordner, sonst
  github.com/konstantinniedermann/tco-app) prüfen, ob es dort gebaut oder entschieden ist. Gibt es das, wird
  es übernommen oder kopiert und nur angepasst, was bei Badibeach anders ist. Ein Neubau braucht
  eine Begründung im Plan oder in der ADR. Begründung → ADR-003, Konsequenzen.

## Server — Bauregeln

- Eine Route (`+server.ts`) ruft genau eine Schnittstellen-Funktion auf und reicht ihr die
  Dienste. Nie Datenbank, Fachlogik oder Rechteprüfung in der Route.
- Rechte prüft nur der Server. Jede Schnittstelle der Verwaltung läuft über `liest` oder
  `schreibt` aus `src/lib/server/admin/rechte.ts` und steht in einer der Schnittstellen-Listen;
  unter `api/admin/` gibt es keine Schnittstelle ausserhalb der Listen. Keine neue Schnittstelle
  prüft Rollen selbst. Typen, die ein anderes Modul braucht, stehen nicht in einer
  Schnittstellen-Datei.
- Fachfunktionen kennen kein HTTP: Sie bekommen Datenbank und Zeit hineingereicht und geben ein
  Ergebnis-Wort zurück. Statuscode und Antwort bauen nur Schnittstellen-Dateien, ihre
  Antwort-Hilfen, die Rechteprüfung und der Riegel der Ansicht, nie eine Fachfunktion. Sie nehmen
  dafür die Bausteine aus `src/lib/server/http.ts` (Antwort, JSON-Prüfung, Körper lesen,
  Standardantworten); kein Themen-Modul baut sie nach. Ausgenommen sind Datei-Antworten wie die
  Kalender-Datei.
- Fehlerantworten haben eine Form, `{ fehler, felder? }`; Zusatzangaben nur, wo
  `src/lib/fehler.ts` sie für ein Wort nennt. Fehlerwörter kommen nur aus dieser Liste, die Server
  und Oberfläche teilen.
- Im Server (unter `src/`, ohne Tests) entstehen Dienste, Mail- und Push-Versender nur in
  `src/lib/server/dienste.ts`; Skripte und Tests bauen ihre eigenen.
- Die Importrichtung zwischen den Server-Modulen setzt ESLint durch; eine Ausnahme in
  `AUSNAHMEN` (`eslint.config.js`) nur mit Entscheid des Projektleiters.
- Die Zeit kommt über die Dienste (`jetzt`), nie direkt aus `new Date()`.
- Schreibende Schnittstellen nehmen nur JSON an.
- Logs enthalten nur feste Texte: nie Fehlermeldungen, Eingaben, Adressen oder Codes.
- Migrationen fügen nur hinzu. Eine schon eingespielte Migration wird nie neu erzeugt; eine
  Änderung kommt als neue Migration.

## Oberfläche — Bauregeln

- Seiten sprechen mit dem Server nur über die Abruf-Module ihres Themas (`src/lib/<thema>/`).
  Statuscodes deutet nur der Abruf-Baustein (`src/lib/abruf.ts`); ein einzelner Abruf gibt
  `{ art }` zurück. Abläufe aus mehreren Anfragen (Passkey, Push auf dem Gerät) und Lade-Hilfen
  («Daten oder `null`», Wahrheitswert) dürfen eine andere Form haben.
- Unter `src/` steht kein Aufruf `fetch(…)`: In der Oberfläche holen nur die Abruf-Module Daten,
  mit `holen` über `src/lib/abruf.ts`; der Server bekommt `holen` hineingereicht.
- Fehlende Sitzung, Rolle oder Bestätigung behandelt nur der Wächter
  (`src/lib/login/waechter.ts`), in der Ladefunktion und nach einer Aktion; keine Seite schreibt
  die Umleitung zum Login selbst. Das erste Laden einer Seite steht in `+page.ts`; im Baustein
  nur erneutes Laden nach Eingabe oder Aktion. Ausnahmen: die Seite `willkommen` leitet nach dem
  Gerät zum Login, die zwei Push-Bausteine laden ihren Stand selbst.
- Eine neue Aktion mit Rückfrage nutzt den `Aktionsdialog` (Verwaltung); keine neue Sperre und
  Antwort-Verzweigung von Hand. Der Bestand von Hand bleibt, bis eine Seite ohnehin umgebaut wird.
- Ausblenden ist kein Schutz: Was die Oberfläche nicht zeigt, weist der Server trotzdem ab.
- Stile stehen nur unter `src/lib/design/`; kein `<style>` in Bausteinen. Die Dateien importiert
  nur das Wurzel-Layout, in fester Reihenfolge. Neue Regeln kommen in die Datei ihres Bausteins.

## Tests

- Jede Änderung am Verhalten beginnt mit einem Test, der vorher rot war.
- Tests prüfen Verhalten: Kein Test liest Quelltext der App, kein Schnappschuss-Vergleich. Die
  Struktur prüfen nur ESLint und die Prüfskripte unter `scripts/`.
- Fachlogik läuft im Test gegen die echte Datenbank; Attrappen nur für Mail, Push, Uhr und Abruf.
- E2E nur über `make e2e` bzw. `npm run e2e`. Elemente über Rolle und Beschriftung suchen; über
  Element oder CSS-Klasse nur, wo es weder Rolle noch Beschriftung gibt. Keine festen Wartezeiten.
- Eine neue Schnittstelle kommt in die Liste ihres Moduls. Eine neue Liste der Verwaltung kommt
  in `tests/hilfen/verwaltungs-listen.ts` und in die Tabelle der Bauregel; eine neue Liste der
  Mitglieder in `tests/hilfen/mitglieder-listen.ts`.
- Ein Test, der eine Regel von Badibeach belegt, nennt ihre Nummer mit `BB-` (`BB-FR-NN`).
- Nie zwei Builds oder Prüfläufe (`make check`, `make e2e`, `npm run build`) gleichzeitig im
  selben Ordner.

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
  Wer ohne Antwort weiterarbeitet, markiert die Annahme in der Doku mit `Annahme K-NN:`, in
  Code und Tests mit `Annahme BB-K-NN:`.

## Context-Scopes

Welche Pfade bei welcher Aufgabe zu laden sind → `docs/context-scopes.md`.
