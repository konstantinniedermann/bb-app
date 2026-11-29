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

### 2026-11-29 — Die Prüfung der Testnummern liest bei den Anforderungen die Spalte «Etappe» statt «Status»

**Thema:** Prüfskripte

**Fundort:** `scripts/pruefungen/test-ids.ts` (`umgesetzteIds`), `docs/anforderungen/anforderungen.md`.

**Beobachtung:** `umgesetzteIds` nimmt die letzte Zelle einer Zeile als Status. In den Tabellen der
Anforderungen ist die letzte Spalte aber «Etappe» (Status steht davor). Eine Anforderung mit Status
`umgesetzt` wird darum nie als fällig erkannt; fehlt ihr `BB-A-…`-Beleg, schlägt die Prüfung nicht an.

**Ursprung:** #9, beim Setzen von A-ROLLE-03 und -04 auf `umgesetzt` (Belege sind vorhanden).

**Einschätzung:** Status über die Spaltenüberschrift suchen statt über die Position; mit Test. In
der tco-app ist die Funktion gleich, dort ist «Status» aber die letzte Spalte; betroffen ist nur
Badibeach.

**Verifiziert:** 29.11.2026 gegen `dev` @ `1022cae` — belegt (`scripts/pruefungen/test-ids.ts` →
`umgesetzteIds`, `zellen.at(-1)`; alle Tabellen in `docs/anforderungen/anforderungen.md` enden auf
«Etappe»). Heute fehlt kein Beleg; der Fehler versteckt also gerade keine Lücke.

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

### 2026-11-29 — Nach den Schnitten ist toter Code geblieben

**Thema:** Übernahme aus MyTCO

**Fundort:** `src/lib/design/karten.css`, `src/lib/design/verlauf.css` (Stile für Interclub und
Gespräch); `formatiereDatum` in `datum.ts` (ohne Aufrufer ausser Tests);
Parameter `trotzdem` im `Aktionsdialog` (immer `false`); Zweige für `HISTORIE` in
`scripts/pruefungen/annahmen.ts` (seit `docs/` nicht mehr geprüft wird); Sonderfall
`docs/ui-mockups/` in `scripts/pruefungen/gruener-stand.ts`; Kommentarverweise auf das nicht
kopierte `docs/ci-cd-und-release.md` (`playwright.config.ts`, `vite.config.ts`,
`tests/e2e/neue-version.test.ts`, `betrieb/README.md`, `scripts/ci/osv_malware_gate.py`)

**Beobachtung:** Nach dem Wegschneiden von Interclub, CM, Turnier, Gespräch und Brief hat
dieser Code keinen Nutzer mehr; die Kommentarverweise zeigen auf ein Dokument der tco-app, das
hier fehlt.

**Ursprung:** Issue #7, Kopie der tco-app.

**Einschätzung:** Stehen lassen, bis die Datei ohnehin umgebaut wird (nah am Original bleibt
das Nachziehen einfach), oder gesammelt in einem Schritt aufräumen.

