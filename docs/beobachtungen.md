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

### 2026-11-29 — Die Seite zum E-Mail-Wechsel nennt noch die «Mitgliederverwaltung»

**Thema:** Übernahme aus MyTCO

**Fundort:** `src/routes/profil/email/+page.svelte` (Satz «Dann ändert die Mitgliederverwaltung sie
für dich», geprüft in `tests/e2e/profil.test.ts`), Hilfe-Seite Abschnitt «Eigene Angaben ändern».

**Beobachtung:** Profil und Hilfe sagen seit #11 «der Verein»; die Seite zum E-Mail-Wechsel sagt
noch «Mitgliederverwaltung». Die Hilfe nennt bei «stimmt dein Name nicht» die Mitgliedernummer
nicht, das Profil schon.

**Ursprung:** #11, Code-Review.

**Einschätzung:** Kleine Textangleichung, passt zu #12 (Änderungen melden), wenn dort ohnehin der
Weg zum Verein neu beschrieben wird.

### 2026-11-29 — Einige Tests nach #11 prüfen schwächer, als ihr Titel sagt

**Thema:** Tests

**Fundort:** `tests/e2e/benachrichtigungen.test.ts` (verborgenes Thema `anlaesse`),
`src/lib/server/profil/schnittstellen.db.test.ts` («das Profil ändert weder …»),
`tests/e2e/profil.test.ts` (Namenszeile über `locator('p')`), Testhilfen `selbst` in
`src/lib/server/admin/fairgate.db.test.ts` und `aendertAdresseSelbst` in `tests/e2e/hilfen/login.ts`.

**Beobachtung:** Der Anlässe-Test sieht nur den Standardwert `true`, den auch ein fest eingetragener
Wert ergäbe. Der Schnittstellen-Test prüft nur die Schlüssel der Liste (den eigentlichen Beleg gibt
`routen.test.ts`). Die Namenszeile wird über das Element statt über den Text gesucht. Die zwei
Testhilfen stellen die entfernte Selbständerung nach; sie prüfen keinen Weg der App mehr.

**Ursprung:** #11, Code-Review und `merge-reviewer`.

**Einschätzung:** Die Testhilfen mit #12 löschen, wenn die Liste *Für ClubDesk* kommt; den Anlässe-Test
mit einem Ausgangswert `false` schärfen, sobald jemand die Datei anfasst.

### 2026-11-29 — Datenschutz-Texte versprechen noch Selbständerungen und Themen, die das Profil nicht mehr hat

**Thema:** Datenschutz

**Fundort:** `docs/datenschutzerklaerung.md` (Abschnitte zu Benachrichtigungen und eigenen Angaben;
die App zeigt die Datei unter «Datenschutz»), `docs/datenschutz.md`.

**Beobachtung:** Beide sagen noch, das Mitglied ändere Telefon, Adresse, Lizenznummer und Klassierung
selbst und stelle Mitteilungen je Thema (Anlässe, Verein) ab. Seit #11 ändert es nur E-Mail und
Rufname, und es gibt nur das Thema *Mitteilungen des Vorstands*.

**Ursprung:** #11, Review (`merge-reviewer` und Code-Review).

**Einschätzung:** Die Texte sind ein ruhender Entwurf aus der tco-app und werden mit K-19 (Etappe
*Test beim Vorstand*) angepasst; dabei diese Sätze mitnehmen.

### 2026-11-29 — Mitteilungen zu Anlässen lassen sich senden, aber nicht mehr abbestellen

**Thema:** Mitteilungen

**Fundort:** `src/lib/push/Benachrichtigungen.svelte` (nur Thema `verein`),
`src/lib/server/mitteilung/empfaenger.ts` (Empfänger eines Anlasses nach `thema_anlaesse`).

**Beobachtung:** Seit #11 zeigt das Profil das Thema *Anlässe* nicht mehr; es bleibt für alle Konten
an. Die ruhende Seite *Anlässe* der Verwaltung kann trotzdem Mitteilungen zu einem Anlass senden:
Sie gingen an alle, und niemand könnte sie abbestellen.

