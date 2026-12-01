[← Übersicht](index.md)

# Fachmodell

Welche fachlichen Objekte die Badibeach-App kennt, wie sie zusammenhängen und welche Regeln
gelten, für die Etappe *Fundament* der [Roadmap](roadmap.md). Spätere Etappen ergänzen ihre
Objekte hier. Technikneutral; Vorbild ist das
[Fachmodell der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/fachmodell.md),
woher ein Objekt stammt, steht in der [Übernahme aus MyTCO](uebernahme-mytco.md). Begriffe:
[Glossar](glossar.md), Rollen: [Rollen und Rechte](rollen-und-rechte.md).

**Namen im Code:** die Objektnamen aus dem Diagramm, deutsch und ohne Umlaute, wie in MyTCO.
**P** = personenbezogene Attribute. **Annahme K-NN** = vom Verein noch zu bestätigen.
**Wie MyTCO** = Regel der tco-app übernommen, dort mit Test belegt; ihre Nummer steht dabei.

**Nummern im Code:** Der Code ist aus der tco-app kopiert ([Übernahme aus MyTCO](uebernahme-mytco.md)).
Eine Nummer im Code oder in Tests ohne `BB-` (z. B. `FR-02`) meint die Regel im
[Fachmodell der tco-app](https://github.com/konstantinniedermann/tco-app/blob/main/docs/fachmodell.md), nicht die gleichnamige hier. Belege für
Regeln dieser Seite tragen das Präfix `BB-` (`BB-FR-02`).

## Überblick

```mermaid
classDiagram
    Mitglied "1" -- "1" Konto
    Konto "*" -- "*" Rolle
    Konto "1" *-- "*" Sitzung
    Konto "1" *-- "*" PushAbo
    PushAbo "*" --> "1" Sitzung
    Mitglied "1" *-- "*" Aenderung
    Aenderung "*" --> "0..1" Mitglied : von
    Mitglied "1" *-- "*" Aenderungsmeldung
    Abgleich "*" --> "1" Mitglied : durch
    Mitteilung "*" --> "0..1" Mitglied : Absender
```

## Objekte

| Objekt | Attribute | P |
|--------|-----------|---|
| **Mitglied** | Mitgliedernummer (aus ClubDesk, Schlüssel des Abgleichs, eindeutig ohne Rücksicht auf Gross-/Kleinschreibung; `Annahme K-14.2`), Vorname, Nachname, Rufname (freiwillig, pflegt das Mitglied selbst, wie MyTCO), E-Mail (eindeutig ohne Rücksicht auf Gross-/Kleinschreibung, Login-Adresse), Mitgliedsart *aktiv* / *passiv* (aus ClubDesk, `Annahme K-14.2`), Status *aktiv* / *ausgetreten*, Austrittsdatum, *für ClubDesk offen seit* (gesetzt, wenn das Mitglied die E-Mail selbst geändert hat) | alle ausser Status |
| **Konto** | Mail-Code als Hash mit Ablauf und Zahl der Fehlversuche, Sitzungsversion, gesperrt ja/nein (Reserve, wie MyTCO), Thema *Mitteilungen des Vorstands* ja/nein (für neue Konten an), eingeladen am (FR-15, zuletzt). Ohne Brief-Code | alle |
| **Sitzung** | Kennung als Hash, angemeldet am, zuletzt genutzt, Bestätigung der Verwaltung mit Zeitpunkt und Admin-Code als Hash mit Ablauf und Fehlversuchen, Rolle einer laufenden *Ansicht als …*; eine je Gerät (wie MyTCO) | alle |
| **Rolle** | *Vorstand* oder *Administration* (im Code `vorstand`, `admin`). Jedes Konto ist ausserdem *Mitglied*, ohne Eintrag | — |
| **Aenderung** | Eintrag im Änderungsverlauf: Mitglied, von (Mitglied, das sie ausgelöst hat; leer = automatisch), Aktion oder Feld, Zeitpunkt; ohne alte und neue Werte (wie MyTCO FR-26) | Mitglied, von |
| **Abgleich** | Ein Lauf des Abgleichs mit ClubDesk: Zeitpunkt, durch (Administration), Zahlen *neu*, *geändert*, *ausgetreten*, *wieder eingetreten*, *fehlerhaft*. Ohne Namen; die Datei selbst wird nicht gespeichert | durch |
| **Aenderungsmeldung** | Mitglied, gemeldet am, Text (1–500 Zeichen, z. B. neue Adresse oder Telefonnummer). Gelöscht, sobald die Administration sie als in ClubDesk nachgeführt abhakt | alle |
| **PushAbo** | Konto, Sitzung, Adresse beim Push-Dienst, zwei Schlüssel, eingerichtet am; endet mit der Sitzung (wie MyTCO FR-40) | Konto |
| **Mitteilung** | Neu gegenüber MyTCO, wo eine Mitteilung nur der Eintrag eines Versands ist. Titel, Text, Absender (Mitglied mit Rolle Vorstand), erstellt am, geändert am, angeheftet ja/nein; beim Versand Weg, gesendet am und Zahlen (Push zugestellt, E-Mails, ersatzweise per E-Mail, nicht erreichbar), keine Empfängernamen | Absender |

Am Mitglied speichert die App keine Adresse, kein Geburtsdatum und keine Telefonnummer: Gepflegt
werden sie in ClubDesk (A-MITGLIED-04). Meldet ein Mitglied eine Änderung (A-MITGLIED-05), steht
die neue Angabe im Text der Änderungsmeldung, bis die Administration sie abhakt. Eine Frist für
Meldungen, die nie abgehakt werden, legt die Etappe *Test beim Vorstand* mit den übrigen
Löschfristen fest. Telefon und Spielniveau kommen mit der Spielersuche dazu (Etappe 3, K-18).

## Fachregeln

**Status:** `geplant` · `umgesetzt` (mit Test).

| ID | Regel | Anforderung | Status |
|----|-------|-------------|--------|
| FR-01 | Ein Mitglied hat genau ein Konto. Beides entsteht im Abgleich; in der Verwaltung gibt es kein Anlegen von Hand. Einzige Ausnahme ist die erste Administration: Ein Befehl auf dem Server legt sie mit Mitgliedernummer, Name und E-Mail an (Vorbild MyTCO); der nächste Abgleich findet sie über die Mitgliedernummer | A-MITGLIED-01, -02 | geplant |
| FR-02 | Login: Das Mitglied gibt seine E-Mail-Adresse ein und bekommt einen Code. Ein Code gilt nur einmal und nur kurz; nach zu vielen Fehlversuchen ist er ungültig; ein neuer Code ersetzt den alten. Danach bleibt das Gerät eingeloggt, bis die Sitzung ein Jahr nicht genutzt wurde (wie MyTCO FR-24). Nur Mitglieder mit Status *aktiv* bekommen einen Code; die Antwort der App verrät nicht, ob eine Adresse bekannt ist | A-MITGLIED-01 | umgesetzt |
| FR-03 | Abgleich: Die Administration lädt einen CSV-Export aus ClubDesk hoch. Die App prüft Kopfzeile und Zeilen und zeigt eine Vorschau: *neu*, *geändert* (mit den geänderten Feldern), *fehlt* (zum Austritt vorgeschlagen), *wieder da*, *fehlerhaft* (mit Grund, ohne den Wert). Gespeichert wird erst nach Bestätigung, und dann der ganze Lauf oder nichts. Die Datei lebt nur im Arbeitsspeicher und wird weder gespeichert noch geloggt (wie MyTCO). Welche Spalten der Export hat, gilt bis zum ersten echten Export als `Annahme K-14.2` | A-MITGLIED-02, -04 | geplant |
| FR-04 | Der Abgleich übernimmt aus ClubDesk Vorname, Nachname, E-Mail und Mitgliedsart. Rufname, Rollen und Benachrichtigungen überschreibt er nie. Ist die E-Mail *für ClubDesk offen*, behält der Abgleich die Adresse aus der App und zeigt in der Vorschau «in ClubDesk noch nachzuführen» | A-MITGLIED-04, -05 | geplant |
| FR-05 | Eine Mitgliedernummer oder E-Mail, die in der Datei mehrfach vorkommt oder einem anderen Mitglied gehört, macht die Zeile *fehlerhaft*; die übrigen Zeilen gelten | A-MITGLIED-02 | geplant |
| FR-06 | Fehlt ein aktives Mitglied im Export, wird es zum Austritt vorgeschlagen; ausgetreten ist es erst, wenn die Administration den Vorschlag bestätigt. Austritt: Status *ausgetreten*, Login sofort gesperrt, Sitzungen und Push-Abos weg, Rollen bleiben gespeichert und wirken nach einem Wiedereintritt wieder (wie MyTCO FR-04). Die letzte Administration kann nicht austreten; eine Administration bestätigt nicht den eigenen Austritt (wie MyTCO RR-10) | A-MITGLIED-03 | geplant |
| FR-07 | Kommt ein ausgetretenes Mitglied wieder im Export vor, ist es *wieder da*; nach Bestätigung ist es *aktiv* | A-MITGLIED-03 | geplant |
| FR-08 | Das Mitglied ändert seine E-Mail-Adresse selbst; die neue gilt erst nach je einem Code an die alte und die neue Adresse (wie MyTCO FR-25). Danach ist sie *für ClubDesk offen*, bis die Administration sie in ClubDesk nachgeführt und abgehakt hat | A-MITGLIED-05 | geplant |
| FR-09 | Andere Änderungen (Adresse, Telefon, Name) meldet das Mitglied mit einer Änderungsmeldung. Die Administration bekommt eine Meldung (*Push, sonst E-Mail*) und sieht alle offenen Meldungen und offenen E-Mail-Adressen auf der Liste *Für ClubDesk*. Abgehakte Meldungen werden gelöscht. Die Eingabe weist darauf hin, keine Gesundheitsangaben zu machen | A-MITGLIED-05 | geplant |
| FR-10 | Eine Mitteilung schreibt, ändert, heftet an und löscht nur der Vorstand. Titel 1–80 Zeichen, Text 1–2000 Zeichen, nur Text mit Absätzen und Links. Kommentare gibt es nicht (K-12.2). Bearbeiten ändert nur Titel und Text und zeigt Mitgliedern «geändert am …»; Löschen ist endgültig, mit den Zahlen des Versands | A-INFO-01 bis -04, A-AUSTAUSCH-04 | umgesetzt |
| FR-11 | Die Übersicht der Mitteilungen sehen alle aktiven Mitglieder, auch Passivmitglieder (`Annahme K-05.4`): angeheftete zuerst, danach die neueste zuerst; ältere bleiben in der Übersicht. Auf der Startseite stehen alle angehefteten und die drei neuesten anderen, alle auf der Seite *Mitteilungen*. Die Übersicht zeigt nur Mitteilungen an alle, ohne Zahlen und Weg. Wie lange Mitteilungen aufbewahrt werden, legt die Etappe *Test beim Vorstand* mit dem Datenschutz fest (K-19) | A-INFO-05, -06 | umgesetzt |
| FR-12 | Beim Veröffentlichen wählt der Vorstand den Weg: *kein Versand* (neu, weil die Mitteilung bei Badibeach auch ohne Versand in der Übersicht steht), *nur Push*, *Push, sonst E-Mail*, *Push und E-Mail* (die drei letzten wie MyTCO FR-44). Empfänger sind alle aktiven Mitglieder mit eingeschaltetem Thema. Eine spätere Änderung verschickt nichts neu. Der Versand zählt, nennt aber keine Empfänger (wie MyTCO FR-45); nur die Vorschau zeigt dem Vorstand die Namen. Der Push trägt den Titel und höchstens 200 Zeichen Text und führt zur Mitteilung, die Mail den ganzen Text. Ohne Versand ist *kein Versand* der Ausgangswert | N-APP-02, A-INFO-01 | umgesetzt |
| FR-13 | Push gilt je Gerät und nur nach Einschalten durch das Mitglied; das Abo gehört zur Sitzung und endet mit ihr (wie MyTCO FR-40) | N-APP-02 | umgesetzt |
| FR-14 | Ein Eintrag im Änderungsverlauf entsteht bei jeder Änderung am Mitglied und an Rollen, auch durch den Abgleich (*per Abgleich angelegt*, *geändert*, *ausgetreten*, *wieder eingetreten*), bei E-Mail-Wechsel, Änderungsmeldung und Abhaken. Login-Vorgänge erzeugen keinen Eintrag (wie MyTCO FR-26). Die Löschfrist kommt mit dem Zeitgeber in Etappe 2 | A-MITGLIED-02 | geplant |
| FR-15 | Einladung: Die Administration lädt aktive Mitglieder mit offenem Konto (nicht gesperrt) per Mail ein, Passivmitglieder vorerst eingeschlossen (`Annahme K-05.4`); die Mail enthält den Link zur App und weder Code noch Login-Link (Text `Annahme K-22`). Erneut einladen geht nach Rückfrage. Gespeichert wird nur *eingeladen am*, ohne Eintrag im Änderungsverlauf. Neue Mitglieder lädt die Administration bis zum Start für alle selbst ein | A-MITGLIED-01 | umgesetzt |

## Lebenszyklus

| Objekt | Zustände |
|--------|----------|
| Mitglied | *aktiv* → *ausgetreten* (Abgleich, bestätigt) → *aktiv* (wieder im Export, bestätigt). Löschen nach einer Frist kommt mit Etappe 2 |
| Aenderungsmeldung | *offen* → gelöscht beim Abhaken |
| Mitteilung | *veröffentlicht* (mit oder ohne Versand) → gelöscht durch den Vorstand; *angeheftet* jederzeit ein und aus |