**Ergänzung (#11, Review):** Dazu das Fehlerwort `veraltet` in `Ergebnis` und `VERTRAG` von
`src/lib/profil/angaben.ts` (keine Profil-Schnittstelle liefert es mehr) und veraltete Kommentare
und Skip-Gründe in `tests/e2e/profil.test.ts` (Kopf nennt A-KONTO-02, Skip verweist auf Für
Fairgate), `tests/e2e/verwaltung.test.ts` (Skip des Fairgate-Tests nennt das Profil am Handy) und
ein Grabstein-Kommentar in `tests/e2e/bewegung.test.ts`.

**Verifiziert:** 29.11.2026 gegen `dev` @ `1022cae` — belegt bis auf zwei Posten: `tagText`
(`src/lib/verwaltung/anzeige.ts`) hat Aufrufer (`verwaltung/fairgate`, `verwaltung/einladungen`),
die Option `bis` nutzt `migration-rollen.db.test.ts`; beide sind oben gestrichen. Dazu kommen
`src/lib/ui/Umschalter.svelte` (ohne Importeur; das Leitbild behält ihn bewusst) und die Klassen
`.karte-kopf`, `.karte-teil` in `karten.css`.

### 2026-11-29 — Mit Screenshots schlägt ein Test der Mitgliedschaft auf dem iPhone fehl

**Thema:** Tests

**Fundort:** `tests/e2e/mitgliedschaft.test.ts` (RR-08, Wiedereintritt mit Admin-Rolle),
Hilfe `bild` dort und in `tests/e2e/einlesen.test.ts`

**Beobachtung:** Mit `SCREENSHOTS=…` meldet WebKit bei der ganzseitigen Aufnahme «Refused to apply
a stylesheet … Content Security Policy». Der Test prüft danach «keine Konsolenfehler» und wird rot.
`einlesen.test.ts` und neu `einladungen.test.ts` filtern diese Meldung im Screenshot-Modus
(`ohneScreenshotStil`); `mitgliedschaft.test.ts` nicht. Ohne `SCREENSHOTS` ist alles grün.

**Ursprung:** Issue #8, voller E2E-Lauf mit Screenshots für den PR.

**Einschätzung:** Den Filter als gemeinsame Hilfe nach `tests/e2e/hilfen/seite.ts` ziehen und in
allen Tests mit Screenshots nutzen; klein, aber eigener Schritt.

**Verifiziert:** 29.11.2026 gegen `dev` @ `1022cae` — belegt, mit zwei falschen Prämissen:
`mitgliedschaft.test.ts` filtert im Test «FR-04, A-MITGLIED-03» schon selbst, ungefiltert ist nur
«RR-08: Wiedereintritt …»; und dort ist die Aufnahme nicht ganzseitig. Eine gemeinsame Hilfe gibt es
schon: `tests/e2e/hilfen/seite.ts` → `SCREENSHOT_STIL`, `screenshotLaeuft` (wirkt nur während
`pruefeBildschirm`). Offen ist nur, `bild` darüber laufen zu lassen.

### 2026-11-29 — Einladungen vor dem echten Versand nachschärfen

**Thema:** Verwaltung

**Fundort:** `src/lib/server/admin/einladung.ts` (`ladeEin`),
`src/routes/verwaltung/einladungen/+page.svelte`, `src/lib/server/admin/auskunft.ts`

**Beobachtung:** Aus dem Review von #8, bewusst nicht im Fundament gebaut:
(1) Der Versand läuft nacheinander in einer Anfrage; bei 150+ Mitgliedern dauert sie Minuten und
kann hinter einem Proxy abbrechen, obwohl die Mails rausgehen. Die Mitteilungen senden parallel
über den Pool (`nebeneinander`, `sendeMail`). Bei einem ausgefallenen Mailserver wartet jede Mail
ihr Zeitlimit ab; nach mehreren Fehlern hintereinander abbrechen wäre besser.
(2) Während des Laufs zeigt der Dialog kein «Wird gesendet …»; «Abbrechen» schliesst nur den Dialog.
(3) Der Status wird einmal vor der Schleife gelesen; wer während eines langen Laufs austritt,
bekommt die Mail noch.
(4) Die Datenauskunft zeigt *eingeladen am* nicht (Code der Auskunft ruht bis Etappe 2).
(5) Wer bei einer erneuten Einladung nicht gesendet wurde, bleibt auf dem alten Datum und ist in
der Liste nicht zu erkennen.

**Ursprung:** Issue #8, abschliessender Code-Review und `merge-reviewer`.

**Einschätzung:** Mit dem echten Mailversand in *Test beim Vorstand* angehen, spätestens vor dem
Start für alle; (4) gehört zur Anpassung der Auskunft in Etappe 2.

**Verifiziert:** 29.11.2026 gegen `dev` @ `1022cae` — belegt, alle fünf Punkte
(`src/lib/server/admin/einladung.ts` → `ladeEin`, eine Schleife nacheinander, ein Lesen des Status
davor, `eingeladenAm` nur bei Erfolg; `Aktionsdialog` ohne Hinweis während des Laufs; `auskunft.ts`
→ `ladeAuskunft` ohne `eingeladenAm`). Zu (1): Die Einladungen bekommen den Pool-Versender schon,
nutzen ihn aber nacheinander. Dazu, Wirkung ungeprüft: `holePoolMailer` übergibt
`erstelleSmtpMailer` ein Objekt, die festen Zeitlimits (`ZEITLIMITS`) setzt dieser aber nur bei
einer Adresse als Text.

### 2026-11-29 — Die gesammelten Updates aus #18 brauchen eine Neuformatierung, und auf dem iPhone erscheint manchmal ein Konsolenfehler

**Thema:** Abhängigkeiten

**Fundort:** PR #18 (11 kleinere Updates, u. a. `@sveltejs/kit` 3.2.0 → 3.4.1, `svelte` 5.57.3 →
5.59.2, `prettier-plugin-svelte` 4.1.1 → 4.2.0); `tests/e2e/hilfen/seite.ts`
(`sammleKonsolenfehler`); lokaler Worktree `.claude/worktrees/updates-nov`, Branch
`fix/updates-nov` (ungepusht).

**Beobachtung:** Die CI von #18 ist rot. (1) `prettier-plugin-svelte` 4.2.0 formatiert 35
Svelte-Dateien anders (u. a. Text in Tasten auf eigener Zeile); `prettier --write` behebt das, der
Stand liegt im Worktree. (2) Mit den Updates meldete WebKit (Projekt *iphone*) in einem vollen
`make check` bei drei Tests den Konsolenfehler «The provided value is non-finite»
(A-MITGLIED-02 «Neuen Stand laden», A-ROLLE-01, Schriftzug mit Rückfrage), in einer Wiederholung
3 von 3 Mal bei A-MITGLIED-02; in vier späteren Wiederholungen nicht mehr. Mit `@sveltejs/kit`
3.2.0 lief A-MITGLIED-02 3 von 3 Mal grün; ob der Build dabei frisch war, ist nicht belegt. In der
CI von #18 scheiterte zudem «neue Version» auf dem iPhone mit «Importing a module script failed».

**Ursprung:** Session zum Hosting (ADR-008), Prüfung der Update-PRs vor dem Merge.

**Einschätzung:** Ursache offen; Verdacht auf die Änderung beim Neuladen der Seitendaten in
SvelteKit 3.3/3.4 (`invalidate`) oder auf Svelte 5.59. Aufschluss gäbe wohl der Fehler mit Stack
(Konsole und `pageerror`) und ein Vergleich der Versionen einzeln bei voller Testreihe.

**Verifiziert:** 29.11.2026 gegen `dev` @ `1022cae` — belegt, Zahlen je Stand: Die CI von #18 meldet
34 Dateien (Basis des PR), der Stand im Worktree formatiert 35 (dazu kam
`verwaltung/einladungen/+page.svelte`). `fix/updates-nov` hat zwei Commits, ist nicht gepusht und
liegt hinter `dev`; nach dem Nachziehen Prettier neu laufen lassen. «non-finite» steht in keinem
CI-Log; der Lauf ist nur lokal bezeugt. Die Ursache ist offen. Offen ist, ob die Session, der der
Worktree gehört, ihn nachzieht oder verwirft.