[← Übersicht](index.md)

# Beobachtungen

Posteingang für Befunde, die **kein eigener Vorgang** sind: Dinge, die beim Arbeiten an etwas
anderem auffallen, aber weder in den laufenden Scope gehören noch ein GitHub-Issue rechtfertigen.
Ausgewertet wird gemeinsam über den Skill `beobachtungen-auswerten`.

Letzte Auswertung: 01.12.2026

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

### 2026-12-01 — Lange Adressen in einer Mitteilung werden mit Bindestrich getrennt

**Thema:** Oberfläche

**Fundort:** Seite einer Mitteilung (`src/lib/mitteilung/Mitteilungstext.svelte`), Silbentrennung
aus `src/lib/design/`

**Beobachtung:** Auf dem Handy trennt der Browser eine lange Adresse im Text mit Bindestrich
(«badibeach.examp-le.org»). Der Link stimmt, lesen lässt sich die Adresse aber schlechter.

**Ursprung:** #13, Bildschirmfotos

**Einschätzung:** Klein. Für Links `hyphens: manual` und `overflow-wrap: anywhere` ins Leitbild
und in den Stil der Links.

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
