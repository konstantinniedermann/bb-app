[← ADR-Index](adr-index.md)

# ADR-007: Badibeach-App und MyTCO stehen unter der MIT-Lizenz

**Status:** Entschieden · **Datum:** 2026-11-29

## Kontext

Beide Repos sind öffentlich ([ADR-001](adr-001-repo-oeffentlich.md),
[ADR-010 der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/adr/adr-010-repo-oeffentlich.md)),
hatten aber keine Lizenz. Ohne Lizenz bleiben alle Rechte beim Autor: Der Verein oder eine
Nachfolge hätten kein belegtes Recht, den Code weiter zu nutzen (N-BETRIEB-01; Abschnitt «Das
grössere Risiko ist die Person» in [Mit MyTCO teilen?](../k-11-mytco-teilen.md)). Dazu kopiert
die Badibeach-App Bausteine aus MyTCO ([ADR-003](adr-003-verhaeltnis-zur-tco-app.md)); auch
dafür braucht es eine Lizenz, die das erlaubt.

## Optionen

| Option | Dafür | Dagegen |
|--------|-------|---------|
| A: keine Lizenz | Nichts zu tun | Nutzung durch Verein und Nachfolge rechtlich ungeklärt |
| B: MIT | Kurz, verbreitet, erlaubt alles ausser das Entfernen des Lizenzhinweises; Kopieren zwischen den Repos ohne Bedingungen | Jeder darf den Code auch für Fremdes nutzen, ohne Änderungen zurückzugeben |
| C: GPL oder AGPL | Änderungen Dritter müssen offen bleiben | Pflichten bei jeder Weitergabe, für einen Verein ohne Fachleute schwer zu überblicken; kein Nutzen, solange niemand anderes die App betreibt |

## Entscheidung

**Beide Repos stehen unter der MIT-Lizenz (B), Rechteinhaber ist der Projektleiter als Person.
Das hat der Projektleiter entschieden.** MIT gibt dem Verein und jeder Nachfolge alle Rechte, ohne
dass Rechte abgetreten werden müssen. Den Verein als Rechteinhaber einzusetzen, bräuchte eine
Abtretung und bringt unter MIT keinen zusätzlichen Schutz.

## Konsequenzen

- Die Lizenz liegt im Wurzelordner beider Repos: hier als `LICENSE`, in der tco-app als
  `LICENSE.md`, weil deren Prüfungen nur `.md`-Dateien als Doku behandeln. Die tco-app hält den
  Entscheid in ihrer
  [ADR-014](https://github.com/konstantinniedermann/tco-app/blob/main/docs/adr/adr-014-lizenz-mit.md)
  fest (auf `dev` seit 29.11.2026, auf `main` mit dem nächsten Release).
- Die Lizenz gilt für den Code und die eigene Doku, **nicht für Material des Vereins**: in diesem
  Repo die [Abschrift des Anforderungsdokuments](../anforderungen/2026-11-16-anforderungsdokument.md),
  das Emblem aus dem Vereinslogo in den App-Symbolen unter `static/` ([K-20.2](../abklaerungen.md#beantwortet)),
  in der tco-app Wappen und Anforderungsdokument. Daran hält der Projektleiter keine Rechte; die
  READMEs beider Repos sagen das.
- Der Name des Projektleiters in der Lizenzdatei ist die einzige benannte Ausnahme von der Regel, dass
  Personen aus dem Verein nur mit ihrer Rolle genannt werden (`CLAUDE.md`). Die Namensprüfung vor
  dem Push lässt diese eine Zeile stehen.
- Kopierte Dateien aus MyTCO brauchen keinen eigenen Vermerk: Rechteinhaber und Lizenz sind
  dieselben. Woher ein Baustein stammt, hält die [Übernahme aus MyTCO](../uebernahme-mytco.md)
  fest.
- Keine Kosten.

## Reevaluations-Trigger

- Ein anderer Verein will die App betreiben, und der Verein möchte, dass Änderungen offen
  bleiben.
- Jemand anderes als der Projektleiter trägt Code bei; dann ist zu klären, unter welcher Lizenz.
