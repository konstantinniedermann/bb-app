[← Übersicht](index.md)

# Testkonzept

Wie die Badibeach-App getestet wird. Gearbeitet wird testgetrieben: erst der Test, dann der Code.
Ein Fehler wird zuerst mit einem Test nachgestellt, dann behoben. Fertig ist eine Änderung erst,
wenn die CI grün ist und, bei Änderungen an der Oberfläche, Screenshots sie zeigen.

Technik nach [ADR-004](adr/adr-004-technik-wie-tco-app.md). Das Testkonzept stammt aus der
tco-app (MyTCO) und ist auf das gekürzt, was für Badibeach gilt
([Übernahme aus MyTCO](uebernahme-mytco.md)).

## Testebenen

| Ebene | Was | Werkzeug | Läuft |
|-------|-----|----------|-------|
| Fachlogik | Fachregeln `FR-NN` aus dem [Fachmodell](fachmodell.md): Fristen, Grenzen, Zustände, Berechnungen | Vitest | `make check`, CI |
| Schnittstellen und Rechte | Jede Schnittstelle (`+server.ts`) gegen eine echte PostgreSQL; für jede Rolle, ob sie zugreifen darf ([Rollen und Rechte](rollen-und-rechte.md), `RR-NN`) | Vitest, PostgreSQL im Container | `make check`, CI |
| Ende-zu-Ende | Wichtige Abläufe durch die Oberfläche, mit Barrierefreiheits-Prüfung | Playwright, axe | `make check`, CI |
| Skripte und Migrationen | Migrationen und Schema (`src/lib/server/db/*.db.test.ts`, `scripts/migrate.test.ts`), Prüfskripte (`scripts/**/*.test.ts`) | Vitest, PostgreSQL im Container | `make check`, CI |
| Betrieb | Einrichtungs- und Auslieferungsskripte (`betrieb/bin`) mit Ersatz-docker; Gesamtnachweis auf Docker Desktop | Vitest (`tests/betrieb`), `make betrieb-nachweis` | `make check` (Vitest-Teil), Nachweis von Hand |
| Echte Geräte | Installation, Anmeldung, Push, E-Mail auf echten Handys | von Hand, [Checkliste](#checkliste-vor-dem-release) | vor jedem Release, sobald eine Test-Umgebung läuft |

**Fachlogik** liegt in Server-Modulen. Die Fachfunktionen bekommen Datenbank und Zeit
hineingereicht und laufen im Test gegen die echte Datenbank (`*.db.test.ts`); Attrappen gibt es
nur für Mail, Push, Uhr und Abruf. Reine Regeln ohne Datenbank haben daneben eigene
Einheitstests.

**Oberfläche:** Keine eigenen Tests für einzelne Bausteine der Oberfläche; sie enthält keine
Fachlogik und wird über die Ende-zu-Ende-Tests und das Review geprüft. Reine Logik der
Oberfläche darf Einheitstests haben. Die Ladefunktionen (`+page.ts`, `+layout.ts`) prüft
`tests/oberflaeche/ladefunktionen.test.ts` mit gestellten Antworten.

**Rechte:** Die Berechtigung prüft immer der Server, also wird sie dort getestet. Pro
Schnittstelle gibt es einen Test, der jede Rolle durchspielt, auch ohne Login und mit dem Konto
eines anderen Mitglieds: erlaubte Rollen erhalten die Daten, alle anderen nicht. Das gesperrte
Konto wird einmal zentral geprüft (Sitzungsprüfung, `sitzung.db.test.ts`).

**Vertragstests der Schnittstellen** (`grundpruefung.db.test.ts`, `routen.test.ts`) halten fest,
was für alle Schnittstellen gleich gilt, und werden rot, sobald eine Route davon abweicht.

## Abdeckung

Die CI misst, welcher Code durch Tests läuft. **Mindestens 90 %** gilt für Fachlogik und
Rechte-Prüfung (`src/lib/server/` und die Fachlogik, die auch im Browser läuft); darunter schlägt
die CI an. Für die Oberfläche gibt es keine Zahl; dort zählen die Ende-zu-Ende-Tests und das
Review.

## Anforderung → Testfall

Jeder Test, der eine Fachregel, einen Grundsatz oder eine Anforderung prüft, nennt im Namen die
ID mit dem Präfix `BB-`, z. B. `BB-FR-02: …`. Ein Test darf mehrere IDs nennen. Die IDs ohne
Präfix stehen im kopierten Code der tco-app und belegen für Badibeach nichts.

Die CI (`scripts/pruefungen/test-ids.ts`) prüft, dass jede dieser IDs mindestens einen Test hat
(sie sucht `BB-<ID>` irgendwo in einer Testdatei; dass sie im Namen des richtigen Tests steht,
sichert das Review):

- jede Fachregel `FR-NN` aus dem Fachmodell mit Status `umgesetzt`,
- jeder Grundsatz `RR-NN` aus Rollen und Rechte mit Status `umgesetzt`,
- jede funktionale Anforderung (`A-…`) mit Status `umgesetzt` in den
  [Anforderungen](anforderungen/anforderungen.md); ist sie nur von Hand prüfbar, zählt ihr Punkt
  in der [Checkliste vor dem Release](#checkliste-vor-dem-release) als Test.

Als Test zählt nur eine Datei, die Vitest oder Playwright auch ausführt; eine Testdatei
ausserhalb ihrer Muster (`scripts/pruefungen/testmuster.ts`) ist ein Fehler. Fachregeln und
Grundsätze von Etappen, die noch nicht gebaut sind, nimmt die Prüfung aus: Massgebend ist die
Spalte *Status*. Nicht-funktionale Anforderungen (`N-…`) und Datenschutz-Vorgaben (`DS-NN`)
erhalten Tests, wo sie prüfbar sind, ohne Pflicht.

## Testdaten

Nur erfundene Personendaten; nie echte Mitgliederdaten, auch nicht zur Fehlersuche und nie eine
Kopie einer Datenbank vom Server (Dauerverbot in der `CLAUDE.md`). Die Regeln gelten für Daten im
Repo.

- Wenige erfundene Personen, von Hand geschrieben und fest im Repo, ohne Generator für Namen oder
  Adressen. Der Testbestand von `make seed` ist bei jedem Lauf gleich und legt nichts doppelt an.
- Jeder E2E-Lauf (`npm run e2e`, also auch `make e2e`, `make check`, der Pre-Push-Hook und die
  CI) läuft über `scripts/e2e.ts` auf einer eigenen, frisch angelegten Datenbank und löscht sie
  danach; Reste abgebrochener Läufe, die älter als ein Tag sind, räumt der nächste Lauf weg. Die
  lokale Datenbank gehört so nur `make seed`, `make dev` und `make dev-handy`.
- Tests, die ein Mitglied anlegen, geben ihm eine eindeutige Adresse
  (`test-<UUID>@example.org`), damit parallele Tests einander nicht stören.
- E-Mail-Adressen nur `@example.org` (für Beispiele reserviert). Telefonnummern mit der Vorwahl
  00, die es nicht gibt: `+41 00 …`, national `000 …`. Strassen erfunden.
- Die CI meldet in Testdaten, Seed-Daten und Beispieldaten jede andere Mail-Domain und jede
  Schweizer Telefonnummer mit einer anderen Vorwahl (`scripts/pruefungen/testdaten.ts`).
- Einmal-Codes und Sitzungen in Tests sind erzeugt, nie fest eingetragen.

## Screenshots als Nachweis

Playwright macht bei jedem Ende-zu-Ende-Test Screenshots in Handy- und Desktop-Grösse. Die CI
legt sie als Anhang des Laufs ab (höchstens 30 Tage); der PR verlinkt den Lauf. Ein Pixelvergleich
findet nicht statt: Screenshots belegen, dass etwas so aussieht, sie blockieren keine gewollte
Design-Änderung.

Zusätzliche Bilder für den Vergleich im PR entstehen nur lokal mit
`SCREENSHOTS=<Ordner> make e2e`; ein Test nimmt sie mit `nimmBildAuf` aus
`tests/e2e/hilfen/seite.ts` auf, nie mit einem eigenen `page.screenshot`. Die Hilfe sorgt dafür,
dass die Meldung von WebKit zum Screenshot-Stylesheet nicht als Konsolenfehler zählt.

Wird ein E2E-Test lokal rot, behält Playwright seine Spur (`test-results/<test>/trace.zip`,
öffnen mit `npx playwright show-trace`); die CI zeichnet eine Spur nur beim Handstart mit dem
Schalter «spur» auf. Wer einen Wackler in `docs/beobachtungen.md` notiert, sichert die Spur vorher
ausserhalb von `test-results/`, denn der nächste Lauf leert den Ordner, und nennt im Eintrag, was
sie zeigt.

## Checkliste vor dem Release

Badibeach hat noch kein nummeriertes Release; die Test-Umgebung läuft
([`betrieb/README.md`](../betrieb/README.md#erstaufbau)). Die Checkliste gilt ab dem ersten Release und wird mit den Etappen der [Roadmap](roadmap.md) gefüllt. Jeder Punkt hat eine
Art, wie er geprüft wird: **automatisch (CI)**, **Prüflauf Test** (`make test-pruefung`, gegen
einen echten Test-Server) oder **von Hand** in einer Runde pro Gerät. Jeder Punkt nennt die IDs,
die er prüft (mit dem Präfix `BB-`, sobald es sie für Badibeach gibt).

### Automatisch (CI)

Beleg ist der grüne CI-Lauf auf dem Release-Stand (E2E auf iPhone, Android und Desktop,
nachgestellt). Was nur ein echtes Gerät zeigt, steht zusätzlich in einer Handrunde.

- Alle Tests und Prüfungen von `make check` sind grün.
- Die Schriften, Farben und der Schriftzug entsprechen dem [UI-Leitbild](ui-leitbild.md).

### Prüflauf Test

`make test-pruefung` vom Rechner des Projektleiters, sobald eine Test-Umgebung läuft. Er nutzt
eigene erfundene Prüfkonten und legt sie an, falls sie fehlen. Ergebnis: Tabelle «ok / rot» und
Screenshots unter `test-results/test-server/`. Die Punkte entstehen mit der Etappe, die den
Test-Server einführt.

### Von Hand

Bei jedem Release die *Grundrunde*, dazu die Punkte der übrigen Runden, die das Release seit dem
letzten berührt. Ein iPhone hat der Projektleiter; Android prüft eine externe Person.

#### Grundrunde (je Gerät etwa 5 Minuten)

- [ ] iPhone **und** Android: myBadibeach lässt sich auf den Startbildschirm legen und startet von
  dort
- [ ] Login mit Einmal-Code klappt; nach Neustart des Handys weiterhin eingeloggt
- [ ] Push auf diesem Gerät einschalten: eine Mitteilung des Vorstands kommt als Push; nach dem
  Abmelden keine mehr (BB-FR-13; braucht HTTPS, darum erst mit der Test-Umgebung)
- [ ] Schriftzug und Farben entsprechen dem [UI-Leitbild](ui-leitbild.md)

#### iPhone-Runde (Safari, App vom Startbildschirm)

- [ ] Code per E-Mail anfordern, App ganz schliessen, wieder öffnen: Das Feld «Code aus der Mail»
  steht da
- [ ] Kopfleiste und Reiter bleiben beim Scrollen stehen; mit offener Tastatur sind die Reiter
  weg, die Kopfleiste bleibt, nichts springt
- [ ] Tipp auf den Schriftzug «myBadibeach» in der App vom Startbildschirm führt zur Startseite;
  mit offener Tastatur schliesst er nur die Tastatur

#### Android-Runde (Chrome)

Für eine externe Person ohne Repo und GitHub geschrieben: Sie meldet pro Punkt «klappt» oder was
sie sieht.

- [ ] Die Taste zum Installieren öffnet den Dialog von Android; die Anleitung über das Menü
  stimmt mit Chrome überein
- [ ] Kopfleiste, Reiter und Tastatur wie in der iPhone-Runde
- [ ] Tipp auf den Schriftzug «myBadibeach» führt zur Startseite; mit offener Tastatur schliesst er
  nur die Tastatur

#### PC-Runde (Projektleiter)

- [ ] Verwaltung am PC: die geänderten Funktionen des Releases einmal durchgehen

## Werkzeuge

Vitest (mit Abdeckungsmessung), Playwright und axe für Playwright. Mails fängt Mailpit ab (lokal
und in der CI); die Ende-zu-Ende-Tests lesen Codes über seine Schnittstelle.
