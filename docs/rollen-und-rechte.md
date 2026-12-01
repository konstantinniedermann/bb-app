[← Übersicht](index.md)

# Rollen und Rechte

Welche Rollen die Badibeach-App kennt und wer was sehen und ändern darf, für die Etappe
*Fundament* der [Roadmap](roadmap.md). Objekte und Fachregeln `FR-NN` stehen im
[Fachmodell](fachmodell.md). Vorbild: [Rollen und Rechte der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/rollen-und-rechte.md);
der Verein will eine klare Aufgabenverteilung statt vieler Rollen (K-14.4).

**Nummern im Code:** Der Code ist aus der tco-app kopiert ([Übernahme aus MyTCO](uebernahme-mytco.md)).
Eine Nummer im Code oder in Tests ohne `BB-` (z. B. `RR-02`) meint den Grundsatz in
[Rollen und Rechte der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/rollen-und-rechte.md), nicht den gleichnamigen
hier. Belege für Grundsätze dieser Seite tragen das Präfix `BB-` (`BB-RR-02`). Im Code heissen
die Rollen `vorstand` und `admin`.

## Rollen

| Rolle | Aufgabe | Wahrgenommen von | Anforderung |
|-------|---------|------------------|-------------|
| **Mitglied** | Mitteilungen lesen, eigenes Profil und Push, Änderungen melden. Ab der Spielersuche auch Suchanfragen, ab Etappe 5 Anmeldungen, ab Etappe 6 Feldreservation | jedes Konto | A-ROLLE-01 |
| **Vorstand** | Mitteilungen schreiben, ändern, anheften, versenden und löschen; ab Etappe 5 Turniere und Open Court | die Ressorts des Vorstands, ohne eigene Rechte je Ressort (K-14.4) | A-ROLLE-02 |
| **Administration** | Abgleich mit ClubDesk, Mitglieder ansehen, Mitglieder zur App einladen, Liste *Für ClubDesk*, Änderungsverlauf, Rollen vergeben, *Ansicht als …* | Co-Präsidium bzw. Aktuariat (K-14.2) und der Projektleiter | A-ROLLE-03 |

**Passivmitglied** ist keine Rolle, sondern die Mitgliedsart aus ClubDesk (`Annahme K-14.2`).
Passivmitglieder lesen alles, was Mitglieder lesen, und pflegen ihr eigenes Profil; sie
reservieren nicht und nehmen nicht an Spielersuche und Anmeldungen teil (K-05.3). Ob sie
überhaupt Zugang bekommen und was sie nicht sehen (etwa Einladungen zur GV), klärt der Vorstand
(K-05.4); bis dahin `Annahme K-05.4: Passivmitglieder lesen wie bisher angenommen (K-05.3)`. Ein
Passivmitglied ist nie im Vorstand (Projektleiter, 29.11.2026); die App prüft dafür nichts. Die
App kennt die Mitgliedsart erst mit #10; *Ansicht als Passivmitglied* (RR-07) und RR-09 kommen
dort dazu (Projektleiter, 29.11.2026).

## Grundsätze

| ID | Regel | Status |
|----|-------|--------|
| RR-01 | Jedes Konto ist *Mitglied*; *Vorstand* und *Administration* kommen einzeln dazu, ihre Rechte addieren sich. Rollen vergibt und entzieht nur die Administration; jede Vergabe und jeder Entzug steht im Änderungsverlauf (wie MyTCO RR-01) | umgesetzt |
| RR-02 | Es bleibt immer mindestens eine Administration: Die letzte kann sich die Rolle nicht entziehen und nicht austreten (wie MyTCO RR-03) | umgesetzt |
| RR-03 | Einmal-Codes sind nur als Hash gespeichert und für niemanden abrufbar, auch nicht für die Administration (wie MyTCO RR-04) | geplant |
| RR-04 | Ein Mitglied sieht im Fundament keine Namen anderer Mitglieder ausser dem Absender einer Mitteilung. Ein Mitgliederverzeichnis gibt es nicht | umgesetzt |
| RR-05 | Die Verwaltung sieht nur, wer *Vorstand* oder *Administration* ist, und nur mit den Bereichen seiner Rollen. Was eine Rolle nicht darf, weist der Server ab; ein ausgeblendeter Knopf reicht nicht (wie MyTCO RR-07) | umgesetzt |
| RR-06 | Wer die Verwaltung öffnet, bestätigt sie höchstens einmal pro 30 Tage mit einem frischen Code per E-Mail (wie MyTCO RR-09) | umgesetzt |
| RR-07 | Die Administration sieht App und Verwaltung als *Mitglied*, *Passivmitglied* oder *Vorstand* (*Ansicht als …*); in der Ansicht speichert sie nichts | umgesetzt\* |
| RR-08 | Ein ausgetretenes oder gesperrtes Konto hat keine Rechte; seine Rollen bleiben gespeichert (FR-06) | umgesetzt |
| RR-09 | (`Annahme K-05.4`) Passivmitglieder schreiben nur Eigenes: Profil, Push, E-Mail-Wechsel, Änderungsmeldung. Jede weitere schreibende Aktion für Mitglieder weist der Server bei ihnen ab | geplant (#10) |

\* RR-07 ohne *Ansicht als Passivmitglied*; sie kommt mit der Mitgliedsart in #10.

## Wer darf was

✓ = darf · — = nicht sichtbar

| Bereich | Passivmitglied | Mitglied | Vorstand | Administration |
|---------|----------------|----------|----------|----------------|
| Mitteilungen ansehen | ✓ | ✓ | ✓ | ✓ |
| Eigenes Profil, Push, E-Mail ändern, Änderung melden | ✓ | ✓ | ✓ | ✓ |
| Mitteilungen schreiben, ändern, anheften, versenden, löschen | — | — | ✓ | — |
| Abgleich mit ClubDesk, Mitglieder, *Einladungen*, *Für ClubDesk*, Verlauf | — | — | — | ✓ |
| Rollen vergeben, *Ansicht als …* | — | — | — | ✓ |

Wer *Vorstand* und *Administration* ist, hat beide Spalten. Die Administration sieht die
Mitteilungen in der Verwaltung nur, wenn sie auch *Vorstand* ist. Auf der Seite eines Anlasses, die
mit den Anlässen (Etappe 5) ruht und der Administration gehört, liest sie den Verlauf der
Mitteilungen; senden darf auch dort nur der Vorstand. In der Vorschau einer Mitteilung sieht der
Vorstand die Namen der Empfänger, auch ohne Zugang zum Bereich *Mitglieder*, damit er vor dem
Senden prüfen kann, wen sie erreicht (Projektleiter, 29.11.2026).

Durchgesetzt wird die Tabelle über die Bereiche der Verwaltung (`src/lib/verwaltung/bereiche.ts`):
*Mitglieder*, *Mitteilungen*, *Rollen*, je mit den Rollen, die lesen und schreiben. Eine weitere
Rolle der Verwaltung bekommt dort ihre Einträge; die Schnittstellen bleiben, wie sie sind.