**Ursprung:** #11, Review (`merge-reviewer`).

**Einschätzung:** Trifft niemanden, solange es keine Test-Umgebung gibt und die Anlässe ruhen. Mit der
Etappe der Anlässe das Thema wieder anzeigen oder den Versand bis dahin sperren.

### 2026-11-29 — Der Einheitstest «pruefen.sh: alles sicher» lief einmal in die 5 Sekunden

**Thema:** Tests

**Fundort:** `tests/betrieb/server.test.ts`, Test «alles sicher: jede Massnahme ok, letzte Zeile ok,
Exit 0».

**Beobachtung:** In einem Lauf von `make check-schnell` scheiterte der Test am Zeitablauf von 5000 ms
(Vorgabe von Vitest). Einzeln und im nächsten ganzen Lauf grün; die Änderung betraf den Test nicht.

**Ursprung:** #11, lokaler Lauf.

**Einschätzung:** Vermutlich Last durch parallele Testdateien. Tritt es wieder auf, dem Test eine
eigene Zeitgrenze geben.

### 2026-11-29 — E2E «Administration vergibt eine Rolle» scheiterte in der CI einmal am Dialog «Vorstand vergeben»

**Thema:** Tests

**Fundort:** `tests/e2e/verwaltung.test.ts` (Test «A-ROLLE-01, BB-RR-07: Administration vergibt eine
Rolle …», Schritt «Mitglied suchen»), Seite *Rollen*.

**Beobachtung:** Im PR zu #9 lief der Test auf dem PC in der CI in den Zeitablauf: Die Liste
*Vorstand* war aufgeklappt, der Dialog nach dem Klick auf «Vorstand vergeben» aber nicht offen. Beim
erneuten Lauf des Jobs und in drei lokalen Läufen grün. Die Logik ist unverändert aus der tco-app
(früher «Mitglieder-Admin vergeben»).

**Ursprung:** #9, CI-Lauf des PR.

**Einschätzung:** Vermutlich ein Wettlauf zwischen Klick und Aufbau der Seite bei voller
gemeinsamer Testdatenbank (29 Inhaber in der Liste). Beobachten; tritt er wieder auf, im Test vor
dem Klick auf einen geladenen Zustand warten oder den Klick wiederholen, bis der Dialog offen ist.

### 2026-11-29 — DS-05 im Datenschutzkonzept passt nicht mehr zur Vorschau des Vorstands

**Thema:** Datenschutz

**Fundort:** `docs/datenschutz.md` (DS-05), `docs/rollen-und-rechte.md` («Wer darf was»).

**Beobachtung:** DS-05 erlaubt in der Vorschau einer Mitteilung nur Namen, die der Absender ohnehin
sehen darf, und begründet das mit dem Mitglieder-Admin der tco-app. Seit #9 schreibt der Vorstand die
Mitteilungen und sieht in der Vorschau die Namen der Empfänger, ohne Zugang zum Bereich
*Mitglieder*; der Projektleiter hat das so entschieden (29.11.2026).

**Ursprung:** #9, Befund des merge-reviewer.

**Einschätzung:** Bei der Überarbeitung von Datenschutzkonzept und -erklärung (vor *Test beim
Vorstand*, K-19) DS-05 auf den Vorstand umschreiben; beide Dateien nennen noch App-Admin und
Mitglieder-Admin.

### 2026-11-29 — Die Seite Mitteilungen verweist den Vorstand auf die Seite eines Anlasses, die er nicht öffnen kann

**Thema:** Verwaltung

**Fundort:** `src/routes/verwaltung/mitteilungen/+page.svelte` (Seiteninfo), Seite eines Anlasses.

**Beobachtung:** Die Seiteninfo sagt «An einen Teil der Mitglieder geht eine Mitteilung über die
Seite eines Anlasses». Die Anlässe ruhen bei der Administration (Bereich *Mitglieder*); ein Konto,
das nur Vorstand ist, sieht sie nicht. Über die Schnittstelle dürfte es Mitteilungen zu einem Anlass
senden, hat aber keine Seite dafür.

