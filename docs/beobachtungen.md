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

### 2026-11-30 — Domain-Weiche auf Test lässt auch Gruppenadressen @badibeach.ch durch

**Thema:** Datenschutz

**Fundort:** `src/lib/server/login/mail.ts` (`weicheNachDomain`);
[Datenschutzkonzept, Test beim Vorstand](datenschutz.md#test-beim-vorstand)

**Beobachtung:** Auf Test geht jede Adresse `@badibeach.ch` echt hinaus, auch eine Gruppe oder ein
Verteiler. Wer das Test-Passwort hat, kann sich im Mail-Fänger als erfundene Administration
anmelden, ein Mitglied mit einer Gruppenadresse anlegen und eine Mitteilung schicken; über
«E-Mail ändern» geht ein Code an eine frei eingetippte Adresse der Domain. Heute schützt nur die
Regel im Datenschutzkonzept («keine Gruppenadressen»), nicht die App.

**Ursprung:** Review `merge-reviewer` zu PR #41.

**Einschätzung:** Bewusst so gewählt (Domain statt Liste, Entscheid Projektleiter). Falls nötig:
feste Liste einzelner Adressen statt Domain, kleine Änderung an Einstellung und Weiche.

### 2026-11-30 — lib.sh entfernt die neuen Mail-Variablen nicht aus der Shell

**Thema:** Betrieb

**Fundort:** `betrieb/bin/lib.sh` (`unset MAIL_NUR_AN`)

**Beobachtung:** `MAIL_NUR_AN` wird aus der Shell des Aufrufers entfernt, `MAIL_ECHT_DOMAIN` und
`BB_SMTP_ECHT_URL` nicht. Ein Wert, der in der Shell liegt, erreicht Compose. Auf Live startet die
App dann nicht (es fehlt `MAIL_NUR_AN`); echter Versand ist dort ausgeschlossen.

**Ursprung:** Review `merge-reviewer` zu PR #41.

**Einschätzung:** Gering; mitnehmen, wenn `lib.sh` ohnehin geändert wird (der Test dazu braucht
eine Erweiterung des Ersatz-docker in `tests/betrieb/hilfe.ts`).

### 2026-11-30 — Probelauf der Testgruppe verspricht noch Versand in CH/EU

**Thema:** Datenschutz

**Fundort:** [Datenschutzkonzept, Testgruppe](datenschutz.md#testgruppe) (Teil aus MyTCO)

**Beobachtung:** Der aus MyTCO kopierte Probelauf mit Personas sagt «Versand über einen Anbieter
in der Schweiz oder EU» und echte Mails an private Adressen der Testpersonen. Auf Test gehen
echte Mails jetzt nur an `@badibeach.ch`, über Google. Der Abschnitt ist als «noch nicht
angepasst» markiert.

**Ursprung:** Review `merge-reviewer` zu PR #41.

**Einschätzung:** Anpassen oder streichen, sobald feststeht, ob Badibeach einen Probelauf mit
Personas macht.

### 2026-11-30 — Pool-Versender ohne Zeitlimits, jetzt auch zum Relay von Google

**Thema:** Betrieb

**Fundort:** `src/lib/server/dienste.ts` (`holePoolMailer`), `src/lib/server/login/mail.ts`
(`ZEITLIMITS` gilt nur für eine URL als Zeichenkette)

**Beobachtung:** Der Einzel-Versender hat feste Zeitlimits, der Pool-Versender der Mitteilungen
nicht. Das war schon vor PR #41 so; jetzt spricht der Pool auf Test auch mit dem echten Relay.

**Ursprung:** Review `merge-reviewer` zu PR #41.

**Einschätzung:** Gering; ein hängender Relay hielte den Versand einer Mitteilung auf.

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
Am 30.11.2026 mit denselben Versionen (Lock-Datei von `9e1f4e6`), auf `dev` nachgezogen, nicht
nachgestellt: zwei volle `make check` (je 408 E2E), die drei betroffenen Dateien und «neue
Version» je 10 Mal auf *iphone* (280 Läufe), die ganze Reihe *iphone* 2 Mal (268 Läufe); kein
Treffer für «non-finite» oder «Importing a module» in den Logs. Die CI von #18 auf `9e1f4e6` war in
allen E2E-Jobs grün. Die Updates selbst und die Neuformatierung für `prettier-plugin-svelte` 4.2.0
kommen über `fix/updates-dez`; der lokale Branch `fix/updates-nov` ist damit überholt.

**Ursprung:** Session zum Hosting (ADR-008), Prüfung der Update-PRs vor dem Merge.

**Einschätzung:** Ursache offen; Verdacht auf die Änderung beim Neuladen der Seitendaten in
SvelteKit 3.3/3.4 (`invalidate`) oder auf Svelte 5.59. Aufschluss gäbe wohl der Fehler mit Stack
(Konsole und `pageerror`) und ein Vergleich der Versionen einzeln bei voller Testreihe. Tritt er
wieder auf, zuerst an den ersten Start im frischen Worktree denken (langsame Skripte, Zeitgrenzen).

### 2026-11-30 — Dependabot-Commits tragen das Präfix `chore:`, das die Commit-Konvention nicht kennt

**Thema:** Abhängigkeiten

**Fundort:** `.github/dependabot.yml` (`commit-message.prefix: 'chore'` in allen vier Ökosystemen,
aus der Kopie der tco-app).

**Beobachtung:** Die Commit-Konvention lässt `feat:`, `fix:`, `docs:`, `refactor:` und `test:` zu.
Jeder Merge eines Dependabot-PRs bringt einen Commit mit `chore:` nach `dev`.

**Ursprung:** `merge-reviewer` zur Umstellung von Dependabot auf monatlich.

**Einschätzung:** Entweder `chore:` für Updates in die Konvention aufnehmen oder Dependabot auf
`fix:` stellen; Abweichung von der tco-app, darum mit ihr zusammen entscheiden.

### 2026-11-30 — Nach den Updates bleibt eine Dependabot-Warnung zu esbuild über drizzle-kit

**Thema:** Abhängigkeiten

**Fundort:** `package-lock.json`: `drizzle-kit` 0.31.11 → `@esbuild-kit/esm-loader` →
`@esbuild-kit/core-utils` → `esbuild` 0.18.20; Dependabot-Warnung #1 (mittel, behoben ab 0.25.0).

**Beobachtung:** Die Lücke betrifft den Entwicklungsserver von esbuild (`serve`): Eine Website
könnte Anfragen an ihn schicken und die Antwort lesen. `drizzle-kit` bündelt damit nur seine
Konfiguration und startet keinen Server; nur Entwicklungswerkzeug, nicht im Image. Auch die neueste
Version von `drizzle-kit` hängt noch an `@esbuild-kit`.

**Ursprung:** Einschalten der Dependabot-Warnungen am 30.11.2026.

**Einschätzung:** Kein Handlungsbedarf, solange niemand esbuild selbst als Server startet. Lösen
liesse es sich mit einem `overrides` in `package.json` (braucht Freigabe) oder, sobald
`drizzle-kit` `@esbuild-kit` ablöst, mit dessen Update. Sonst die Warnung auf GitHub mit
Begründung als «tolerable risk» schliessen.

### 2026-11-30 — Die Hinweis-Mail auf Test nennt die erfundenen Konten nicht

**Thema:** Testdaten

**Fundort:** `scripts/testdaten.ts` (`baueTestdatenMail`), `scripts/erfundene-mitglieder.ts`

**Beobachtung:** Nach dem Neuaufsetzen liegt im Mail-Fänger nur «Test-Umgebung neu aufgesetzt».
Mit welcher Adresse man sich anmeldet (Erika Beispiel als erster Admin, Kurt Erfunden, Hanna
Muster, alle erfunden), steht weder in der Mail noch auf der Seite. Beim ersten Test auf dem
Server war das nur aus dem Code zu erfahren.

**Ursprung:** Erstaufbau des Servers, erste Auslieferung auf Test.

**Einschätzung:** Klein: die erfundenen Adressen und ihre Rollen in die Hinweis-Mail aufnehmen.
Ändert, wie Testdaten entstehen, also mit Zähler in `betrieb/test-neu-aufsetzen`.

### 2026-11-30 — Der Release-Ablauf kennt die Test-Umgebung noch nicht

**Thema:** Arbeitsweise

**Fundort:** `.claude/skills/bb-branching/SKILL.md`, Abschnitt *Release*;
[ADR-005](adr/adr-005-branch-und-release-modell.md)

**Beobachtung:** Der Skill verlangt, den Release-Abschnitt um die Prüfung auf Test und die
Freigabe zu ergänzen, «sobald es eine Test-Umgebung gibt». Test läuft jetzt; Live ist noch aus.

**Ursprung:** Erstaufbau des Servers.

**Einschätzung:** Vor dem ersten Release mit eingeschaltetem Live nachführen, Vorbild
`tco-branching`. Bis dahin liefert ein Release nach `main` nirgends hin.

### 2026-11-30 — Der E2E-Test «Administration vergibt eine Rolle, schaut als Vorstand …» wackelt auf dem iPhone

**Thema:** E2E

**Fundort:** `tests/e2e/verwaltung.test.ts` (Test A-ROLLE-01, BB-RR-07), Zeile mit dem Dialog
«Rolle Vorstand entziehen?»

**Beobachtung:** Im vollen `make check` fand der Test im Dialog den Namen des ausgetretenen
Mitglieds nicht (Zeitgrenze 5 s); im Lauf davor und in 15 Wiederholungen einzeln
(`--repeat-each=5`, alle Geräte) war er grün.

**Ursprung:** Umbenennung in «myBadibeach» und App-Symbol aus dem Logo; der Dialog war davon nicht
betroffen.

**Einschätzung:** Vermutlich ein Wettlauf zwischen Klick auf «Entziehen» und dem Füllen des
Dialogs unter Last; nachstellen mit `--repeat-each` im vollen Lauf, bevor etwas geändert wird.

### 2026-11-30 — Die Seiten und Texte zu Anlässen nennen die App noch «Badibeach»

**Thema:** Name der App

**Fundort:** `src/routes/anlass/[id]/+page.svelte` (Seitentitel, «wer Badibeach technisch
betreut»), `src/routes/verwaltung/anlaesse/` (drei Seitentitel), `src/lib/mitteilung/vorlagen.ts`
(«Neu in Badibeach: …»); [UI-Leitbild](ui-leitbild.md#schriftzug-und-app-symbol), Ausnahme beim
Namen.

**Beobachtung:** Die App heisst überall «myBadibeach», nur die Anlässe nicht: Sie gehören zur
Etappe *Turniere und Open Court* und bleiben bis dahin unverändert. Über «Anlässe» in der
Seitenleiste der Verwaltung sind sie heute schon erreichbar.

**Ursprung:** Umbenennung in «myBadibeach» und App-Symbol aus dem Logo.

**Einschätzung:** Mit der Etappe nachziehen (Texte und Tests), dann die Ausnahme im UI-Leitbild
streichen.

### 2026-11-30 — Das Handy schlägt den Login-Code aus Gmail nicht vor

**Thema:** Login

**Fundort:** `src/routes/login/mail/+page.svelte` (Codefeld mit `autocomplete="one-time-code"`)

**Beobachtung:** Beim Nachweis der echten Mails auf Test kam der Code in Gmail an, die App bot ihn
aber nicht zur Eingabe an. Das Feld ist schon als Einmal-Code markiert; den Vorschlag macht das
Betriebssystem: iOS nur aus Apples App *Mail* (ab iOS 17), Android meist nur aus SMS. Aus der
Gmail-App kommt keiner.

**Ursprung:** Nachweis echter Mails auf Test, Rückmeldung des Projektleiters.

**Einschätzung:** In der App nicht nachzuholen. Denkbar wären der Code im Betreff (steht dann in
der Benachrichtigung, aber auch auf dem Sperrbildschirm) oder ein Anmelde-Link (anderes
Sicherheitskonzept, öffnet oft im Browser statt in der installierten App). Beides ist ein
Entscheid des Projektleiters, vorher in MyTCO nachsehen.

### 2026-11-30 — Die Fragen-Tabelle hinkt dem Katalog nach

**Thema:** Arbeitsweise

**Fundort:** Google-Tabelle *Badibeach-App – Fragen an den Vorstand*, Blatt *Vorstand*;
`docs/abklaerungen.md`.

**Beobachtung:** Beim Eintragen von K-19.4, K-19.5, K-21.4 und K-23 fiel auf, dass das Blatt
*Vorstand* Fragen zeigt, die im Katalog erledigt sind: K-07 und K-11 (beantwortet am 29.11.2026)
und K-21.1 bis K-21.3. Die beantwortet jetzt die Beschaffung des Schliesssystems, K-21.3 entfällt
ganz; deren Begründung nennt noch die Freigabe von CHF 2000 «für alles zusammen». Der Vorstand
könnte also Fragen beantworten, die keine mehr sind. Nebenbei behoben: Die Zeilen von K-21 lagen
ausserhalb des freien Antwortbereichs; der ist jetzt bis Zeile 16 erweitert.

**Ursprung:** Session vom 30.11.2026 (Fragen-Katalog, PR #46).

**Einschätzung:** Der Projektleiter geht die Fragen ohnehin durch, bevor der übrige Vorstand
antwortet. Dabei die erledigten Zeilen ins Blatt *Beantwortet* verschieben oder löschen. Ob der
Abgleich Tabelle ↔ Katalog einen festen Schritt braucht (etwa beim Eintragen neuer Fragen), ist
offen.

### 2026-12-01 — Unsichtbarer Text in einer Tabelle verbreitert auf dem Handy die ganze Seite

**Thema:** Oberfläche

**Fundort:** `src/lib/design/karten.css` (`.vorlesen`), `src/lib/design/verwaltung.css` (`.tabelle`)

**Beobachtung:** `.vorlesen` ist absolut positioniert. Steht es in einer Tabelle, die in ihrer
Box `.tabelle` waagrecht scrollt, entkommt es dem Scrollbereich, weil `.tabelle` nicht
positioniert ist. Ragt die Tabelle über den Bildschirm, verbreitert Chrome auf dem Handy die
ganze Seite (gemessen 553 statt 412 Pixel), und Dialoge stehen danach versetzt. Aufgefallen am
Spaltentitel der Aktionen im Verlauf der Mitteilungen; dort steht jetzt sichtbar «Aktion» wie bei
*Mitglieder*.

**Ursprung:** #13, E2E auf Android

**Einschätzung:** Heute steht `.vorlesen` in keiner anderen Tabelle. Mit `position: relative`
auf `.tabelle` wäre die Falle für alle Tabellen zu; ob das am PC-Layout etwas ändert, ist zu prüfen.

### 2026-12-01 — Lange Adressen in einer Mitteilung werden mit Bindestrich getrennt

**Thema:** Oberfläche

**Fundort:** Seite einer Mitteilung (`src/lib/mitteilung/Mitteilungstext.svelte`), Silbentrennung
aus `src/lib/design/`

**Beobachtung:** Auf dem Handy trennt der Browser eine lange Adresse im Text mit Bindestrich
(«badibeach.examp-le.org»). Der Link stimmt, lesen lässt sich die Adresse aber schlechter.

**Ursprung:** #13, Bildschirmfotos

**Einschätzung:** Klein. Für Links `hyphens: manual` und `overflow-wrap: anywhere` ins Leitbild
und in den Stil der Links.

### 2026-12-01 — Startseite lädt alle Mitteilungen mit dem ganzen Text

**Thema:** Leistung

**Fundort:** `src/lib/server/mitteilung/uebersicht.ts` (`ladeUebersicht`), `src/routes/+page.ts`

**Beobachtung:** Ohne die Löschung nach einem Jahr wächst die Übersicht. Die Startseite holt bei
jedem Aufruf alle Mitteilungen mit bis zu 2000 Zeichen Text, braucht aber nur die angehefteten
und die drei neuesten, und von diesen nur Titel und Anfang.

**Ursprung:** #13, abschliessendes Review

**Einschätzung:** Bei wenigen Mitteilungen im Jahr heute folgenlos. Mit der Frist aus K-19.5
prüfen, ob die Startseite eine eigene, begrenzte Abfrage bekommt.

### 2026-12-01 — Auf der Seite Mitteilungen der Verwaltung stehen zwei Rückmeldungen zugleich

**Thema:** Oberfläche

**Fundort:** `src/lib/verwaltung/Mitteilungsformular.svelte` (Satz nach dem Senden),
`src/routes/verwaltung/mitteilungen/+page.svelte` (Satz nach Bearbeiten, Anheften, Löschen)

**Beobachtung:** Wer eine Mitteilung veröffentlicht und sie danach anheftet, sieht beide Sätze
untereinander: «Veröffentlicht, ohne Versand.» unter der Taste und «Die Mitteilung steht jetzt
oben.» über dem Verlauf. Der ältere Satz bleibt stehen, bis die Seite neu lädt.

**Ursprung:** #13, merge-reviewer und abschliessendes Review

**Einschätzung:** Klein. Eine gemeinsame Rückmeldung der Seite, oder der Satz des Formulars
verschwindet bei der nächsten Aktion.

**Stand 01.12.2026:** Mit der Runde zu den Kernfunktionen (PR #50) ist die Tabelle abgeglichen:
K-07 und K-11 stehen im Blatt *Beantwortet*, K-21.1 bis K-21.3 sind entfernt. Dabei fielen zwei
weitere Zeilen auf, die grün waren, obwohl der Katalog sie als offen führt (K-03.3 zum Teil,
K-14.3). Offen bleibt nur, ob der Abgleich einen festen Schritt braucht.

### 2026-12-01 — Das Datenschutzkonzept nennt noch Fairgate und die Fragen von MyTCO

**Thema:** Datenschutz

**Fundort:** `docs/datenschutz.md`, Tabelle der Daten (Markierung *für Fairgate offen seit*) und
Abschnitt zum Ändern der Kontaktangaben.

**Beobachtung:** Dort stehen noch Fairgate, Adresse und Lizenznummer, dazu `Annahme K-19.1` und
`Annahme K-19.2`. Das sind die Nummern der tco-app. Bei Badibeach heissen K-19.1 und K-19.2 etwas
anderes (Ansprechperson Datenschutz, Ort der Datenschutzerklärung), und die App führt weder
Fairgate noch Adresse oder Lizenz (*Für ClubDesk*, #12).

**Ursprung:** Session vom 01.12.2026 (Fragenkatalog, PR #50), beim Suchen nach `Annahme K-`.

**Einschätzung:** Rest der Übernahme aus MyTCO. Spätestens vor *Test beim Vorstand* nachziehen,
weil die Datenschutzerklärung darauf aufbaut. Die Prüfskripte zählen nur `BB-`-Markierungen und
melden es deshalb nicht.
