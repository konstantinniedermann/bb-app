[← ADR-Index](adr-index.md)

# ADR-006: Code entsteht etappenweise, sobald die Fragen der Etappe beantwortet sind

**Status:** Entschieden · **Datum:** 2026-11-29 · Ersetzt [ADR-002](adr-002-erst-klaeren-dann-bauen.md)

## Kontext

[ADR-002](adr-002-erst-klaeren-dann-bauen.md) sperrte jeden Code, bis alle Fragen der
Priorität 1 beantwortet sind und [ADR-003](adr-003-verhaeltnis-zur-tco-app.md) entschieden
ist. Nach Runde 1 sind die meisten Fragen beantwortet, am 29.11.2026 auch K-07 (Projektleiter)
und K-11 (Vorstand: Code teilen, eigener Server). ADR-003 ist damit entschieden. Offen sind noch
K-02, K-03.3, K-04, K-09.1, K-14.3 und K-20; K-02, K-03.3, K-04 und K-14.3 betreffen nur die
Feldreservation, K-09.1 den Kostenrahmen nach dem ersten Jahr (das erste Jahr ist bis CHF 2000
freigegeben), K-20 die Abschrift im Repo.

Der Projektleiter legt die Reihenfolge selbst fest (K-01.1) und will mit dem *Fundament*
beginnen: Login, Rollen, Mitglieder aus ClubDesk, Mitteilungen des Vorstands. Keine der offenen
Fragen verändert das Fundament.

## Optionen

| Option | Dafür | Dagegen |
|--------|-------|---------|
| A: Sperre bleibt, bis alle Fragen der Priorität 1 beantwortet sind | Nichts wird gebaut, das wieder weg muss | Das Fundament wartet auf Fragen zur Feldreservation, die es nicht betreffen |
| B: Sperre je Etappe: eine Etappe beginnt, wenn die Fragen in ihrer Spalte «Wartet auf» der [Roadmap](../roadmap.md) beantwortet sind | Arbeit beginnt dort, wo nichts mehr offen ist; offene Fragen sperren nur, was sie betreffen | Die Roadmap muss für jede Etappe richtig sagen, welche Fragen sie blockieren |

## Entscheidung

**Code entsteht etappenweise (B), Entscheid des Projektleiters vom 29.11.2026.** Eine Etappe
beginnt, wenn die Fragen in ihrer Spalte «Wartet auf» der [Roadmap](../roadmap.md) beantwortet
sind oder der Projektleiter eine Annahme dazu freigibt (`Annahme K-NN:`). Das Fundament wartet
auf keine Frage.

## Konsequenzen

- ADR-002 ist abgelöst. Code, Dependencies und Build sind für das Fundament erlaubt; die
  Dependencies sind die der tco-app ([ADR-004](adr-004-technik-wie-tco-app.md)), jede weitere
  braucht wie bisher eine Freigabe.
- Fragen der Priorität 2 gehen hinaus, bevor ihre Etappe beginnt: K-19 vor *Test beim
  Vorstand*, K-18 vor *Spielersuche* ([Abklärungen](../abklaerungen.md)).
- Ändert eine Antwort etwas an einer schon gebauten Etappe, ist das eine Änderung wie jede andere
  (Issue, Pull Request).
- Die Übernahme aus MyTCO darf Code späterer Etappen mitbringen (Entscheid des Projektleiters
  vom 29.11.2026: alles Gemeinsame in einem Schritt kopieren). Mit der Kopie in Issue #7 sind so
  Passkey, Löschfristen, Löschen mit Bedenkzeit, Auskunft, Datenschutz-Seiten, Hilfe und Betrieb
  (Etappe *Test beim Vorstand*, K-19) sowie Anlässe (Etappe *Turniere und Open Court*, K-16)
  schon im Repo. Dieser Code bleibt bis zu seiner Etappe unverändert, ausser eine Änderung der
  laufenden Etappe trifft ihn zwingend (beim Kopieren: Stellen, die weggeschnittene Tabellen
  lesen). In Betrieb genommen und fachlich angepasst wird er erst in seiner Etappe, wenn deren
  Fragen beantwortet sind ([Übernahme aus MyTCO](../uebernahme-mytco.md#später)).

## Reevaluations-Trigger

- Eine Antwort des Vereins verändert eine gebaute Etappe so stark, dass sie zu einem grösseren
  Teil neu gebaut werden müsste.