**Ursprung:** #9, Code-Review.

**Einschätzung:** Mit Etappe 5 (Anlässe, Turniere) klären, wem die Anlässe gehören; dann Seiteninfo
und Zugang anpassen.

### 2026-11-29 — Die Prüfung der Testnummern liest bei den Anforderungen die Spalte «Etappe» statt «Status»

**Thema:** Prüfskripte

**Fundort:** `scripts/pruefungen/test-ids.ts` (`umgesetzteIds`), `docs/anforderungen/anforderungen.md`.

**Beobachtung:** `umgesetzteIds` nimmt die letzte Zelle einer Zeile als Status. In den Tabellen der
Anforderungen ist die letzte Spalte aber «Etappe» (Status steht davor). Eine Anforderung mit Status
`umgesetzt` wird darum nie als fällig erkannt; fehlt ihr `BB-A-…`-Beleg, schlägt die Prüfung nicht an.

**Ursprung:** #9, beim Setzen von A-ROLLE-03 und -04 auf `umgesetzt` (Belege sind vorhanden).

**Einschätzung:** Status über die Spaltenüberschrift suchen statt über die Position; mit Test.
Gleiche Funktion vermutlich in der tco-app.

### 2026-11-29 — Der Hauptknopf weicht vom Teaser ab: Limette mit Petrol-Rand

**Thema:** Design

**Fundort:** `src/lib/design/tokens.css`, `src/lib/design/bedienelemente.css`,
[UI-Leitbild](ui-leitbild.md) (Token-Tabelle)

**Beobachtung:** Im Teaser ist der Hauptknopf randlos limettengrün. In der App hätte er so nur
1.03:1 Kontrast zum hellen Hintergrund und wäre nicht barrierefrei; er hat darum einen Rand in
Petrol. Der Projektleiter hat die Variante noch nicht bestätigt.

**Ursprung:** Issue #7, Design-Schritt.

**Einschätzung:** Beim nächsten Blick auf die App bestätigen oder eine andere barrierefreie
Variante wählen (z. B. Petrol-Knopf mit Limette-Schrift).

### 2026-11-29 — Der Pre-Push-Hook sperrt nur `main`, nicht `dev`

**Thema:** Hooks

**Fundort:** Pre-Push-Hook, `CLAUDE.md` (Abschnitt «Branches»)

**Beobachtung:** Die `CLAUDE.md` verbietet Push auf `main` und `dev`; der Hook der tco-app kennt
nur `main` (dort ist `dev` per Branch-Schutz gesperrt). Auf GitHub ist `dev` auch hier geschützt.

**Ursprung:** Issue #7, Abschluss-Review.

**Einschätzung:** Optional `dev` im Hook ergänzen; der Branch-Schutz fängt es ab.

### 2026-11-29 — Datenauskunft gab einmal 500, nicht nachgestellt

**Thema:** Auskunft

**Fundort:** Datenauskunft eines Seed-Mitglieds, lokale Datenbank

**Beobachtung:** Beim Design-Schritt meldete die Datenauskunft für ein Seed-Mitglied einmal
einen 500. Die Nachprüfung über alle 260 Seed-IDs (direkt und per HTTP) blieb ohne Fehler.

**Ursprung:** Issue #7, Abschluss-Review.

**Einschätzung:** Beobachten; bei Wiederauftreten den Stack aus `make dev` sichern.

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

### 2026-11-29 — Ein E2E-Fall der Verwaltung scheiterte einmal

**Thema:** Tests

**Fundort:** `tests/e2e/verwaltung.test.ts`, Fall «#96: … entzieht sich die Rolle»

**Beobachtung:** Der Fall scheiterte einmal auf dem iPhone (Name nicht in der Rückfrage); allein
laufen gelassen war er grün.

**Ursprung:** Issue #7, Kopie der tco-app.

**Einschätzung:** Vermutlich die gemeinsame E2E-Datenbank. Beobachten; tritt es wieder auf,
in der tco-app nachsehen, ob es dort bekannt ist.

### 2026-11-29 — Nach den Schnitten ist toter Code geblieben

