[← Übersicht](index.md)

# Beobachtungen

Posteingang für Befunde, die **kein eigener Vorgang** sind: Dinge, die beim Arbeiten an etwas
anderem auffallen, aber weder in den laufenden Scope gehören noch ein GitHub-Issue rechtfertigen.
Ausgewertet wird gemeinsam über den Skill `beobachtungen-auswerten`.

Letzte Auswertung: 29.11.2026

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

### 2026-11-29 — Die Annahmen-Prüfung liest die Doku von Badibeach nicht

**Thema:** Prüfskripte

**Fundort:** `scripts/pruefungen/annahmen.ts`; [ADR-003](adr/adr-003-verhaeltnis-zur-tco-app.md),
[ADR-004](adr/adr-004-technik-wie-tco-app.md), [Anforderungen](anforderungen/anforderungen.md),
[Fachmodell](fachmodell.md), [Rollen und Rechte](rollen-und-rechte.md), [Roadmap](roadmap.md),
[Übernahme aus MyTCO](uebernahme-mytco.md), [arc42](arc42.md),
[Präsentationen](praesentation/README.md)

**Beobachtung:** Auf die Doku angewendet meldet `annahmen.ts` die `Annahme K-14.2` an der schon
beantworteten Frage K-14.2 (ADRs, Anforderungen, Fachmodell, Rollen, Roadmap, Übernahme-Seite,
arc42) und in `docs/praesentation/README.md` K-02, K-03 und K-13. Die Regel der tco-app
«beantwortet heisst auflösen» kennt keine Annahme, die an einer beantworteten Frage hängt (hier:
Abgleich per CSV, bis #4 geklärt ist). Darum prüft das Skript `docs/` vorerst nicht.

**Ursprung:** Issue #7, Kopie der tco-app.

**Einschätzung:** Konvention klären (z. B. die Annahme an #4 statt an K-14.2 hängen), dann
`docs/` wieder prüfen lassen.

**Verifiziert:** 29.11.2026 gegen `dev` @ `1022cae` — belegt (`scripts/pruefungen/annahmen.ts` →
`sammleMarkierungen` überspringt `docs/`). Der Eintrag reicht nicht: Das Skript zählt seit der
Übernahme nur Markierungen mit `BB-` (`ID_BB`), die Doku schreibt nach der Regel `Annahme K-NN:`
ohne Präfix; `docs/` wieder einzuschliessen allein gäbe keinen Treffer. Und `docs/datenschutz.md`
trägt noch Fragenummern der tco-app, die mit Fragen von Badibeach zusammenfielen. Offen ist nur die
Entscheidung über die Schreibweise; zurück, wenn das Datenschutzkonzept auf Badibeach angepasst ist
(K-19).

### 2026-11-29 — Auf dem iPhone erschien mit den Updates aus #18 manchmal ein Konsolenfehler

**Thema:** Abhängigkeiten

**Fundort:** Updates aus #18 (u. a. `@sveltejs/kit` 3.2.0 → 3.4.1, `svelte` 5.57.3 → 5.59.2);
`tests/e2e/hilfen/seite.ts` (`sammleKonsolenfehler`).

**Beobachtung:** Mit den Updates meldete WebKit (Projekt *iphone*) in einem vollen `make check`
bei drei Tests den Konsolenfehler «The provided value is non-finite» (A-MITGLIED-02 «Neuen Stand
laden», A-ROLLE-01, Schriftzug mit Rückfrage), in einer Wiederholung 3 von 3 Mal bei A-MITGLIED-02;
in vier späteren Wiederholungen nicht mehr. Mit `@sveltejs/kit` 3.2.0 lief A-MITGLIED-02 3 von 3 Mal
grün; ob der Build dabei frisch war, ist nicht belegt. In einer frühen CI von #18 scheiterte zudem
«neue Version» auf dem iPhone mit «Importing a module script failed».

**Ursprung:** Session zum Hosting (ADR-008), Prüfung der Update-PRs vor dem Merge.

**Einschätzung:** Ursache offen; Verdacht auf die Änderung beim Neuladen der Seitendaten in
SvelteKit 3.3/3.4 (`invalidate`) oder auf Svelte 5.59. Aufschluss gäbe wohl der Fehler mit Stack
(Konsole und `pageerror`) und ein Vergleich der Versionen einzeln bei voller Testreihe.

**Verifiziert:** 30.11.2026 mit denselben Versionen wie beim Auftreten (Lock-Datei gleich wie
`7d5aea6`), nachgezogen auf `dev`, nicht reproduziert: zwei volle `make check` (je 408 E2E), die
drei betroffenen Dateien und «neue Version» je 10 Mal auf *iphone* (280 Läufe), die ganze Reihe
*iphone* 2 Mal (268 Läufe), kein Treffer für «non-finite» oder «Importing a module» in den Logs. Die
CI von #18 auf `9e1f4e6` war in allen E2E-Jobs grün. Die Updates kommen über `fix/updates-dez` nach `dev`; die
Neuformatierung für `prettier-plugin-svelte` 4.2.0 ist erledigt. Tritt der Fehler wieder auf: zuerst
an den ersten Start im frischen Worktree denken (langsame Skripte, Zeitgrenzen), dann den Stack
sichern.
