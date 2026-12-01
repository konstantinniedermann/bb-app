> **Entwurf:** Text der [tco-app](https://github.com/konstantinniedermann/tco-app) (Stand `45086c3`), gekürzt um die Teile, die Badibeach nicht hat; Angaben des Vereins stehen als «noch offen (K-19)». Code und Prüfskripte lesen diese Datei; die Freigabe folgt vor der Etappe *Test beim Vorstand* (K-19).

[← Datenschutzkonzept](https://github.com/konstantinniedermann/tco-app/blob/45086c3/docs/datenschutz.md)

# Datenschutzerklärung Badibeach — Entwurf

Text für die Mitglieder, in Badibeach. Folgt dem
[Datenschutzkonzept](https://github.com/konstantinniedermann/tco-app/blob/45086c3/docs/datenschutz.md). Entwurf, Freigabe durch den Gesamtvorstand;
Wo eine Angabe für Badibeach fehlt, steht «noch offen (K-19)»; der Verein füllt sie aus.

Die App zeigt den Teil nach der Trennlinie unter «Datenschutz» an (`src/lib/datenschutz/erklaerung.ts`).
Dort nur: eine Überschrift `##`, Absätze, Aufzählungen mit `- ` und `**fett**`; keine Links,
keine nummerierten Listen, keine weitere Trennlinie.

---

## Datenschutz in myBadibeach

Stand: noch offen (K-19)

myBadibeach ist die Mitglieder-App des Beachvolleyball-Vereins Badibeach. Fragen zum Datenschutz an:
noch offen (K-19).

**Welche Daten:** Name, freiwillig ein Rufname, Postadresse, E-Mail, Telefon, Geschlecht, Jahrgang, Mitgliedernummer,
Lizenznummer und Klassierung, deine An- oder Abmeldung zu Anlässen wie der Generalversammlung mit einer freiwilligen
Bemerkung. Deine Grunddaten übernimmt der Verein aus seiner Mitgliederliste. Legt die Verwaltung einen Anlass an,
speichert myBadibeach, wer ihn angelegt hat, damit sich Rückfragen klären lassen.

**Wozu:** für dein Konto, Anlässe und Benachrichtigungen, die du selbst einschaltest. Für nichts anderes.

**Wer sieht was:**

- Die **Mitglieder-Admins** führen die Mitgliederliste. Sie sehen alle deine Daten und, ohne
  Inhalt, wer wann welche Angabe geändert oder welche Aktion ausgelöst hat (12 Monate).
- Die **App-Admins** betreuen myBadibeach technisch und vergeben die Rollen
  noch offen (K-19). Sie sehen dieselben
  Daten wie alle anderen Rollen, ändern sie aber nicht. Das brauchen sie, um den anderen zu
  helfen, Fehler zu finden und die Vergabe der Rollen zu prüfen.
- Deinen Einmal-Code kann nach dem Versand niemand mehr abrufen.
- Deine An- oder Abmeldung zu einem Anlass und deine Bemerkung sehen nur du, die
  Mitglieder-Admins und die App-Admins. Schreib in die Bemerkung bitte keine Angaben zur
  Gesundheit.
- Deinen Rufnamen sehen eingeloggte Mitglieder neben deinem Namen, öffentliche Seiten zeigen ihn nicht. Du kannst ihn jederzeit im Profil ändern oder löschen.
- Die Kalenderdatei eines Anlasses (Titel, Zeit, Ort, Einladung) ist über ihren Link auch ohne
  Login abrufbar; sie enthält keine Angaben zu Personen.

**Wo:** Wo die Daten liegen: noch offen (K-19). E-Mails versendet: noch offen (K-19).
Push-Nachrichten enthalten keine Daten anderer Mitglieder (zum Zustellen siehe «Mitteilungen»).

**Mitteilungen:** Der Mitglieder-Admin kann dir Mitteilungen zu Anlässen schicken, der Vorstand Mitteilungen an alle aktiven Mitglieder; beide als Push und als E-Mail, die des Vorstands auch nur in der App. Push gibt es nur, wenn du ihn auf einem Gerät selbst einschaltest. Die Nachricht leitet Apple, Google, Mozilla oder Microsoft (je nach deinem Gerät) verschlüsselt weiter; sie sehen, dass eine Nachricht für dein Gerät eintrifft, aber nicht ihren Inhalt. myBadibeach speichert dafür je Gerät die Adresse beim Push-Dienst und zwei Schlüssel. Das Abo endet mit dem Abmelden, wenn du Push abschaltest, mit deinem Austritt oder wenn dein Konto zum Löschen vorgemerkt wird, und mit deinem Konto. Im Profil stellst du Mitteilungen je Thema (Anlässe, Verein) ab. Bestätigungen und Codes bleiben davon unberührt. Ändert die Verwaltung etwas an deinen Angaben oder deinen Rollen, kann sie dir eine Meldung schicken. Bei deinen Angaben nennt sie nur das geänderte Feld, nie den neuen Wert; bei Rollen nennt sie die Änderung (die Rolle). Diese Meldungen gelten unabhängig von deinen Einstellungen je Thema. Wer wann welche Mitteilung geschickt hat, sehen der Vorstand und bei Anlässen der Mitglieder-Admin, ohne Namen der Empfänger; Mitteilungen des Vorstands bleiben, bis er sie löscht (Frist folgt).

**Wie lange:** Solange du Mitglied bist. Nach einem Austritt wird dein Konto gesperrt; deine
Daten bleiben noch eine Frist lang, falls du zurückkommst [Frist: noch offen (K-19)], und werden
dann gelöscht. Löscht der Verein dein Mitglied, zum Beispiel auf deinen Wunsch, ist dein Konto
sofort gesperrt, und deine Daten werden nach einer Woche gelöscht. Deine An- oder Abmeldung zu einem Anlass löschen wir ein Jahr
nach Beginn des Anlasses.

Auf Wunsch erhältst du eine Auskunft über alle Daten, die wir von dir gespeichert haben.
Änderungen, die du bei anderen Mitgliedern ausgelöst hast, stehen nicht darin, weil sie andere
betreffen.

**Login:** Du loggst dich mit einem Einmal-Code ein, nicht mit einem Passwort. Danach merkt sich
dein Gerät das Login mit einem Cookie, bis du myBadibeach ein Jahr nicht genutzt hast oder dich
abmeldest; myBadibeach speichert dazu je Gerät einen Eintrag mit dem Zeitpunkt der Anmeldung und der
letzten Nutzung, ohne IP-Adresse und Gerätenamen; bei Admins dazu, wann sie die Verwaltung mit
einem Code bestätigt haben, und beim App-Admin eine laufende «Ansicht als …». Forderst
du einen neuen Code an, schickt myBadibeach ihn an deine E-Mail-Adresse. Bis du den Code
eingetippt hast, merkt sich dein Gerät diese Adresse; ist die Anfrage älter als 15 Minuten,
löscht myBadibeach sie spätestens beim nächsten Start. Deine IP-Adresse wird dabei höchstens
24 Stunden gespeichert, damit niemand Codes durchprobieren kann; ebenso die eingetippte
E-Mail-Adresse, nur im Arbeitsspeicher und nur, um die Zahl der Code-Mails zu begrenzen. Änderst du deine
E-Mail-Adresse, bestätigst du die Änderung mit je einem Code an die alte und die neue
Adresse. Bis du beide Codes eingetippt hast, merkt sich dein Gerät die neue Adresse; ist die
Änderung bestätigt, mit «‹ Andere Adresse» abgebrochen oder du meldest dich ab, löscht myBadibeach sie sofort; sonst nach 15 Minuten spätestens beim nächsten Start der App. Auf
dem Server liegt die neue Adresse bis dahin nur im Arbeitsspeicher und verfällt nach 15 Minuten;
für die Grenze der Code-Mails merkt sich myBadibeach sie dort höchstens 24 Stunden. Ändert ein Mitglieder-Admin deine Adresse, erhält die alte einen Hinweis. Richtest du freiwillig einen
Passkey ein, speichert myBadibeach je Passkey nur dessen öffentlichen Schlüssel, eine Kennung, einen
Zähler, die Adresse der App, eine grobe Gerätebezeichnung (z. B. «iPhone») sowie wann du ihn
eingerichtet und zuletzt benutzt hast. Diese Angaben löschen wir, sobald du den Passkey
entfernst. Dazu kommt eine zufällige Kennung deines Kontos; sie entsteht, sobald du das erste Mal
einen Passkey einrichten willst (auch wenn du abbrichst), und bleibt, bis dein Konto gelöscht wird. Deinen Namen und deine E-Mail-Adresse zeigt dein Gerät aus dem eigenen
Schlüsselbund an, myBadibeach speichert sie dafür nicht zusätzlich. Ob der Hinweis auf den Passkey
noch erscheint, merkt sich myBadibeach an deiner Sitzung. Damit er dir bei Problemen helfen kann, sieht der Mitglieder-Admin (der App-Admin nur lesend), welche Themen du eingestellt hast, auf welchen Geräten du angemeldet bist und wann zuletzt, ob dort Push an ist und welche Passkeys du eingerichtet hast; nicht die Adresse beim Push-Dienst und keine Schlüssel.

**Kein Tracking:** myBadibeach speichert im Browser nur, was fürs Login und den Wechsel der E-Mail-Adresse nötig ist, und ob du den
Hinweis auf Push mit «Nein, danke» weggeklickt hast; in der Verwaltung dazu die Spaltenbreiten, die ein Admin für seine
Listen eingestellt hat. Schaltest du Push ein, legt dein Browser dafür eine Anmeldung beim
Push-Dienst an. Keine Werbung, keine Analyse-Dienste.

**Deine Rechte:** Du kannst jederzeit erfahren, welche Daten myBadibeach über dich hat, und sie
berichtigen oder löschen lassen. E-Mail, Telefon, Adresse und Lizenznummer änderst du selbst in
der App; geänderte Kontaktangaben überträgt der Verein von Hand in seine Mitgliederliste. Deine Klassierung änderst du jederzeit im Profil.
Geschlecht und Jahrgang ändert nur die Mitgliederverwaltung.