**Thema:** Übernahme aus MyTCO

**Fundort:** `src/lib/design/karten.css`, `src/lib/design/verlauf.css` (Stile für Interclub und
CM); `tagText` in `anzeige.ts` und `formatiereDatum` in `datum.ts` (ohne Aufrufer ausser
Tests); Option `bis` bzw. `migriereBis` in `tests/hilfen/eigene-datenbank.ts` (ohne Aufrufer);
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

### 2026-11-29 — Die Suche beim Vergeben von Rollen lädt die ganze Mitgliederliste

**Thema:** Verwaltung

**Fundort:** `src/lib/verwaltung/Spielersuche.svelte`

**Beobachtung:** Die Suche holt bei jeder Eingabe alle aktiven Mitglieder und kürzt im Browser
auf 20 Treffer. In der tco-app begrenzte der Server (über eine Schnittstelle von CM und
Turnierverwaltung, die weggefallen ist).

**Ursprung:** Issue #7, Kopie der tco-app.

**Einschätzung:** Bei rund 200 Mitgliedern unkritisch. Erst ändern, wenn die Liste spürbar
langsam wird.

### 2026-11-29 — Die tco-app weiss nicht, dass Korrekturen an ihren Grundteilen nach Badibeach gehören

**Thema:** Übernahme aus MyTCO

**Fundort:** [ADR-003](adr/adr-003-verhaeltnis-zur-tco-app.md), Konsequenzen; [Übernahme aus MyTCO](uebernahme-mytco.md); tco-app `CLAUDE.md`

**Beobachtung:** ADR-003 verlangt, jede Korrektur an einem kopierten Grundteil in MyTCO auch für
Badibeach zu prüfen. Eine Session in der tco-app liest diese ADR aber nicht; dort steht der
Hinweis nirgends.

**Ursprung:** Wrap-up der Session zu Roadmap und Fundament.

**Einschätzung:** Jetzt relevant: Die Kopie steht (Stand `45086c3` der tco-app, Issue #7).
Eine Zeile in der `CLAUDE.md` oder im Branching-Skill der tco-app, die beim Ändern dieser Pfade
auf die Übernahme-Seite verweist; ändern kann das nur eine Session in der tco-app.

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

### 2026-11-29 — «Annahme K-21» in der Betriebsdatei liest sich als Frage zum Schliesssystem

**Thema:** Zutritt

**Fundort:** `betrieb/geheim.env.example` (Zeile 27); im Code `src/lib/server/einstellungen.ts`,
`src/routes/api/kontakt/+server.ts`, `src/lib/profil/angaben.ts`

**Beobachtung:** Die Markierung «Annahme K-21» stammt aus der tco-app (Ansprechperson bei
Login-Problemen). Im Code ist das nach der Nummernregel richtig (ohne `BB-` gilt die tco-app). In
der Betriebsdatei steht keine solche Regel; dort liest man leicht K-21 von Badibeach, die Frage
zum Schliesssystem, die nun in Priorität 1 steht.

**Ursprung:** `merge-reviewer` zur Hochstufung von K-21.

**Einschätzung:** In der Betriebsdatei «K-21 der tco-app» schreiben oder den Wert auf eine
Badibeach-Frage umstellen, sobald die Etappe *Test beim Vorstand* den Betrieb anpasst.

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

### 2026-11-29 — TypeScript 7 lässt sich nicht installieren, solange svelte-check es nicht zulässt

**Thema:** Abhängigkeiten

**Fundort:** PR #19 (geschlossen), `package.json` (`typescript`, `svelte-check`).

**Beobachtung:** `npm ci` bricht mit ERESOLVE ab: `svelte-check` 4.7.8 lässt TypeScript 7 als Peer
nicht zu. Dependabot schlägt das Update trotzdem vor.

**Ursprung:** Session zum Hosting (ADR-008), Prüfung der Update-PRs.

**Einschätzung:** Warten, bis `svelte-check` TypeScript 7 unterstützt; bis dahin das Major-Update
von TypeScript in der Dependabot-Konfiguration eventuell ignorieren.
