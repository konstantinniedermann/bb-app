> Grundlage: UI-Leitbild der tco-app, Stand 45086c3, auf Badibeach angepasst.

[← Übersicht](index.md)

# UI-Leitbild

Das Corporate Design von Badibeach: Farben, Schrift, Abstände, Bausteine, Layout, Navigation,
Sprache und Barrierefreiheit. Jede Oberfläche von Badibeach hält sich daran. Die Regeln
`UI-NN` sind verbindlich.

## Zweck und Gebrauch

**Erst das Leitbild, dann der Code.** Wer am Design etwas ändern will, ändert zuerst dieses
Dokument. Jede Festlegung nennt die Stelle im Code, die sie umsetzt:

| Was | Code-Stelle |
|-----|-------------|
| Werte (Farben, Schrift, Abstände, Formen, Bewegung) | `src/lib/design/tokens.css` |
| Grundstil und Bausteine | `src/lib/design/grundlagen.css`, `rahmen.css`, `bedienelemente.css`, `karten.css`, `verwaltung.css`, `anleitung.css`, `uebergaenge.css`, `pc-layout.css`, `druck.css` (Reihenfolge wie in `src/routes/+layout.svelte`, nach `tokens.css`; `scripts/design-importe.test.ts` prüft, dass nur das Wurzel-Layout sie vollständig und in dieser Reihenfolge importiert; dieses Leitbild führt die Reihenfolge von Hand nach) |
| App-Symbol, Emblem aus dem Vereinslogo (Farben und Emblem fest in der Datei; die PNG-Symbole sind aus `favicon.svg` gerendert) | `static/favicon.svg`, `static/*.png` |
| Manifest (Name «myBadibeach», Farben fest in der Datei; `theme_color` und `background_color` stimmen von Hand mit `--farbe-marke` und `--farbe-hintergrund` überein) | `static/manifest.webmanifest` |
| Farbe der Browserleiste, Systemschrift-Einstellung, sichere Abstände zu Statusleiste und Notch über `env(safe-area-inset-*)` (`viewport-fit=cover`; nie `apple-mobile-web-app-status-bar-style` `black-translucent`, das schaltet den Schutz vor dem Schleier von iOS ab) | `src/app.html` |
| Kopfleiste, Fusszeile, Seitenaufbau mit Rollbereich, Seitenwechsel, Scrollposition | `src/routes/+layout.svelte` |
| Welcher Übergang, welcher Reiter aktiv, wo die Fusszeile steht | `src/lib/ui/navigation.ts` |
| Reiter (sofort aktiv, gleitende Markierung, nochmals antippen → nach oben) | `src/lib/ui/Reiter.svelte` |
| Weiches Auf- und Zuklappen, gemerkte Aufklappbereiche | `src/lib/ui/klappe.ts` |
| Eingabe mit Tastatur (Reiter weg, Feld ins Blickfeld, «Weiter», Schriftzug schliesst die Tastatur) | `src/lib/ui/tastatur.ts` |
| Rückfrage bei ungespeicherten Änderungen (wann sie kommt), Schriftzug als Weg zur Startseite | `src/lib/ui/ungespeichert.ts`, `src/routes/+layout.svelte`, `src/routes/verwaltung/+layout.svelte` |
| Band *Ansicht als …*, Hinweis *Nur ansehen*, Bereiche der Verwaltung je Rolle und Umleitung | `src/routes/+layout.svelte`, `src/routes/verwaltung/+layout.svelte`, `src/lib/verwaltung/umleiten.ts`, `src/lib/verwaltung/AnsichtWahl.svelte` |
| Baustein Anleitung (Zeichnung, Ablauf) | `src/lib/ui/Anleitung.svelte`, `src/lib/ui/ZeichnungIphone.svelte`, `src/lib/ui/ZeichnungAndroid.svelte` |
| Zurück-Link, Pfad, Name mit Rufname, Trefferliste der Verwaltung, Rückfrage-Dialog der Verwaltung (Rollen, Einladungen) | `src/lib/ui/Zurueck.svelte`, `src/lib/verwaltung/Pfad.svelte`, `src/lib/ui/Name.svelte`, `src/lib/verwaltung/Spielersuche.svelte`, `src/lib/verwaltung/Aktionsdialog.svelte` |
| Titel in der Kopfleiste (wann er einblendet) | `src/lib/ui/kopftitel.ts`, `src/routes/+layout.svelte`, `src/routes/verwaltung/+layout.svelte` |
| Seitenkopf der Verwaltung, Tasten einer Tabellenzeile, Dialog «Ändern» (ab drei Aktionen) | `src/lib/verwaltung/Seitenkopf.svelte`, `src/lib/verwaltung/Zeilentasten.svelte`, `src/lib/verwaltung/Zeilenaktionen.svelte`, `src/lib/verwaltung/zeilenaktionen.ts` |
| Tabellen-Steuerung (Spaltentitel mit Sortieren, Filter und Breite; Kopfzeile über der Tabelle; Rechnen, Adresse, Gedächtnis) | `src/lib/verwaltung/Spaltentitel.svelte`, `src/lib/verwaltung/Tabellenkopfzeile.svelte`, `src/lib/verwaltung/tabellen-stand.svelte.ts`, `src/lib/verwaltung/tabelle.ts`, `src/lib/verwaltung/tabellen-gedaechtnis.ts` |

Zwei Prüfungen halten Leitbild und Code beisammen:

- **`design-tokens`** (läuft in `make docs`, auch bei reinen Doku-Änderungen): Jede
  Token-Zeile der Tabellen unten muss in `tokens.css` mit demselben Wert stehen und
  umgekehrt. Weicht etwas ab, nennt die Prüfung Token und beide Werte.
- **`design-festwerte`** (läuft in `npm run pruefungen`): In `src/` stehen Farbwerte und
  `px`-Angaben nur in `tokens.css`; `style`-Attribute im Markup sind verboten. So kann kein
  Bildschirm eigene Farben oder Grössen einführen.

Neue Bausteine oder Tokens kommen erst hierher, dann in den Code.

## Herkunft und Annahmen

Grundlage ist das UI-Leitbild von MyTCO, der App des TC Olten, aus der Badibeach übernommen ist
([Übernahme aus MyTCO](uebernahme-mytco.md)). Bausteine, Layout, Navigation, Sprache und
Barrierefreiheit gelten wie dort, soweit es die Teile in Badibeach gibt. Eigen sind Farben,
Schriftzug und App-Symbol:

- **Farben** aus der Quelle des Teaser-Videos (`praesentation/teaser-quelle/stage.html`):
  Petrol `#062628`, `#1f3c3e` und `#021314`, Limette `#e2fd42` und `#c9e62f`, die hellen Flächen
  `#f2f4ef`, `#e7ebe4` und `#dde3dc`, die Akzente Gelb `#f2c230`, Rot `#e8705f` und Blau
  `#6fb3e8`. Wo eine Teaser-Farbe ihre Rolle nicht mit WCAG AA erfüllt, steht eine abgeleitete
  Stufe; die Spalte *Herkunft* unter [Farben](#farben) nennt sie. Blau hat noch keine Rolle.
- **Logo nur als App-Symbol:** Das Logo von badibeach.ch ist für das öffentliche Repo freigegeben
  ([K-20.2](abklaerungen.md#beantwortet)). Sein Emblem ist das
  [App-Symbol](#schriftzug-und-app-symbol); in der App steht der Name als Schriftzug.
- **Schrift:** Der Teaser nutzt PT Sans; Badibeach nimmt wie MyTCO die Systemschrift (siehe
  [Schrift](#schrift-und-systemschriftgrösse)).

## Farben

Alle Paare von Text und Hintergrund erfüllen mindestens WCAG AA (gemessen).

| Token | Wert | Verwendung | Kontrast | Herkunft |
|-------|------|------------|----------|----------|
| `--farbe-marke` | `#062628` | Kopfleiste, Titel, Links, aktiver Reiter, Fokusrahmen, Schrift der Haupttaste, Balken der hervorgehobenen Kachel, Tipp-Kreis der Anleitung | Weiss darauf 16 : 1; auf Hintergrund 14.4 : 1 | Teaser, Petrol |
| `--farbe-marke-hover` | `#1f3c3e` | Hover eines nicht aktiven Reiters in der Kopfleiste (PC), etwas heller als `--farbe-marke` | Weiss 11.8 : 1 | Teaser, Petrol hell |
| `--farbe-marke-dunkel` | `#021314` | Seitenleiste der Verwaltung | Weiss 19 : 1 | Teaser, Petrol dunkel |
| `--farbe-marke-hell` | `#e2fd42` | Schriftzug, Fokusrahmen und Akzente auf Petrol, Bereichstitel der Verwaltung | auf marke 14 : 1, auf marke-dunkel 16.6 : 1 | Teaser, Limette |
| `--farbe-marke-zart` | `#e7ebe4` | Plakette *aktiv*, Tabellenkopf, aktiver Reiter am PC, Gedrückt-Zustände | marke darauf 13.2 : 1, text-leise 5.4 : 1 | Teaser, Fläche |
| `--farbe-aktion` | `#e2fd42` | nur die Haupttaste (UI-04), Saum des Tipp-Kreises der Anleitung (sagt wie die Haupttaste „hier tippen") | Petrol darauf 14 : 1 | Teaser, Limette |
| `--farbe-aktion-dunkel` | `#c9e62f` | Haupttaste gedrückt | Petrol 11.3 : 1 | Teaser, Limette gedrückt |
| `--farbe-flaeche` | `#ffffff` | Karten, Eingabefelder, Reiter | — | Weiss |
| `--farbe-hintergrund` | `#f2f4ef` | Seitenhintergrund | Text 14.4 : 1 | Teaser, Hintergrund |
| `--farbe-text` | `#062628` | Fliesstext | 16 : 1 auf Fläche | Teaser, Text in Petrol |
| `--farbe-text-leise` | `#4d6162` | Hilfetexte, Nebeninfos | 5.9 : 1 auf Hintergrund, 5.4 : 1 auf marke-zart | abgeleitet: Teaser `#5b6f70` erreicht auf marke-zart nur 4.4 : 1 |
| `--farbe-rand` | `#4d6162` | Rand von Eingabefeldern | 6.6 : 1 auf Fläche (mind. 3 : 1 nötig) | wie text-leise |
| `--farbe-linie` | `#dde3dc` | Trennlinien, rein dekorativ | — | Teaser, Linie |
| `--farbe-fehler` | `#b23a2a` | Fehlermeldungen, Plakette *gesperrt* | 6.0 : 1 auf Fläche, 5.4 : 1 auf Hintergrund | abgeleitet: Teaser-Rot `#e8705f` erreicht nur 3.0 : 1 |
| `--farbe-fehler-flaeche` | `#fce9e6` | Fläche einer Plakette in Fehlerfarbe (heute auf keiner Seite) | fehler darauf 5.1 : 1 | aus Teaser-Rot aufgehellt |
| `--farbe-hinweis` | `#765400` | Hinweise, Plakette *offen*, Band *Ansicht als …* | 6.3 : 1 auf hinweis-flaeche | abgeleitet: Teaser-Gelb `#f2c230` erreicht nur 1.7 : 1 |
| `--farbe-hinweis-flaeche` | `#fdf4d8` | Hintergrund von Hinweisen | — | aus Teaser-Gelb aufgehellt |

Limette taugt nur auf Petrol und als Fläche unter Schrift in Petrol: Auf Weiss oder auf dem
Hintergrund hat sie kaum Kontrast (1.1 : 1 auf Weiss, 1.03 : 1 auf dem Hintergrund). Darum sind
Schrift und Rand der Haupttaste Petrol (im Teaser ist sie randlos; die Abweichung hat der
Projektleiter bestätigt), und Balken und Kreise, die man auf heller Fläche sehen muss, sind Petrol
(Bedienelemente und Grafik mindestens 3 : 1).

Fest eingebrannt (HTML und Bilder kennen keine Tokens), bei Änderung von Hand nachziehen:
`--farbe-marke` in `src/app.html` (`theme-color`), `static/manifest.webmanifest` (`theme_color`)
und `static/favicon.svg`; `--farbe-hintergrund` im Manifest (`background_color`);
`static/favicon.svg` trägt das Emblem in seiner eigenen Farbe (Limette des Logos, `#d9ff2b`). Die PNG-Symbole werden aus `static/favicon.svg`
neu gerendert (Playwright-Screenshot in der Grösse der Datei).

## Schriftzug und App-Symbol

- **Name:** Die App heisst «myBadibeach»: unter dem Symbol auf dem Startbildschirm (Manifest
  `name` und `short_name`, auf dem iPhone `apple-mobile-web-app-title` in `src/app.html`), im
  Schriftzug, in den Seitentiteln (`… – myBadibeach`), in Mails und Push-Mitteilungen. Wo der
  Verein gemeint ist, bleibt es «Badibeach» (z. B. «Vorstand Badibeach», «die App von Badibeach»).
  Ausnahme bis zur Etappe *Turniere und Open Court* ([Roadmap](roadmap.md)): Die Seiten und Texte
  zu Anlässen nennen noch «Badibeach», weil Code späterer Etappen bis dahin unverändert bleibt:
  die Seite eines Anlasses (Seitentitel, «wer Badibeach technisch betreut»), die drei
  Seitentitel unter *Verwaltung → Anlässe*, die Vorlage «Neu in Badibeach: …» der Mitteilung zu
  einem Anlass und die Kennung `PRODID` der Kalender-Datei. Mit der Etappe nachziehen (Texte und
  Tests), dann diese Ausnahme streichen.
  In Überschriften steht der Name in `.app-name` und wird nicht getrennt (`hyphens: manual`):
  «my-Badibeach» am Zeilenende liest sich nicht als Name. Passt er gar nicht auf eine Zeile,
  bricht ihn `overflow-wrap` trotzdem um.
- **Schriftzug:** In der App steht der Name «myBadibeach» als Text in der Systemschrift
  (`--schrift-text`), fett, in `--farbe-marke-hell` auf `--farbe-marke`, leicht enger gesetzt
  (`letter-spacing: -0.02em`). In der Kopfleiste (`.kopf-wappen` im Link `.kopf-start`) mit
  Zeilenhöhe 1.8, damit die Kopfleiste ihre Höhe behält; auf der Druckseite als Kästchen
  (`.druckseite-wappen`), auf Papier in Petrol ohne Kästchen. Kein Bild: Das Logo ist nur das
  App-Symbol.
- **App-Symbol:** das runde Emblem aus dem Vereinslogo (ohne den Schriftzug «badibeach») in seiner
  eigenen Limette auf Petrol (`--farbe-marke`), randlos quadratisch, das Emblem auf 68 % der Kante,
  damit die abgerundeten Ecken von iOS und Android nichts abschneiden. Quelle ist das Logo von
  badibeach.ch in voller Auflösung (4938 × 1082 px); das Emblem steht als eingebettetes Bild in
  `static/favicon.svg`, daraus sind `icon-192.png`, `icon-512.png` und `apple-touch-icon.png`
  gerendert. Wer das Symbol schon auf dem Startbildschirm hat, sieht das neue erst, wenn er die
  App dort entfernt und neu hinzufügt.

## Schrift und Systemschriftgrösse

Badibeach nutzt die Schrift des Geräts (iPhone: San Francisco, Android: Roboto, Windows: Segoe UI).
Sie lädt nichts nach, ist auf jedem Gerät gut lesbar und erfüllt DS-03 (keine Inhalte von
fremden Servern). Codes stehen in Festbreitenschrift, damit man sie leichter abtippt.

| Token | Wert | Verwendung |
|-------|------|------------|
| `--schrift-text` | `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif` | alles ausser Codes |
| `--schrift-code` | `ui-monospace, 'SF Mono', Menlo, Consolas, monospace` | Mail-Codes |
| `--groesse-klein` | `1rem` | Hilfetexte, Plaketten, Reiter-Text (16 px) |
| `--groesse-text` | `1.125rem` | Grundgrösse (18 px) |
| `--groesse-gross` | `1.375rem` | Zwischentitel, Kopfleiste, Codes (22 px) |
| `--groesse-titel` | `1.75rem` | Seitentitel (28 px) |
| `--groesse-symbol` | `1.5rem` | Symbole in Reitern und Kacheln (24 px) |
| `--zeilenhoehe-text` | `1.5` | Fliesstext |
| `--zeilenhoehe-titel` | `1.25` | Titel |

Die px-Angaben gelten bei Standardeinstellung. **Badibeach folgt der Schriftgrösse, die das
Mitglied an seinem Gerät eingestellt hat:**

- Alle Grössen und Abstände sind in `rem`, nie in `px` (UI-02). `html` setzt keine
  Schriftgrösse in px; die Grundgrösse sitzt auf `body`.
- Android (Chrome ab Version 146): `<meta name="text-scale" content="scale">` in `src/app.html`.
- iPhone und iPad (Safari): `html { font: -apple-system-body; }` in `grundlagen.css` übernimmt die
  Dynamic-Type-Grösse (Standard 17 px statt 16 px, Grundschrift also gut 19 px). Die Regel
  greift nur auf iOS (`-webkit-touch-callout`); Safari am Mac setzte sonst 13 px.
- PC: Zoom und Schriftgrösse des Browsers wirken über `rem`.

## Abstände und Formen

| Token | Wert | Verwendung |
|-------|------|------------|
| `--abstand-1` | `0.25rem` | innerhalb eines Bausteins |
| `--abstand-2` | `0.5rem` | Bezeichnung zu Feld |
| `--abstand-3` | `0.75rem` | zwischen Karten, Innenabstand klein |
| `--abstand-4` | `1rem` | Seitenrand Handy, Innenabstand Karte |
| `--abstand-5` | `1.5rem` | zwischen Abschnitten |
| `--abstand-6` | `2rem` | grosse Abschnitte, Seitenrand PC |
| `--radius` | `10px` | Karten, Tasten, Felder |
| `--radius-rund` | `999px` | Plaketten, Zähler-Balken |
| `--tippflaeche` | `3rem` | Mindesthöhe von Tasten, Feldern, Reitern (48 px) |
| `--rand-duenn` | `1px` | Trennlinien |
| `--rand-dick` | `2px` | Rand von Feldern und Nebentasten |
| `--fokus-breite` | `3px` | Fokusrahmen |
| `--fokus-abstand` | `2px` | Abstand des Fokusrahmens |
| `--rand-akzent` | `4px` | Akzentbalken: aktiver Reiter, Rand von hervorgehobener Kachel und Hinweis |
| `--schatten-karte` | `0 1px 3px rgb(0 0 0 / 0.13)` | Karten, Tabellen |
| `--breite-inhalt` | `40rem` | maximale Breite des Inhalts |

Ab einer Breite von `60rem` (960 px bei Standardschrift, also auch Tablets quer) gilt das
PC-Layout. Massgebend ist die Breite des App-Rahmens
`.app` (Container-Abfrage), nicht die des Fensters. Der Wert steht nur in den Stil-Dateien (`pc-layout.css` und wo ein Baustein ihn braucht), weil Abfragen keine Tokens
erlauben. Weil `.app` ein Container ist, gehen Überlagerungen nur mit `<dialog>` oder, für den
*Aufklapper* der Tabellen-Steuerung, mit `popover` (beide in der obersten Ebene), nicht mit
`position: fixed`. Einzige Ausnahme ist das Statusleisten-Band; es steht ausserhalb von `.app`.

In der Mitglieder-App (nicht in der Verwaltung) ist `.app` genau so hoch wie der sichtbare
Bildschirm (`.schale`): Kopfleiste oben und Reiter unten stehen fest, nur der Rollbereich
dazwischen scrollt. Die Seite als Ganzes scrollt nie.

## Bewegung

Dauern und Kurven aller Bewegungen ausser der Anleitung (UI-09). Die Werte sind einem
iPhone nachempfunden und in MyTCO am Muster abgenommen. Wo Bewegung vorkommt, steht unter
[Bewegung und Bedienung](#bewegung-und-bedienung).

| Token | Wert | Verwendung |
|-------|------|------------|
| `--dauer-kurz` | `150ms` | Überblenden beim Reiterwechsel, Gedrückt-Zustand, Schliessen der Rückfrage |
| `--dauer-mittel` | `250ms` | Markierung des Reiters, Aufklappbereich, Öffnen der Rückfrage |
| `--dauer-schieben` | `350ms` | Unterseite hinein und zurück |
| `--kurve-standard` | `cubic-bezier(0.2, 0, 0, 1)` | alles ausser Schieben und Überblenden (dieses linear) |
| `--kurve-schieben` | `cubic-bezier(0.32, 0.72, 0, 1)` | Schieben, ähnlich der Feder-Bewegung von iOS |

## Bausteine

Jeder Baustein ist genau einmal als Klasse in den Stil-Dateien unter `src/lib/design/` gebaut (Bedienelemente, Karten, Verwaltung und Anleitung je in ihrer Datei; die Reihenfolge der Dateien ist fest). Svelte-
Komponenten entstehen erst, wenn ein Bildschirm sie braucht, und verwenden diese Klassen.

| Baustein | Klasse | Regel |
|----------|--------|-------|
| Kopfleiste | `.kopf` | Petrol, Schriftzug «myBadibeach» ([Schriftzug](#schriftzug-und-app-symbol); in `.kopf-marke`, der eingeblendete Titel steht darin hinter dem Schriftzug und wird gekürzt, nie umgebrochen); in der App ab `60rem` zusätzlich die Reiter in der Mitte (siehe [Layout und Navigation](#layout-und-navigation)), dort am PC eine einzige Zeile in Petrol; in der Verwaltung steht sie am PC zuoberst in der Spalte der Seitenleiste; blendet den Seitentitel ein, sobald das `<h1>` der Seite unter der Kopfleiste verschwindet (`.kopf-titel`); reicht auf dem Handy unter die Statusleiste (Abstand `env(safe-area-inset-top)`), damit Schriftzug und Titel unter Uhr und Akku frei bleiben, und steht fest oben (in der App scrollt nur der Rollbereich darunter, in der Verwaltung ist sie `sticky`, auch auf dem Handy), damit kein Inhalt unter Uhr und Akku durchläuft; seitlich mindestens der sichere Bereich (Querformat, Notch). Der Schriftzug ist ein Link zur Startseite (`.kopf-start`, zugänglicher Name «myBadibeach, zur Startseite»: er beginnt mit dem sichtbaren Text, WCAG 2.5.3): in der App zu Start, in der Verwaltung zu deren erster Seite. Die Kopfleiste sieht aus wie ohne Link (nicht unterstrichen); die Tippfläche reicht unsichtbar über den Schriftzug hinaus auf `--tippflaeche` (UI-03). Bei offener Tastatur schliesst der Tipp nur die Tastatur ([Eingabe mit Tastatur](#eingabe-mit-tastatur)), bei ungespeicherten Änderungen kommt zuerst die Rückfrage ([Ungespeicherte Änderungen](#ungespeicherte-änderungen)) |
| Titel in der Kopfleiste | `.kopf-titel` | der Seitentitel in der Kopfleiste (Text des `<h1>` ohne Plaketten `.plakette`), nach dem Schriftzug und einem dünnen Trenner in `--farbe-marke-hell`, in `--groesse-text`; einzeilig, zu lang endet mit „…"; sichtbar mit `data-sichtbar`, sonst durchsichtig; immer `aria-hidden="true"`, denn das `<h1>` steht auf der Seite; Bewegung unter [Bewegung und Bedienung](#bewegung-und-bedienung) |
| Zusatz in der Kopfleiste | `.kopf-zusatz` | „Verwaltung" neben dem Schriftzug in der Kopfleiste der Verwaltung; unter `60rem` blendet er aus, solange der Titel sichtbar ist, und der Titel steht an seinem Platz (oben „myBadibeach Verwaltung", gescrollt „myBadibeach │ Mitglieder"); am PC bleibt er immer stehen, in der schmalen Spalte der Seitenleiste unter dem Schriftzug, und der Titel kommt nicht in die Kopfleiste |
| Band *Ansicht als …* | `.ansicht-band` | nur solange die Administration *Ansicht als …* nutzt, auf jeder Seite von App und Verwaltung; liegt über der Kopfleiste. Fläche `--farbe-hinweis-flaeche`, Text `--farbe-hinweis`, unten ein Balken `--rand-akzent` in `--farbe-hinweis`; Text «Ansicht als <Rolle> — nur ansehen» und die Nebentaste *Beenden* (zurück zu den eigenen Rollen, die Seite lädt neu, sie bleibt dieselbe). Reicht wie die Kopfleiste unter die Statusleiste; die Kopfleiste darunter beginnt dann ohne diesen Abstand. Steht beim Seitenwechsel still wie die Kopfleiste; da die Kopfleiste der Verwaltung ebenfalls oben bleibt, liegen Band und Kopfleiste dort wie in der App übereinander, nie ineinander. In der Verwaltung scrollt das Dokument: Das Band scrollt mit der Seite weg, die Kopfleiste klebt dann ganz oben unter der Statusleiste |
| Statusleisten-Band | `.statusleiste` | ausserhalb von `.app`, fest oben, deckend in `--farbe-marke` wie die Kopfleiste darunter (auch in der Verwaltung). Im Browser so hoch wie `env(safe-area-inset-top)` (am PC 0); in der iPhone-App vom Startbildschirm (`display-mode: standalone`, nur iOS) zusätzlich `--abstand-3` hoch, also über dem oberen Rand der Kopfleiste und über 10 px; es gilt auch in der Verwaltung, weil deren Kopfleiste ebenfalls oben stehen bleibt. iOS legt sonst über Web-Apps vom Startbildschirm einen hellen Schleier über die Statusleiste; iOS lässt ihn nur weg, wenn oben in der Mitte ein fester oder mitlaufender, deckender, fast bildschirmbreiter Streifen liegt |
| Rollbereich | `.rollbereich` | Mitglieder-App: der einzige Bereich, der scrollt, zwischen Kopfleiste und Reitern; enthält Inhalt und Fusszeile. Beim Überziehen federt nur er, Kopfleiste und Reiter bleiben stehen |
| Seitenhintergrund (iPhone-App vom Startbildschirm) | `html`, `body` in `display-mode: standalone`, nur iOS | `--farbe-marke`; `.app` trägt dann `--farbe-hintergrund`. Was an Schleier bleibt, ist so dunkel statt hell |
| Reiter | `.reiter` | unten, 3–4 Einträge, Symbol + Text, aktiver Eintrag mit Balken oben (`.reiter-balken`, gleitet zum gewählten Reiter); ab `60rem` stehen sie stattdessen in der Mitte der Kopfleiste ([Layout und Navigation](#layout-und-navigation)), Symbol und Wort nebeneinander; Abstand `env(safe-area-inset-bottom)` über dem Home-Balken; reagiert beim Antippen sofort, auch wenn der Inhalt noch nachläuft; nicht markierbar; weg, solange die Tastatur offen ist ([Eingabe mit Tastatur](#eingabe-mit-tastatur)) ([Bewegung und Bedienung](#bewegung-und-bedienung)) |
| Seitenleiste | `.seitenleiste` | nur Verwaltung, Bereiche nach Rolle; ab `60rem` bleibt sie beim Scrollen des Inhalts stehen, zusammen mit der Kopfleiste darüber (`.verwaltung-leiste`, `sticky`, volle Bildschirmhöhe); ist sie höher als der Bildschirm, scrollt sie für sich; unter `60rem` steht sie unter der Kopfleiste und scrollt mit der Seite weg; nicht im Druck |
| Haupttaste | `.taste-haupt` | Limette (`--farbe-aktion`) mit fetter Schrift und Rand `--rand-dick` in Petrol (der Rand hebt sie mit 14 : 1 vom Hintergrund ab, Limette allein hätte 1.03 : 1); gedrückt `--farbe-aktion-dunkel`; höchstens eine pro Bildschirm (UI-04) |
| Nebentaste | `.taste-neben` | weiss mit Rand und Schrift in Petrol; gedrückt `--farbe-marke-zart` |
| Link | `a` | Petrol, unterstrichen |
| Zurück | `.zurueck` | „‹ <Titel der Elternseite>" oben links auf Unterseiten, z. B. „‹ Profil", „‹ Start"; führt eine Stufe höher in der [festen Ordnung](#feste-ordnung), egal woher man kam; immer einzeilig, ein zu langer Name endet mit „…" |
| Pfad | `nav.pfad` | nur Verwaltung: über dem Titel jeder Unterseite die Stufen von der Seitenleiste bis hier, getrennt durch „›", z. B. „Mitglieder › <Nachname, Vorname> › Änderungsverlauf"; jede Stufe ein Link, die aktuelle Seite fett und ohne Link (`aria-current="page"`); unter `60rem` Breite des App-Rahmens steht statt seiner nur „‹ <Elternseite>" als `.zurueck`, darüber endet ein zu langer Pfad mit „…"; nie umbrechend, nicht im Druck; am PC klebt er mit dem Titel (Baustein *Seitenkopf*) |
| Eingabefeld | `.feld` | Bezeichnung über dem Feld, Hilfetext darunter, „(freiwillig)" bei optionalen Feldern; auch mehrzeilig (`textarea`); ein Auswahlfeld (`select`) sieht aus wie ein Textfeld (gleiche Höhe, gleicher Rand) mit einem Pfeil rechts in `--farbe-text`, auf allen Geräten gleich statt im Aussehen des Browsers (UI-03); gesperrt ohne Pfeil; bei einer festen Höchstlänge zählt der Hilfetext mit („12 von 50 Zeichen", `.feld-hilfe`); als Dateiwahl (`input type="file"`, nur Verwaltung: *Einlesen*) mit dem Rand des Felds und der Wahltaste des Browsers im Aussehen der Nebentaste; Verhalten mit Tastatur unter [Eingabe mit Tastatur](#eingabe-mit-tastatur) |
| Auswahlfläche | `.auswahl` | eine Wahl aus wenigen (Radio) als Fläche: Rand `--rand-dick` in `--farbe-rand`, mindestens `--tippflaeche` hoch, Text neben dem Kreis; gewählt Rand `--farbe-marke`, Hintergrund `--farbe-marke-zart`, fett. Mehrere untereinander in einem `<fieldset class="auswahl-gruppe">` mit `<legend>`. Als Schalter (Ein/Aus, gilt sofort, ohne Speichern-Taste) dieselbe Fläche mit Häkchen statt Kreis (`type="checkbox"`), angehakt heisst ein: *Benachrichtigungen* im Profil. Ein Hilfetext steht in der Fläche unter dem Text, leise und auch angehakt nicht fett (`<span class="leise auswahl-hilfe">` nach einem Zeilenumbruch). Im Formular oder in einer Rückfrage gilt ein Häkchen erst mit der Taste: *Mitglied benachrichtigen* über der Haupttaste; in der Karte *Mitgliedschaft* über den Tasten, beschriftet nach der Aktion, die es betrifft («Mitglied über den Wiedereintritt benachrichtigen», «Mitglied über die Rücknahme benachrichtigen»). Wo keine Meldung möglich ist (eigenes Mitglied, nicht aktiv, Konto gesperrt), fehlt das Häkchen |
| Code-Feld | `.feld-code` | Festbreitenschrift, grösser |
| Karte | `.karte` | weisse Fläche auf Hintergrund; steht eine Überschrift zuoberst, hat sie oben keinen eigenen Abstand (der Innenabstand `--abstand-4` genügt, sonst klafft oben ein Loch); als `<dialog class="karte">` die Rückfrage vor einer folgenreichen Aktion (Abbrechen · Bestätigen; Tasten, Warnung und Fehler unter *Rückfrage*); im modalen `<dialog>` ist die bestätigende Taste die Haupttaste, und der Dialog zählt für UI-04 als eigener Bildschirm; die Rückfrage blendet weich ein (leicht vergrössert, `--dauer-mittel`) und schneller aus (`--dauer-kurz`) |
| Aufklappbereich | `.klappe` | Karte mit Titelzeile zum Auf- und Zuklappen (`<details>`/`<summary>`), Pfeil rechts in der Titelzeile; in der Verwaltung als `.karte.klappe`, die Titelzeile darf rechts eine Kurzinfo in `.leise` tragen; innerhalb einer Karte als `details.klappe.karte-teil` ohne eigene Fläche, mit der Trennlinie des Kartenteils; klappt weich auf und zu (`--dauer-mittel`) |
| Kachel | `.kachel` | Eintrag mit Titel links und rechts entweder „›" (der ganze Eintrag ist ein Link) oder genau einer Aktion; `.hervor` = Balken links in `--farbe-marke` für das Wichtigste (Limette sähe man auf der weissen Karte nicht); ist der ganze Eintrag ein Link, gedrückt `--farbe-marke-zart` und leicht verkleinert und nicht markierbar; eine Kachel mit eigener Aktion bleibt ruhig und markierbar; innerhalb einer Karte als `a.kachel.karte-teil` |
| Trefferliste | `ul.trefferliste` | Ergebnisse einer Suche unter dem Suchfeld: je Treffer eine Kachel mit Trennlinie oben, Name links, genau eine Nebentaste rechts; Vermerke als Plakette unter dem Namen; erscheint ab zwei Buchstaben. Ohne Suche, aber mit genau einer Nebentaste je Kachel als feste Liste: Inhaber einer Rolle auf der Seite *Rollen*, Name als Link, Taste «Entziehen», Stand als Plakette («ausgetreten», «wird gelöscht», «gesperrt») |
| Kartenteil | `.karte-teil` | Abschnitt innerhalb einer Karte mit eigenem Thema (z. B. Abmelden): Trennlinie oben, Abstand `--abstand-3` darüber und im Inneren |
| Zähler | `.zaehler` | Balkensegmente + Text: „Schritt 2 von 3 · Kontakt"; nur für Schritte eines Formulars, nicht für Kontingente (wirkt sonst wie ein unfertiges Formular) |
| Kartenkopf | `.karte-kopf` | erste Zeile einer Karte: Titel links, rechts oben eine Plakette mit dem eigenen Stand (z. B. «angemeldet»); bei Platzmangel steht die Plakette unter dem Titel, der Titel wird nie abgeschnitten |
| Plakette | `.plakette` (`.plakette-ok`, `.plakette-offen`, `.plakette-gesperrt`) | Status immer mit Text (UI-05). Zustände der Mitgliedschaft: *ausgetreten* = `.plakette`, *wird gelöscht* = `.plakette-gesperrt` |
| Umschalter | `.umschalter` | Unterreiter mit Balken oben auf einer Seite (heute auf keiner Seite): Tasten in einer Zeile mit Trennlinie `--farbe-linie` darunter, je mindestens `--tippflaeche` hoch; der aktive in `--farbe-marke`, fett, mit Balken `--rand-akzent` unten (`aria-pressed="true"`), die anderen in `--farbe-text-leise`; wechselt den Inhalt auf derselben Seite, ohne neue Stufe und ohne Seitenwechsel-Bewegung. Segmente (Knopfgruppe) sind verworfen |
| Vorlesetext | `.vorlesen` | Text nur für Screenreader, auf dem Bildschirm unsichtbar; nur wo die Bedeutung sonst allein an einer Farbe hinge (heute auf keiner Seite). Ist absolut positioniert: In einer waagrecht scrollenden `.tabelle` entkommt er dem Scrollbereich und verbreitert auf dem Handy die ganze Seite; dort zuerst `.tabelle` positionieren (`position: relative`) und das PC-Layout prüfen |
| Druckseite | `.druckseite` | nur Verwaltung: Auskunft über die Daten eines Mitglieds, siehe [Druckseite](#druckseite-auskunft); Klasse `.nicht-drucken` blendet unter `@media print` aus |
| Anleitung | `.anleitung` | gezeichnetes Handy (`.anleitung-film`, ein `.anleitung-bild` pro Schritt), darunter die Taste (`.anleitung-taste`) und die nummerierten Schritte (`.anleitung-schritte`), am Schluss ein Eintrag „Fertig!" (`.anleitung-fertig`, mit ✓ statt Nummer); die Zeichnung ist für Screenreader verborgen, die Schritte tragen die Bedeutung; ein Schritt gehört zu genau einem Bild; in der Zeichnung nur Beschriftungen, die in der Hilfe von Apple bzw. Google belegt sind, sonst graue Balken (`.anleitung-eintrag.leer`); der Tipp-Kreis (`.anleitung-tipp`, Petrol mit Saum in Limette) zeigt, wo man tippt; Bewegung nach UI-09 |
| Hinweis | `.hinweis` | gelbbraun (`--farbe-hinweis` auf `--farbe-hinweis-flaeche`), Balken links; immer mit einer Aktion zum Erledigen und einer zum Wegklicken („Nein, danke", „Schliessen"). Einzige Ausnahme ist *Nur ansehen*: oben auf Verwaltungsseiten, auf denen die eigene Rolle etwas nur lesen darf, «**Nur ansehen.** Ändern kann hier nur der <Rolle>.», ohne Aktion; er bleibt, solange die Rolle nur liest. In der Ansicht steht er nicht, dort sagt es das Band |
| Seiteninfo | `.seiteninfo`, `.seiteninfo-symbol` | nur Verwaltung: ein bis zwei Sätze direkt unter dem Seitenkopf, was man auf der Seite tut und wofür sie nicht gedacht ist (Svelte-Komponente `Seiteninfo`). Fläche `--farbe-flaeche` ohne Schatten, Balken links `--rand-akzent` in `--farbe-marke`, `--radius`, Innenabstand `--abstand-3`, höchstens `--breite-inhalt` breit; Schrift `--groesse-klein` in `--farbe-text`; vorne das Info-Symbol (Kreis mit «i») in `--farbe-marke`, für Screenreader verborgen. Für Screenreader eine Notiz «Über diese Seite» (`role="note"`). Ohne Taste, nicht wegklickbar, auf PC und Handy offen. Steht nie im Seitenkopf (sonst klebt sie am PC mit); *Nur ansehen* bleibt über dem Titel, eine Anzahl (`role="status"`) steht als leise Zeile darunter. Der Text beschreibt die Seite für jede Rolle, die sie sieht, ohne «du kannst …»; was eine lesende Rolle nicht darf, sagt der Hinweis *Nur ansehen*. Ändert sich, was die Seite kann, wird ihre Seiteninfo mitgeprüft |
| Nur lesen | `fieldset.nur-lesen` | Formular, das die eigene Rolle oder die Ansicht nur lesen lässt: die Felder stehen in `<fieldset disabled class="nur-lesen">` (ohne Rand und Abstand, Text in `--farbe-text`, damit er gut lesbar bleibt); Absende- und Aktions-Tasten fehlen, auch «Weitere …», «Entfernen», «… löschen» und Tasten zum Anlegen. In der Ansicht fehlen in der ganzen App alle Tasten, die etwas speichern (Profil, Antwort auf einen Anlass, Passkey); *Abmelden* bleibt |
| Fehlermeldung | `.fehler` | rot, direkt beim Feld (UI-06); betrifft sie das ganze Formular (z. B. *Inzwischen hat jemand anderes dieses Mitglied geändert*), unter dem Formular, mit dem Lösungsweg als Nebentaste daneben (*Neuen Stand laden*) |
| Tabelle | `.tabelle` | nur Verwaltung; auf schmalem Bildschirm (unter `60rem`) waagrecht scrollbar; ab `60rem` ist jede Zeile einzeilig und knapp (Zellen oben und unten mit `--abstand-2`): Tasten brechen nie um; Text, der nicht passt, endet mit „…" (`.zelle-kurz`); die Seite scrollt ab `60rem` nie zur Seite; würde eine Tabelle breiter als ihr Platz, nimmt die Spalte mit Name und Kommentar die übrige Breite und kürzt sich (`.zelle-dehnbar`), sodass die Tabelle nicht zur Seite scrollt und die Tasten ganz im Bild liegen; der volle Text steht in der Detailseite, im Dialog oder, wo es keines von beiden gibt, als `title`; lange Listen (`.tabelle-lang`) ohne *Tabellen-Steuerung* (heute auf keiner Seite) sind ab `60rem` kein eigener Scrollbereich: ihre Spaltentitel kleben beim Scrollen direkt unter dem *Seitenkopf*, und jede Spalte mit freiem Text ist `.zelle-dehnbar` (dort dürfen es mehrere sein, sie teilen sich die übrige Breite), damit die Tabelle immer in ihren Platz passt und nichts abgeschnitten wird; Ausnahme Fairgate: Neue Angaben werden nicht gekürzt (sie werden von dort in Fairgate abgetippt), die Tabelle scrollt dann in ihrer Box; Auf jeder Breite (auch unter `60rem`): höchstens zwei kurze Tasten pro Zeile, ab drei Aktionen steht dort eine Taste «Ändern», die den Dialog *Ändern* öffnet; ist nur eine Aktion möglich, bleibt sie als Taste stehen; enthält sie keine Links oder Tasten, ist der Bereich eine benannte Region mit `tabindex="0"`, damit er per Tastatur scrollt |
| Tabellen-Steuerung | `.tabelle-steuerung` | nur Verwaltung, nur ab `60rem`, heute in *Mitglieder*, *Einladungen* (mit Häkchen-Spalte links zum Auswählen) und *Änderungsverlauf*: Sortieren, Filtern und Spaltenbreite im Spaltentitel. **Box:** eigener Scrollbereich in beide Richtungen, höchstens so hoch wie der Platz unter dem *Seitenkopf* (`100dvh` minus `--hoehe-seitenkopf` minus `--abstand-6`); die Seite scrollt, bis die Box unter dem Seitenkopf liegt, dann scrollt die Box; was über der Tabelle steht, zählt nicht mit. Die Spaltentitel kleben oben in der Box; die Tabelle darf breiter werden als ihr Platz und scrollt dann in der Box zur Seite (Ausnahme zu *Tabelle*). **Spaltentitel** (`.spaltentitel` im `<th>` mit `aria-sort`): Sortiertaste (`.sortier`: Titel und Pfeil; sortiert in `--farbe-marke` mit ↑ bzw. ↓, sonst leises ↕ in `--farbe-text-leise`; erster Klick aufsteigend, zweiter absteigend), Trichter (`.filter-knopf`, `--tippflaeche` hoch und `--abstand-6` breit, «<Spalte> filtern», `aria-expanded`; Filter aktiv: Fläche `--farbe-marke`, Symbol gefüllt in `--farbe-flaeche`), Ziehgriff (`.ziehgriff`, am rechten Rand innerhalb des Titels, `role="separator"`, senkrecht, Wert in rem; Strich `--rand-dick` in `--farbe-linie`, beim Zeigen und Ziehen `--farbe-marke`; Pfeil links/rechts ändert um 0,5 rem). Sortiertaste mindestens `--tippflaeche` hoch; ist die Spalte schmaler als der Titel, endet er mit „…“. Die Startbreiten sind so gewählt, dass die Tabelle bei einem Fenster von 1280 px ohne Scrollen passt. **Aufklapper** (`.aufklapper`, `popover`): Karte mit `--schatten-karte` unter dem Spaltentitel, Esc und Klick daneben schliessen, der Fokus geht zum Trichter zurück; Titel «<Spalte> zeigen» (fett, `--groesse-klein`), darunter Häkchen als *Auswahlfläche* (bei mehr als acht Werten zweispaltig; beim Konto mit der Anzahl je Zustand leise rechts), von–bis als zwei *Felder* oder ein Textfeld «enthält»; jede Wahl wirkt sofort; unten «Alle zeigen» (Textlink) und «Schliessen» (*Nebentaste*). **Kopfzeile** (`.tabellen-kopfzeile`, über der Tabelle): die Anzahl (`role="status"`, gefiltert «9 von 412 Mitgliedern»), je aktiver Filter ein Wort «<Spalte>: <Werte>» (`.filter-wort`, `--farbe-marke` auf `--farbe-marke-zart`, Taste × «Filter <Spalte> entfernen»), rechts «Filter zurücksetzen» (nur mit aktivem Filter) und «Breiten zurücksetzen» als Textlinks. **Breiten:** je Spalte Start-, Mindest- und Höchstbreite in rem, auf dem Gerät gespeichert. **Klebende Spalten:** die Aktionsspalte rechts (`.klebt-rechts`), die Häkchen-Spalte links (`.klebt-links`), auf `--farbe-flaeche` mit einer Linie `--rand-duenn` in `--farbe-linie` zur scrollenden Seite. **Merken:** Sortierung, Häkchen und Zahlen stehen in der Adresse, Textfilter und Suche nie (Datenschutz); beides hält ein Gedächtnis im Arbeitsspeicher, solange der Tab offen ist. Unter `60rem` zeigt der Spaltentitel nur den Text: kein Pfeil, kein Trichter, kein Griff, keine gespeicherten Breiten |
| Zelle, gekürzt | `.zelle-kurz` | freier Text in einer Tabellenzelle (Name, Kommentar, Betreff): einzeilig, ein zu langer Text endet mit „…"; nur ab `60rem`. Die Klasse steht auf dem Textelement in der Zelle (z. B. `<span class="leise zelle-kurz">`), nicht auf dem `<td>`: dort wirkt die Höchstbreite ohne festes Tabellenlayout nicht; in `.zelle-dehnbar` wird sie schmaler, wenn der Platz fehlt |
| Zelle, dehnbar | `.zelle-dehnbar` | nur ab `60rem`: die eine Spalte einer Tabelle mit freiem Text (Name, Kommentar) nimmt die Breite, die die übrigen Spalten lassen; in einer langen Liste (`.tabelle-lang`) können es mehrere sein, sie teilen sich diese Breite; `<div class="zelle-dehnbar">` als einziges Kind des `<td>`, darin Name und Kommentar als `.zelle-kurz` und Plaketten nebeneinander in einer Zeile; Plaketten bleiben ganz; der Name (erstes Element) hat Vorrang und endet erst mit „…", wenn er allein nicht passt, ein Kommentar dahinter nimmt nur den Rest und endet mit „…". Unter `60rem` steht der Inhalt wie in jeder Zelle |
| Ändern-Dialog | `<dialog class="karte">` | öffnet die Taste «Ändern» einer Tabellenzeile (auf jeder Breite): Name der Zeile, der volle Text (z. B. Kommentar) und die Aktionen, die gerade gehen, je als Taste; jede Taste schliesst den Dialog und öffnet den Dialog der Aktion; «Abbrechen» schliesst; zählt für UI-04 als eigener Bildschirm |
| Rückfrage | `<dialog class="karte">` | Titel, darunter der Inhalt (Name der Zeile, Auswahl, Feld), zuunterst die Tasten in einer `.leiste`: zuerst «Abbrechen» (Nebentaste), zuletzt die Haupttaste; sie nennt, was sie tut («Löschen», «Entziehen», «Vergeben»). Gibt es zwei Entscheide, steht der zweite als Nebentaste dazwischen. Ein Fehler steht als *Fehlermeldung* über den Tasten, der Dialog bleibt offen. Bei Erfolg, oder wenn sich der Stand inzwischen geändert hat, schliesst er; die Liste lädt neu und sagt es in einem Satz über der Tabelle, der den Fokus bekommt. |
| Seitenkopf | `.seitenkopf` | nur Verwaltung: Pfad und `<h1>` einer Seite zusammen; ab `60rem` klebt er oben am Inhalt, auf der Fläche in `--farbe-hintergrund` mit einer dünnen Linie in `--farbe-linie` darunter, die beim Scrollen hereinblendet (rein in CSS per `animation-timeline: scroll()`; Browser ohne diese Zeitleiste zeigen die Linie immer); Seiten ohne Pfad kleben nur mit dem Titel; steht ein Hinweis darüber (*Nur ansehen*), beginnt der Seitenkopf unter ihm und überdeckt ihn nie; er ist seitlich etwas breiter als der Inhalt, damit der Schatten einer Tabelle darunter nicht durchscheint; seine Höhe gibt er als `--hoehe-seitenkopf` weiter, darunter kleben die Spaltentitel der *Tabelle*; unter `60rem` und im Druck klebt nichts |
| Treffer (Spielersuche) | `.treffer` | Trefferbereich der Spielersuche unter dem Suchfeld, überall wo sie steht (Rolle vergeben): immer da, mit fester Höhe `min(26.875rem, 35dvh)`, also etwa 5 Treffer, auf niedrigen Bildschirmen höchstens 35 % der sichtbaren Höhe; `26.875rem` sind 5 Treffer zu je zwei Zeilen (Name, darunter leise Angaben): 5 × 4,9375rem je `.auswahl` (Text 1,125 × 1,5 + leise 1 × 1,5 Zeilenhöhe, 2 × `--abstand-2` Polster, 2 × `--rand-dick` Rand, `--abstand-2` Abstand unten) + 2,1875rem Legende; Tippen und Treffer ändern die Grösse nie; vor der Suche steht darin leise «Ab 2 Buchstaben.», bei keinem Ergebnis «Keine Treffer.», bei einem Fehler dessen Text, alles im selben Bereich; bei mehr Treffern scrollt nur er, mit Tastatur und Finger; die Angabe steht nicht zusätzlich als Hilfetext unter dem Feld, beschreibt das Feld aber per `aria-describedby`; kein Aussenabstand unter der Gruppe im Bereich |
| Symbol | `.symbol` | eigene SVG-Symbole, 24er-Raster, Strich 2, immer mit Text |
| App-Rahmen | `.app` | umschliesst Kopfleiste, Inhalt und Reiter; misst die Breite fürs PC-Layout (Container `app`) |
| Rahmen in der App | `.app-rahmen` | in der Mitglieder-App unter `.app`; unter `60rem` ein Block, ab `60rem` ein Raster mit drei Spalten `1fr auto 1fr`: Kopfleiste über die ganze Breite, die Reiter in der Mitte (bezogen auf die ganze Breite, nicht auf den Platz rechts vom Schriftzug); `.app` selbst lässt sich nicht per Container-Abfrage stylen, nur seine Nachkommen |
| Inhaltsbereich | `.inhalt` | eine Spalte, höchstens `--breite-inhalt`, Seitenrand, im Querformat mindestens der sichere Bereich (`env(safe-area-inset-left/right)`) |
| Leiste | `.leiste` | Suche, Filter und Tasten nebeneinander, bricht bei Platzmangel um |
| Verwaltungsrahmen | `.verwaltung` | Seitenleiste links, Inhalt rechts; auf schmalem Bildschirm untereinander |
| Fusszeile | `footer.inhalt.leise` | nur vor dem Login (Einstiegsseite, Login, Login mit Mail-Code) und auf der Startseite: Links „Hilfe" · „Datenschutz" · Version; nicht auf Profil, Hilfe, Datenschutz, Fehlerseite und in der Verwaltung; als letztes Element (ohne Reiter) mit Abstand über dem Home-Balken |
| Nebentext | `.leise` | kleiner und leiser, für Hilfen und Nebeninfos |
| Name mit Rufname | Svelte-Komponente, Nebentext `.leise` | Rufname in `--farbe-text` und Grundgrösse, dahinter mit einem Leerzeichen der amtliche Name als `.leise` («Hannes Johannes Muster»); bricht die Zeile um, darf der amtliche Name in die nächste rutschen. Ohne Rufname nur der amtliche Name in normaler Schrift. Der amtliche Name heisst «Vorname Nachname», in den Verwaltungsbereichen für Anlässe und Mitteilungen «Nachname, Vorname». Screenreader lesen alles, nichts wird versteckt |
| Name mit Rufname, kurze Textform | reine Textfunktion | dieselbe Regel für Fliesstext und reinen Text: «Rufname (Vorname Nachname)», ohne Rufname «Vorname Nachname»; die Begrüssung nimmt nur den Rufnamen. Nur eingeloggt; Seiten ohne Login und die Mitgliederverwaltung zeigen den amtlichen Namen |
| Breite Taste | `.taste-breit` | Zusatz zu einer Taste: volle Breite (Formulare auf dem Handy) |
| Feld-Zeile | `.feld-zeile` | nur Verwaltung: Bezeichnung links, Eingabe rechts, gleiche Schriftgrösse; unter `60rem` steht die Bezeichnung über dem Feld |
| Inaktive Taste | `.taste-haupt:disabled`, `.taste-neben:disabled` | nur Verwaltung: grau, solange es nichts zu speichern gibt; die Taste nennt, was sie speichert (z. B. «Angaben speichern»); Haupt- und Nebentaste sehen inaktiv gleich aus |
| Spalten | `.spalten` | nur Verwaltung: zwei Spalten ab `60rem` |
| Kennzahl | `.kennzahl` in `.kennzahlen` | nur Verwaltung: Karte mit einer Zahl in `--groesse-titel` und dem Text darunter in `.leise` (*kommen*, *noch keine Antwort*); mehrere nebeneinander, brechen um |
| Mehrzeiliger Text | `.mehrzeilig` | Freitext mit Zeilenumbrüchen anzeigen, wie eingegeben (Einladung eines Anlasses) |

### Welche Fläche wofür

**UI-08: Jedes Thema einer Seite steht in einer eigenen Fläche.** Wer eine Seite öffnet, soll
sich an den Flächen zurechtfinden, ohne den ganzen Text zu lesen. Welche Fläche es ist, sagt
ihre Funktion und wie lange sie bleibt; Farbe und Balken zeigen das an. Eine neue Art Fläche
kommt nur hierher, wenn sie sich in Funktion oder Lebensdauer von allen bestehenden
unterscheidet.

| Fläche | Bedeutung | Lebensdauer |
|--------|-----------|-------------|
| Karte | ein festes Thema der Seite (Login: *Mit Passkey*, *Mit Code*) | bleibt immer |
| Aufklappbereich | ein festes Thema auf einer langen Seite (Profil) | bleibt immer |
| Kachel | führt weiter oder löst eine Aktion für einen Eintrag aus (*Anlass ›*, *iPhone · Entfernen*) | so lange, wie es den Eintrag gibt |
| Kachel hervorgehoben (Balken in Petrol) | das Wichtigste, was gerade läuft; man kann sie nicht wegklicken | solange es aktuell ist |
| Hinweis (gelbbrauner Balken) | eine Mitteilung oder ein Angebot an das Mitglied (*Passkey einrichten*) | vorübergehend: verschwindet, wenn erledigt oder weggeklickt; *Nur ansehen* bleibt, solange die Rolle nur liest |
| Seiteninfo (Balken in Petrol, nur Verwaltung) | wozu die Seite da ist und wofür nicht | bleibt immer |

Teile eines Bausteins heissen `<baustein>-<teil>`, z. B. `.kopf-wappen` (der Schriftzug; der Name stammt aus MyTCO), `.feld-hilfe`,
`.zaehler-balken`, `.zaehler-voll`, `.zaehler-text`, `.kachel-pfeil`, `.seitenleiste-bereich`,
`.klappe-titel`, `.kopf-titel`, `.kopf-zusatz`. Ohne Teil-Schreibweise, weil sie eigene Bausteine
sind: `.app-rahmen`, `.seitenkopf`, `.zelle-kurz`, `.zelle-dehnbar`, `.treffer`. Der aktive Reiter
und der aktive Eintrag der Seitenleiste tragen `aria-current="page"`, keine eigene Klasse.

## Layout und Navigation

**Mitglieder-App (Handy zuerst):** Kopfleiste oben, Inhalt in einer Spalte (höchstens
`--breite-inhalt`), Reiter unten. Ab `60rem` Breite stehen die Reiter mit denselben Symbolen wie auf dem Handy,
Symbol und Wort nebeneinander, in der Mitte der Kopfleiste (eine einzige Zeile in Petrol). Nicht
aktiv: weisse Schrift auf Petrol; aktiv: helle Pille (`--farbe-marke-zart`) mit Schrift in
`--farbe-marke`, fett, ohne Unterstreichung; Hover hellt leicht auf; Fokus als Rahmen in
`--farbe-marke-hell`; Tippfläche mindestens `--tippflaeche`. Der Titel der Seite steht dann
zwischen dem Schriftzug und den Reitern und wird gekürzt, wenn der Platz fehlt; die Reiter verschiebt
er nie.

- **Reiter:** Start · Profil. Höchstens 4 Reiter, kein verstecktes Menü (☰). Die Reiter stehen
  nach dem Login auf jeder Seite der App; jede Seite markiert den Reiter ihres Bereichs
  ([feste Ordnung](#feste-ordnung)). Vor dem Login (Einstiegsseite, Login, Login mit Mail-Code,
  Hilfe und Datenschutz ohne Sitzung) und in der Verwaltung gibt es keine Reiter.
- **Startseite:** „Hoi <Rufname, sonst Vorname>", für Konten mit Verwaltungsrolle direkt darunter die Kachel
  „Verwaltung ›", dann „Jetzt aktuell" (Kacheln, die wichtigste hervorgehoben); Anlässe stehen als Kacheln unter „Jetzt aktuell" (A-STARTSEITE-02, A-STARTSEITE-04). Kommende Anlässe
  stehen unter „Jetzt aktuell" als hervorgehobene Kachel mit Datum und dem eigenen Stand
  (A-ANLASS-01). Angebote stehen vor „Jetzt aktuell", jedes als eigener Hinweis
  und immer nur eines zugleich (UI-04): zuerst *Passkey einrichten*, danach *Mitteilungen aufs Handy?*.
  Nach den Angeboten „Mitteilungen" (BB-FR-11): alle angehefteten und die drei neuesten anderen,
  je als Kachel mit Link (Titel fett, darunter leise Datum und der Anfang des Texts, einzeilig
  gekürzt auf 120 Zeichen); angeheftete als `.hervor` mit der Plakette «angeheftet» unter dem
  Titel. Gibt es mehr, folgt die Kachel „Alle Mitteilungen ›"; ohne Mitteilung leise «Noch keine
  Mitteilungen.».
- **Mitteilungen:** Seite „Mitteilungen" mit allen Mitteilungen als Kacheln wie auf der
  Startseite. Die Seite einer Mitteilung zeigt den Titel als `<h1>`, darunter leise Absender und
  Datum, bei geänderten «geändert am …», dann den ganzen Text in einer Karte: Absätze aus
  Leerzeilen, einfache Umbrüche wie eingegeben (`.mehrzeilig`), Adressen mit `http` oder `https`
  als Link (`.adresse`, ohne Trennung, siehe unten). Gibt es sie nicht mehr: Karte «Diese Mitteilung gibt es nicht mehr.» mit dem Link zur
  Übersicht.
- **Unterseiten:** Zurück-Link mit Ziel oben links (Baustein *Zurück*), die Reiter bleiben.
  Formularschritte dürfen den Schritt nennen statt der Elternseite: *E-Mail ändern* Schritt 2
  „‹ Andere Adresse" (zurück zu Schritt 1).
- **Höchstens zwei Stufen unter dem Reiter**, z. B. Profil › E-Mail ändern. Was
  tiefer wäre, wird ein *Umschalter* auf derselben Seite ([Bausteine](#bausteine)) oder ein
  *Blatt von unten* ([Vorgaben für Künftiges](#vorgaben-für-künftiges)).
- **Einstiegsseite** (nur im Handy-Browser, nicht vom Symbol aus): „Willkommen bei myBadibeach", eine Karte „Zuerst auf den Startbildschirm" mit der Anleitung bzw. auf Android der Haupttaste „myBadibeach installieren", darunter der Link „Ohne Startbildschirm weiter" zum Login.
- **Hilfe:** ohne Login, über die Fusszeile; jedes Thema ein Aufklappbereich, der Kontakt eine Karte.
- **Datenschutz:** ohne Login, über die Fusszeile (DS-09); Text der Datenschutzerklärung in einer Karte, solange er nicht freigegeben ist mit dem leisen Vermerk «Entwurf».
- **Fehlerseite** (Seite nicht gefunden oder gerade nicht erreichbar): Kopfleiste und Inhalt
  wie in der Mitglieder-App, auch unter der Verwaltung; oben links „‹ Zur Startseite" bzw.
  „‹ Zur Verwaltung", darunter eine Karte mit Titel und Meldung in Worten (UI-06).
- **Formulare:** mehr als etwa 4 Felder werden in Schritte geteilt, mit Schritt-Zähler.
- **Kontingente** (z. B. höchstens 3 Anmeldungen) zeigt kein Zähler; ein Satz erscheint erst, wenn die Grenze erreicht ist.

**Verwaltung (vor allem am PC):** erreichbar über die Kachel „Verwaltung ›" auf der
Startseite, direkt unter der Begrüssung, nur für Konten mit einer Rolle über *Mitglied* hinaus
(RR-07). Seitenleiste in dunklem Petrol mit
„myBadibeach Verwaltung", den Bereichen, die eine der eigenen Rollen lesen darf, und „‹ Zur App":
*Mitgliederverwaltung* (Mitglieder, Einlesen, Einladungen, Anlässe, Für Fairgate mit Zahl der
offenen, Änderungsverlauf) und *myBadibeach* (Rollen) für die Administration, *Vorstand*
(Mitteilungen) für den Vorstand; wer beide Rollen hat, sieht alle drei. Die erste Seite ist bei
der Administration *Mitglieder*, beim Vorstand *Mitteilungen*. Ab `60rem` bleiben Seitenleiste, Pfad und Titel beim Scrollen stehen (Bausteine *Seitenleiste* und *Seitenkopf*). Unter `60rem` bleibt die Kopfleiste oben stehen wie in der App, die Seitenleiste darunter scrollt weg; der Titel blendet dort in die Kopfleiste ein und ersetzt das Wort „Verwaltung". Tabellen sind ab `60rem` einzeilig (Baustein *Tabelle*). Inhalt: Titel,
Kennzahlen, eine Leiste mit Suche, Filter, Nebentaste und Haupttaste, darunter die Tabelle.
Darf die Rolle einen Bereich nur lesen, gilt der Baustein *Nur lesen* mit dem Hinweis *Nur
ansehen*. Eine Seite ausserhalb der eigenen Bereiche führt zur ersten Seite der Verwaltung, eine
Seite zum Anlegen ohne Schreibrecht zur Liste ihres Bereichs.

- **Rollen** (nur Administration): je Rolle ein Aufklappbereich mit der Zahl in der Titelzeile.
  Darin je Mitglied eine Kachel: der Name als Link zu seiner Seite, bei Ausgetretenen,
  Vorgemerkten und Gesperrten darunter die Plakette «ausgetreten», «wird gelöscht» bzw.
  «gesperrt», rechts die Nebentaste «Entziehen» mit der Rückfrage «Rolle <Rolle> entziehen?»;
  bei der eigenen Administration steht dort zusätzlich «Du kannst danach keine Rollen mehr vergeben und
  siehst diese Seite nicht mehr.». Unten die Nebentaste «<Rolle> vergeben»; sie öffnet einen
  *Aktionsdialog* mit der Suche «Mitglied suchen», wer die Rolle schon hat, ist dort mit «hat die
  Rolle schon» gesperrt. Die Seite eines Mitglieds zeigt die Rollen nur als leise Zeile
  «Rollen: …», für die Administration mit dem Link «Auf der Seite «Rollen» ändern». Darunter die Karte *Ansicht als …*: zwei Auswahlflächen (Mitglied,
  Vorstand) und die Haupttaste «Ansehen». Danach geht es zur
  ersten Seite dieser Rolle; bei Mitglied, das keine Verwaltung hat, zur
  Startseite der App.
- **Mitteilungen** (Seite des Anlasses und Bereich *Mitteilungen*): Taste «Neue Mitteilung», beim
  Anlass dann eine Vorlage oder «Leer anfangen». Titel, Text, Empfänger und Weg stehen in einer
  Karte; an den Verein steht statt der Empfänger der Satz «An alle aktiven Mitglieder.», und der
  Weg beginnt bei «Kein Versand» (BB-FR-12; unter der Taste: «Die Mitteilung steht nur in der App, verschickt wird nichts.»). «Vorschau» zeigt die Zahlen und
  aufklappbar die Namen. «Senden» geht erst mit einer Vorschau zu den aktuellen Eingaben, fragt
  zurück (`<dialog class="karte">`) und ist während des Sendens gesperrt («Wird gesendet …»). Ohne
  Versand gibt es keine Vorschau: Die Taste heisst «Veröffentlichen», die Rückfrage «Jetzt
  veröffentlichen?». Darunter der Verlauf als Tabelle, ohne Empfängernamen, beim Verein ohne die Spalte «Empfänger»;
  angeheftete mit der Plakette «angeheftet». Beim Verein trägt jede Zeile für den Vorstand die Taste «Ändern» (Dialog
  *Ändern* mit «Bearbeiten», «Anheften» bzw. «Ablösen» und «Löschen», je mit eigener Rückfrage;
  BB-FR-10). Das Formular und «Ändern» sieht nur, wer schreiben darf.
Namen von Mitgliedern stehen in allen Tabellen und Listen der Verwaltung als „Nachname,
Vorname", damit sie sich gleich lesen und sortieren.

Unterseiten der Verwaltung tragen über dem Titel den Baustein *Pfad*; die erste Stufe ist der
Eintrag der Seitenleiste. Die obersten Seiten (Einträge der Seitenleiste) haben keinen Pfad.
Druckansichten haben keinen Pfad: Die Auskunft behält ihre Leiste, die Taste heisst
„‹ <Nachname, Vorname>".

### Feste Ordnung

Jede Seite gehört zu genau einem Bereich (Reiter) und hat höchstens eine Elternseite. Der
Zurück-Link führt immer dorthin; die Zurück-Taste oder -Geste des Geräts geht weiter den
Verlauf zurück. Gebaut in `src/lib/ui/navigation.ts`.

| Seite | Reiter | Zurück-Link |
|-------|--------|-------------|
| Start | Start | — |
| Anlass | Start | „‹ Start" |
| Mitteilungen | Start | „‹ Start" |
| Mitteilung | Start | „‹ Mitteilungen" |
| Hilfe, Datenschutz mit Sitzung | Start | „‹ Start" |
| Hilfe, Datenschutz ohne Sitzung, Login mit Mail-Code | — | „‹ Anmelden" |
| Profil | Profil | — |
| E-Mail ändern | Profil | „‹ Profil" |

| Seite der Verwaltung | Pfad |
|----------------------|------|
| Mitglied | Mitglieder › <Nachname, Vorname> |
| Änderungsverlauf eines Mitglieds | Mitglieder › <Nachname, Vorname> › Änderungsverlauf |
| Mitglied anlegen | Mitglieder › Mitglied anlegen |
| Anlass, Neuer Anlass | Anlässe › <Titel> bzw. Neuer Anlass |

### Vorgaben für Künftiges

Noch nicht gebaut; gilt für alles, was tiefer als zwei Stufen würde.

- **Blatt von unten** für das letzte Stück eines Ablaufs: ein
  `<dialog>`, das von unten hereinkommt; „Abbrechen" schliesst es, die Seite darunter bleibt.

### Bewegung und Bedienung

Badibeach soll sich anfühlen wie eine App auf dem iPhone: Was man antippt, reagiert sofort, und
die Bewegung zeigt, wohin man gegangen ist. Dauern und Kurven stehen unter
[Bewegung](#bewegung).

**Seitenwechsel** (View Transitions; ohne Unterstützung im Browser sofort):

| Wechsel | Beispiele | Bewegung |
|---------|-----------|----------|
| gleiche Ebene oder anderer Bereich | Start ↔ Profil, Profil → Hilfe, Einstiegsseite → Login, Login → Start | Inhalt blendet über (`--dauer-kurz`, linear) |
| eine Ebene tiefer im selben Bereich | Start → Hilfe, Login → Datenschutz, Login → Login mit Mail-Code, Profil → E-Mail ändern, Start → Anlass | neue Seite schiebt sich von rechts herein, alte Seite weicht um 28 % nach links (`--dauer-schieben`, `--kurve-schieben`) |
| zurück | Zurück-Link, Reiter auf einer Unterseite | umgekehrt: Seite schiebt sich nach rechts weg |
| Zurück-Taste oder -Geste des Browsers, Verwaltung, unbekannte Adresse | | keine; die Geste animiert der Browser selbst, eine unbekannte Adresse lädt die Seite neu. Lässt sich eine bekannte Seite nicht laden, bewegt sich die Fehlerseite wie die Seite, die sie ersetzt |

Kopfleiste und Statusleisten-Band stehen beim Wechsel still, die Reiter auch, solange sie
auf beiden Seiten stehen. Der Titel in der Kopfleiste ist beim Wechsel weg (die Seite beginnt oben).

**Titel in der Kopfleiste:** Gilt in der Mitglieder-App und in der Verwaltung unter `60rem`, für
jede Seite mit `<h1>` (auch Start), nicht für Seiten ohne `<h1>`. Verschwindet das `<h1>` beim
Scrollen unter der Kopfleiste, blendet sein Text in der Kopfleiste ein (kurze Überblendung mit
etwas Verschieben von unten, `--dauer-kurz`/`--dauer-mittel`, `--kurve-standard`); kommt es
wieder ins Bild, blendet er aus. Bei „Bewegung reduzieren" erscheint und verschwindet er ohne
Bewegung, der Endzustand gilt sofort. Beim Seitenwechsel beginnt die Seite oben, der Titel ist
weg; kommt eine Seite mit gespeicherter Scrollposition zurück, steht er sofort da, falls das
`<h1>` nicht im Bild ist. Wechselt das `<h1>` ohne Seitenwechsel (Schritte eines Ablaufs), zeigt
die Kopfleiste den neuen Titel. Er flackert, springt und bricht nie um. Screenreader hören ihn
nicht doppelt (`aria-hidden`). In der Verwaltung am PC klebt stattdessen der Seitenkopf.

**Reiter:** Der angetippte Reiter wird sofort aktiv, auch wenn die Seite noch lädt; der
Balken gleitet hinüber (`--dauer-mittel`). Weil nur der Rollbereich scrollt, wirkt der Tipp
auch, während der Inhalt noch nachläuft. Jeder Reiter beginnt oben. Wer den aktiven Reiter
nochmals antippt, kommt auf einer Unterseite zur obersten Seite des Bereichs (wie beim
iPhone), auf der obersten Seite nach oben. Nur der Zurück-Link, der aktive Reiter auf einer
Unterseite (er führt wie der Zurück-Link eine Stufe höher) und die Zurück-Taste oder -Geste
des Browsers bringen eine Seite dorthin zurück, wo man sie verlassen hat.

**Aufklappbereiche im Profil** (*Meine Angaben*, *Anmelden mit Passkey*, *Benachrichtigungen*)
sind anfangs zu und merken sich, ob sie offen sind, solange die App offen ist; nach dem
Abmelden sind sie wieder zu.

**Benachrichtigungen im Profil:** zuerst der Schalter «Push auf diesem Gerät», dann die Gruppe
«Mitteilungen zu» mit den Themen und leise «Gilt für Push und E-Mail. …» (nur für die Themen).
In der Ansicht sind die Schalter gesperrt.

**Antippen:** kein grauer Blitz des Browsers, dafür ein Gedrückt-Zustand (`--dauer-kurz`):
Reiter in `--farbe-marke` mit etwas kleinerem Symbol; Kachel als Link in `--farbe-marke-zart`, leicht
verkleinert; Nebentaste, Zurück-Link, Titelzeile des Aufklappbereichs und Textlinks in
`--farbe-marke-zart`; Haupttaste in `--farbe-aktion-dunkel`.

**Markieren:** Kopfleiste, Reiter, Tasten, Zurück-Link, Kacheln als Link und Titelzeilen der
Aufklappbereiche lassen sich nicht markieren und öffnen beim langen Drücken kein Link-Menü.
Fliesstext, Codes, Angaben und Tabellen bleiben markier- und kopierbar.

**Grundeinstellungen:** Doppeltippen zoomt nicht; Zoomen mit zwei Fingern bleibt. Badibeach ist
immer hell (`color-scheme: light`), auch wenn das Gerät dunkel eingestellt ist. Im
Querformat bläht der Browser die Schrift nicht auf.

### Eingabe mit Tastatur

Gilt für jedes Feld, das die Tastatur des Handys öffnet: Profil, Login, Anmeldung zu
Anlässen. Vorbild sind Formulare in iOS-Apps: Die Tastatur
schiebt sich über die Reiter, das Feld steht ruhig darüber.

- **Reiter weg:** Solange ein Feld den Fokus hat, sind die Reiter weg (Handy-Layout, Bedienung
  per Finger). Am PC und mit Maus bleiben sie.
- **Nichts springt:** Die Kopfleiste bleibt oben stehen, der Rollbereich endet über der
  Tastatur. Das Feld rückt mit seiner Bezeichnung einmal ins Blickfeld; danach bewegt sich
  nur, was man selbst scrollt.
- **Eingabetaste:** «Weiter» springt ins nächste Feld desselben Formulars, im letzten Feld
  sendet «Fertig» das Formular ab (Bedienung per Finger). Am PC, auch in der Verwaltung,
  sendet die Eingabetaste wie gewohnt sofort ab.
- **Schriftzug:** Ein Tipp auf den Schriftzug schliesst bei offener Tastatur nur die Tastatur, wie ein
  Tipp auf den Hintergrund; er führt nicht zur Startseite. Erst der nächste Tipp führt weiter.
- **Nach dem Absenden** geht die Tastatur zu, der Fokus geht zum Ergebnis (z. B. zu
  «Ändern» der gespeicherten Angabe).
- **Jedes Feld** hat die passende Tastatur (`type`, `inputmode`) und `autocomplete`.
  Schrift in Feldern nie unter 16 px (`--groesse-text`), sonst zoomt das iPhone hinein.

### Ungespeicherte Änderungen

Wer in einem Formular etwas geändert und nicht gespeichert hat und die Seite in der App
verlässt (Schriftzug, Reiter, Zurück-Link, Pfad, Seitenleiste und andere Links der Verwaltung), bekommt
zuerst die Rückfrage als `<dialog class="karte">`: **«Nicht gespeichert – trotzdem
verlassen?»** mit *Abbrechen* (Nebentaste: bleibt auf der Seite, die Eingaben bleiben) ·
*Verlassen* (Haupttaste: die Eingaben verfallen, die App geht zum Ziel).

- **Ungespeichert** ist ein Formular nur, solange ein Feld vom geladenen Stand abweicht. Wer
  etwas tippt und es wieder zurücksetzt, wird nicht gefragt; nach dem Speichern auch nicht.
- **Welche Formulare:** alle, die Angaben speichern: *Meine Angaben* im Profil, die Antwort auf
  einen Anlass, in der Verwaltung Mitglied (Angaben und Rollen) und Anlass, jeweils beim Anlegen und Bearbeiten, und die Mitteilung, bis sie gesendet ist (geladener Stand: leer oder die gewählte Vorlage). Login, Codes und E-Mail-Wechsel nicht: Sie haben keinen
  gespeicherten Stand, nur einen Ablauf. Im Code trägt das Formular `data-ungespeichert`,
  solange es abweicht.
- **Nur lesen:** Auf Seiten nur zum Lesen und in der Ansicht sind die Formulare gesperrt
  ([Baustein *Nur lesen*](#bausteine)); dort kommt keine Rückfrage.
- **Ohne Rückfrage:** Wechsel, die die App selbst auslöst (nach dem Speichern zur neuen Seite,
  abgelaufene Sitzung, Abmelden), Links aus der App hinaus (Kalender), die Zurück-Taste oder
  -Geste des Browsers oder Handys (auch am PC) und das Schliessen der App. Bei der Geste
  zeigt der Browser die vorige Seite schon an, bevor die App davon erfährt; beim Schliessen gibt es nur den Dialog des
  Browsers, nicht diese Rückfrage.

## Druckseite (Auskunft)

Die Auskunft über die Daten eines Mitglieds (DS-07) ist eine Seite der Verwaltung, die für den
Druck oder als PDF gedacht ist (aus MyTCO übernommen).

- **Fläche:** `.druckseite` hat weissen Grund (`--farbe-flaeche`) und Text in `--farbe-text`; auf
  dem Bildschirm mit Innenabstand, auf Papier ohne.
- **Kopfzeile:** der Schriftzug «myBadibeach» in `--farbe-marke-hell` auf `--farbe-marke` mit
  `--radius` (`.druckseite-wappen`), darunter Titel und Untertitel. Auf Papier ohne Kästchen, der
  Schriftzug in `--farbe-marke`: Browser lassen Hintergründe beim Drucken weg.
- **Tabellen:** Abschnitt als `<h2>` mit Tabelle darunter in `.tabelle` (benannte Region mit `tabindex="0"`, auf dem Handy waagrecht scrollbar, auf Papier nicht beschnitten); 1 px Linien in `--farbe-rand`, Bezeichnung
  links fett, Tabellenkopf in `--farbe-marke-zart`.
- **Tasten:** «‹ <Nachname, Vorname>» und «Drucken oder als PDF speichern» tragen `.nicht-drucken`.
- **Druck:** Unter `@media print` verschwinden `.nicht-drucken`, `.seitenleiste` und `.kopf`,
  dazu der Hinweis «Nur ansehen» (`.hinweis`) und das Band der Ansicht (`.ansicht-band`); der
  Inhalt nutzt die ganze Breite: Rahmen und Raster der Verwaltung werden zu einem Block auf weissem Grund, ohne feste Höhe.

## Sprache

- **Du-Form**, kurze Sätze, Schweizer Schreibweise (ss statt ß), Begrüssung „Hoi".
- Tasten sagen, was passiert („Anmelden", „Speichern und weiter"), nie „OK".
- Optionale Felder tragen „(freiwillig)"; Pflichtfelder bleiben unmarkiert, kein Sternchen.
- Fachbegriffe wie im [Glossar](glossar.md).
- Beispiele in Entwürfen und Tests nur mit erfundenen Namen und Adressen `@example.org`.

## Barrierefreiheit

| ID | Regel |
|----|-------|
| UI-01 | WCAG 2.2 Stufe AA ist die Untergrenze; die E2E-Tests prüfen jeden Bildschirm mit axe auf iPhone, Android und PC. |
| UI-02 | Schrift folgt der Systemeinstellung des Geräts; Grössen und Abstände nur in `rem`. Bis 200 % Schrift wird nichts abgeschnitten und nichts waagrecht gescrollt, ausser Tabellen der Verwaltung. |
| UI-03 | Tasten, Felder und Reiter sind mindestens 48 × 48 px gross (`--tippflaeche`). Der Fokus ist immer sichtbar (`--farbe-marke`, `--fokus-breite`); auf Flächen in Petrol (Kopfleiste, Seitenleiste, Reiter am PC) in `--farbe-marke-hell`. |
| UI-04 | Höchstens eine Haupttaste pro Bildschirm. |
| UI-05 | Bedeutung nie nur über Farbe: Status als Plakette mit Text, Symbole immer mit Text. |
| UI-06 | Fehlermeldungen stehen beim Feld, in Worten, mit Lösungsweg. |
| UI-07 | Codes werden unabhängig von Gross-/Kleinschreibung, Leerzeichen und Bindestrich angenommen. |
| UI-09 | Bewegung gibt es nur, wo sie Orientierung gibt: beim Seitenwechsel, an der Markierung des Reiters, beim Auf- und Zuklappen, bei der Rückfrage, beim Einblenden des Titels in der Kopfleiste ([Bewegung und Bedienung](#bewegung-und-bedienung), Dauern unter [Bewegung](#bewegung)) und im Baustein Anleitung. Bei „Bewegung reduzieren" wechselt alles sofort. Die Anleitung: weiche Überblendung, 3,5 s pro Schritt, 6 s für „Fertig", höchstens 3 Durchläufe, danach steht sie bei „Fertig". Eine Taste hält an (Anhalten · Abspielen · Nochmals abspielen). Bei „Bewegung reduzieren" keine Bewegung und keine Taste; die Bilder stehen nummeriert still nebeneinander. |

Lange Wörter („Mitgliederverwaltung") werden getrennt statt abgeschnitten (`hyphens: auto`
auf `body`, Sprache `de-CH` in `src/app.html`). Ausnahme sind Tabellenköpfe (`.tabelle th`):
Sie trennen nicht, weil die Tabelle auf schmalem Bildschirm ohnehin waagrecht scrollt.
Ebenso ein Link, dessen Text eine Adresse ist (`.adresse`, z. B. im Text einer Mitteilung): Er
trennt nicht (`hyphens: manual`) und bricht an beliebiger Stelle ohne Zeichen um
(`overflow-wrap: anywhere`), weil ein Bindestrich wie ein Teil der Adresse aussähe.
Nicht jeder Browser hat ein Trennwörterbuch; dann bricht `overflow-wrap: break-word` auf `body`
das Wort um. Das greift in einem Flex-Kind nur mit `min-width: 0`: Textblöcke neben einem Symbol
(z. B. Seiteninfo) brauchen es.
