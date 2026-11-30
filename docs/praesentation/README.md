[← Übersicht](../index.md)

# Präsentationen

Material, mit dem die Badibeach-App im Verein vorgestellt wird. Momentaufnahmen, nicht
nachgeführt: Was gilt, steht in den [Anforderungen](../anforderungen/anforderungen.md) und den
[Abklärungen](../abklaerungen.md).

| Datum | Anlass | Datei |
|-------|--------|-------|
| 25.11.2026 | **Teaser für den Vorstand:** 1 Minute 07, 1920 × 1080, 30 fps, mit Musik. Soll Vorfreude wecken und Lust machen, die offenen Fragen gemeinsam zu beantworten | nur lokal: `intern/teaser/2026-11-teaser-badibeach-app.mp4` |

## Teaser 2026

**Das Video ist ein Entwurf, kein Entscheid.** Alle Bildschirme sind gezeichnet, es gibt keine
App ([ADR-002](../adr/adr-002-erst-klaeren-dann-bauen.md)); im Bild steht durchgehend «Entwurf ·
keine Aufnahme der App». Personen sind erfunden (Lea Beispiel, Nora Muster, Jan Muster).
Farben und Schrift lehnen sich an badibeach.ch an (Petrol, Limette, PT Sans). Die Musik ist
selbst erzeugt, ohne fremde Lizenzen.

**Ablage:** Das Video liegt nur in `intern/teaser/` und nicht im öffentlichen Repo: Der Vorstand
sieht den Teaser zuerst, und über das Video im Repo hat der Verein nicht entschieden
([K-20.2](../abklaerungen.md)). Das Logo ist freigegeben; im Repo steht davon nur das Emblem als
App-Symbol ([UI-Leitbild](../ui-leitbild.md#schriftzug-und-app-symbol)). Die Quelle unter
[`teaser-quelle/`](teaser-quelle/) enthält das Logo nicht; es wird beim Rendern als Pfad
übergeben.

**Ablauf:**

| Zeit | Szene | Zeigt |
|------|-------|-------|
| 0:00 | «Turniere. Felder. Mitspieler. Infos.» → «Alles an einem Ort.» | |
| 0:06 | Logo, «Die Badi.Beach-App» | |
| 0:10 | Handy mit Startseite, «Der Verein in der Badetasche.» | |
| 0:18 | Zutritt: Handy ans Schloss, Türe offen, Materialcontainer offen | A-ZUTRITT-01 |
| 0:26 | Felder: Belegung des Abends, Feld freigeben, Push, ein anderes Team übernimmt | A-FELD-01, -04 bis -08 |
| 0:38 | Mitspieler: Suche mit Niveau senden, Push, jemand sagt zu | A-SUCHE-01 bis -04 |
| 0:47 | Clubturnier und Open Court: freie Plätze, anmelden mit einem Tipp | A-TURNIER-02, -05, A-OPENCOURT-02, -04 |
| 0:54 | Vom Vorstand: wichtige Mitteilung zuoberst | A-INFO-05, -06 |
| 1:01 | Logo, «Wir bauen sie gemeinsam.» | |

**Annahmen im Video** (offene Fragen, die das Video für die Geschichte vorwegnimmt; Stand
25.11.2026, keine davon gilt durch das Video als beantwortet). Inzwischen beantwortet sind
K-03.1 und K-03.2 (drei Felder, feste Zeitfenster) und K-13 (Kontakt über Telefon und E-Mail
aus dem Profil) → [Abklärungen](../abklaerungen.md#beantwortet):

- Annahme K-21: Das Schliesssystem lässt sich mit dem Handy öffnen, durch Hinhalten ans Schloss.
- Annahme K-02: Reservationen stehen in der App und werden dort verwaltet.
- Annahme K-03: Eine Reservation ist ein Abend mit Startzeit; die Felder heissen nach Farben
  (Gelb, Rot, Blau). Von der Website gestützt ist nur das «blaue Feld», reservierbar ab 20:30.
  Wie viele Felder es gibt, sagt das Video nicht aus.
- Annahme K-17: Ein Feld lässt sich am selben Tag freigeben; alle Mitglieder bekommen eine
  Push-Mitteilung; das erste Team, das zugreift, übernimmt.
- Annahme K-18: Das Niveau hat drei Stufen (Einsteiger, Mittel, Fortgeschritten).
- Annahme K-13: Auf eine Suche sagt man in der App zu, ohne Chat.
- Annahme K-15: Am Clubturnier meldet man sich als 2er-Team an; die Plätze sind begrenzt.
- Annahme K-16: Ein Open Court findet ab einer Mindestzahl statt (im Video 8).

**Neu erzeugen** (Ordner [`teaser-quelle/`](teaser-quelle/)): Die Bühne ist eine HTML-Seite
(`stage.html`), deren Funktion `seek(t)` jedes Bild aus der Zeit berechnet; Texte und Zeiten
stehen dort. `render.py` nimmt die Bilder mit Chromium auf, `musik.py` erzeugt die Musik zu
denselben Zeiten. Gebraucht werden `uv`, `ffmpeg` und die Schrift PT Sans (auf macOS vorhanden).
Die Python-Pakete `playwright`, `numpy` und `scipy` lädt `uv` nur für den Lauf; sie gehören
nicht zum Produkt und stehen in keinem Manifest. Der Projektleiter hat sie für dieses Video freigegeben, nicht
für die App (29.11.2026).

```bash
cd docs/praesentation/teaser-quelle
make video        # LOGO=… und ZIEL=… bei Bedarf überschreiben, Vorgabe: intern/teaser/
```

Eine einzelne Szene neu rendern: `uv run --with playwright python render.py <logo> 4` (Nummern
0–8, Schnitte in `render.py`); ein Einzelbild: `… render.py <logo> --bild 20.5`.
