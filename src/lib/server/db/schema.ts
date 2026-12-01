import { sql } from 'drizzle-orm';
import {
	bigint,
	boolean,
	check,
	index,
	integer,
	pgTable,
	primaryKey,
	serial,
	text,
	timestamp,
	uniqueIndex
} from 'drizzle-orm/pg-core';

export const mitglied = pgTable(
	'mitglied',
	{
		id: serial('id').primaryKey(),
		vorname: text('vorname').notNull(),
		nachname: text('nachname').notNull(),
		// Freiwillig; pflegt nur das Mitglied selbst im Profil.
		rufname: text('rufname'),
		strasse: text('strasse'),
		plz: text('plz'),
		ort: text('ort'),
		email: text('email').unique('mitglied_email_unique'),
		status: text('status').notNull().default('aktiv'),
		// Leer erlaubt (mehrere Mitglieder ohne Nummer); gesetzt ist sie eindeutig, ohne Rücksicht auf
		// Gross-/Kleinschreibung («A12» = «a12»), gespeichert wie eingegeben.
		mitgliedernummer: text('mitgliedernummer'),
		telefon: text('telefon'),
		geschlecht: text('geschlecht'),
		jahrgang: integer('jahrgang'),
		// Swiss-Tennis-Klassierung (FR-37): N1..N4, R1..R9 oder «keine»; leer = nicht erfasst.
		klassierung: text('klassierung'),
		lizenznummer: text('lizenznummer'),
		// Annahme K-19.2: Gesetzt, sobald das Mitglied eine Angabe selbst geändert hat, die der Verein noch in Fairgate
		// nachführen muss; leer = nichts offen.
		fairgateOffenSeit: timestamp('fairgate_offen_seit', { withTimezone: true }),
		// Zeitpunkt, an dem der Austritt erfasst wurde; die Aufbewahrungsfrist läuft ab hier. Leer = nie ausgetreten.
		austrittAm: timestamp('austritt_am', { withTimezone: true }),
		// Zeitpunkt, an dem das Mitglied zum Löschen vorgemerkt wurde; die Bedenkzeit läuft ab hier.
		vorgemerktAm: timestamp('vorgemerkt_am', { withTimezone: true }),
		// Status vor dem Vormerken (zur Rücknahme); nur bei `vorgemerkt` gesetzt.
		statusVorher: text('status_vorher')
	},
	(t) => [
		check(
			'mitglied_status_check',
			sql`${t.status} in ('aktiv', 'ausgetreten', 'vorgemerkt', 'geloescht')`
		),
		// Adresse und E-Mail dürfen nur bei gelöschten Mitgliedern fehlen.
		check(
			'mitglied_geloescht_check',
			sql`${t.status} = 'geloescht' or (${t.email} is not null and ${t.strasse} is not null and ${t.plz} is not null and ${t.ort} is not null)`
		),
		check(
			'mitglied_status_vorher_check',
			sql`${t.statusVorher} is null or ${t.statusVorher} in ('aktiv', 'ausgetreten')`
		),
		check(
			'mitglied_vorgemerkt_check',
			sql`${t.status} <> 'vorgemerkt' or (${t.vorgemerktAm} is not null and ${t.statusVorher} is not null)`
		),
		check(
			'mitglied_ausgetreten_check',
			sql`${t.status} <> 'ausgetreten' or ${t.austrittAm} is not null`
		),
		check('mitglied_geschlecht_check', sql`${t.geschlecht} in ('w', 'm')`),
		check(
			'mitglied_klassierung_check',
			sql`${t.klassierung} is null or ${t.klassierung} in ('N1', 'N2', 'N3', 'N4', 'R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7', 'R8', 'R9', 'keine')`
		),
		uniqueIndex('mitglied_mitgliedernummer_klein_unique').on(sql`lower(${t.mitgliedernummer})`),
		// Der Login sucht die Adresse ohne Rücksicht auf Gross-/Kleinschreibung: sie muss auch so eindeutig sein.
		uniqueIndex('mitglied_email_klein_unique').on(sql`lower(${t.email})`)
	]
);

export const konto = pgTable('konto', {
	id: serial('id').primaryKey(),
	mitgliedId: integer('mitglied_id')
		.notNull()
		.unique('konto_mitglied_id_unique')
		.references(() => mitglied.id, { onDelete: 'cascade' }),
	sitzungsversion: integer('sitzungsversion').notNull().default(1),
	gesperrt: boolean('gesperrt').notNull().default(false),
	mailCodeHash: text('mail_code_hash'),
	mailCodeAblauf: timestamp('mail_code_ablauf', { withTimezone: true }),
	mailCodeFehlversuche: integer('mail_code_fehlversuche').notNull().default(0),
	// Zufällige Konto-Kennung für WebAuthn (base64url aus 32 Zufallsbytes), gesetzt beim ersten Versuch, einen Passkey einzurichten.
	passkeyKennung: text('passkey_kennung').unique('konto_passkey_kennung_unique'),
	// Themen, zu denen das Mitglied Mitteilungen erhält (FR-41); neue Konten haben alle an.
	themaAnlaesse: boolean('thema_anlaesse').notNull().default(true),
	themaVerein: boolean('thema_verein').notNull().default(true),
	// BB-FR-15: zuletzt zur App eingeladen; leer = noch nie.
	eingeladenAm: timestamp('eingeladen_am', { withTimezone: true })
});

export type Thema = 'anlaesse' | 'verein';
export type Weg = 'kein-versand' | 'push' | 'push-sonst-mail' | 'push-und-mail';
// Worauf sich eine Mitteilung bezieht.
export type Bezug = 'anlass' | 'verein';

export const sitzung = pgTable(
	'sitzung',
	{
		kennungHash: text('kennung_hash').primaryKey(),
		kontoId: integer('konto_id')
			.notNull()
			.references(() => konto.id, { onDelete: 'cascade' }),
		sitzungsversion: integer('sitzungsversion').notNull(),
		erstelltAm: timestamp('erstellt_am', { withTimezone: true }).notNull(),
		zuletztGenutzt: timestamp('zuletzt_genutzt', { withTimezone: true }).notNull(),
		passkeyHinweis: boolean('passkey_hinweis').notNull().default(false),
		adminBestaetigtAm: timestamp('admin_bestaetigt_am', { withTimezone: true }),
		adminCodeHash: text('admin_code_hash'),
		adminCodeAblauf: timestamp('admin_code_ablauf', { withTimezone: true }),
		adminCodeFehlversuche: integer('admin_code_fehlversuche').notNull().default(0),
		// «Ansicht als …» der Administration, nur für diese Sitzung; null heisst keine Ansicht.
		ansichtRolle: text('ansicht_rolle')
	},
	(t) => [
		index('sitzung_konto_id_idx').on(t.kontoId),
		check(
			'sitzung_ansicht_rolle_check',
			sql`${t.ansichtRolle} is null or ${t.ansichtRolle} in ('mitglied', 'vorstand')`
		)
	]
);

export const passkey = pgTable(
	'passkey',
	{
		// Credential-ID, base64url
		kennung: text('kennung').primaryKey(),
		kontoId: integer('konto_id')
			.notNull()
			.references(() => konto.id, { onDelete: 'cascade' }),
		// base64url
		oeffentlicherSchluessel: text('oeffentlicher_schluessel').notNull(),
		zaehler: bigint('zaehler', { mode: 'number' }).notNull().default(0),
		transporte: text('transporte')
			.array()
			.notNull()
			.default(sql`'{}'::text[]`),
		rpId: text('rp_id').notNull(),
		geraet: text('geraet').notNull(),
		eingerichtetAm: timestamp('eingerichtet_am', { withTimezone: true }).notNull(),
		zuletztBenutzt: timestamp('zuletzt_benutzt', { withTimezone: true })
	},
	(t) => [index('passkey_konto_id_idx').on(t.kontoId)]
);

export const kontoRolle = pgTable(
	'konto_rolle',
	{
		kontoId: integer('konto_id')
			.notNull()
			.references(() => konto.id, { onDelete: 'cascade' }),
		rolle: text('rolle').notNull()
	},
	(t) => [
		primaryKey({ columns: [t.kontoId, t.rolle] }),
		check('konto_rolle_rolle_check', sql`${t.rolle} in ('admin', 'vorstand')`)
	]
);

// Änderungsverlauf ohne alte und neue Werte (FR-26); `detail` nennt nur Feld- oder Rollennamen.
export const aenderung = pgTable(
	'aenderung',
	{
		id: serial('id').primaryKey(),
		mitgliedId: integer('mitglied_id')
			.notNull()
			.references(() => mitglied.id, { onDelete: 'cascade' }),
		zeitpunkt: timestamp('zeitpunkt', { withTimezone: true }).notNull().defaultNow(),
		urheberArt: text('urheber_art').notNull(),
		urheberMitgliedId: integer('urheber_mitglied_id').references(() => mitglied.id, {
			onDelete: 'set null'
		}),
		aktion: text('aktion').notNull(),
		detail: text('detail')
	},
	(t) => [
		check(
			'aenderung_urheber_art_check',
			sql`${t.urheberArt} in ('admin', 'mitglied', 'automatisch')`
		),
		index('aenderung_mitglied_zeitpunkt_idx').on(t.mitgliedId, t.zeitpunkt),
		index('aenderung_zeitpunkt_idx').on(t.zeitpunkt)
	]
);

export type Antwort = 'kommt' | 'kommt-nicht';

// Anlass für alle aktiven Mitglieder (FR-27, A-ANLASS-01). Die Kalender-Kennung macht die
// Kalenderdatei ohne Login abrufbar (SI-19); sie enthält keine Personendaten.
export const anlass = pgTable(
	'anlass',
	{
		id: serial('id').primaryKey(),
		titel: text('titel').notNull(),
		beginn: timestamp('beginn', { withTimezone: true }).notNull(),
		ort: text('ort').notNull(),
		einladung: text('einladung').notNull().default(''),
		anmeldeschluss: timestamp('anmeldeschluss', { withTimezone: true }).notNull(),
		kalenderKennung: text('kalender_kennung').notNull().unique('anlass_kalender_kennung_unique'),
		// Gesetzt, sobald der Admin Beginn oder Ort ändert (FR-32).
		terminGeaendertAm: timestamp('termin_geaendert_am', { withTimezone: true }),
		erstelltVon: integer('erstellt_von').references(() => mitglied.id, { onDelete: 'set null' }),
		erstelltAm: timestamp('erstellt_am', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [check('anlass_schluss_check', sql`${t.anmeldeschluss} <= ${t.beginn}`)]
);

// Antwort eines Mitglieds zu einem Anlass; auch die Abmeldung heisst Anmeldung (Glossar).
export const anlassAnmeldung = pgTable(
	'anlass_anmeldung',
	{
		anlassId: integer('anlass_id')
			.notNull()
			.references(() => anlass.id, { onDelete: 'cascade' }),
		mitgliedId: integer('mitglied_id')
			.notNull()
			.references(() => mitglied.id, { onDelete: 'cascade' }),
		antwort: text('antwort').$type<Antwort>().notNull(),
		bemerkung: text('bemerkung'),
		geaendertAm: timestamp('geaendert_am', { withTimezone: true }).notNull()
	},
	(t) => [
		primaryKey({ columns: [t.anlassId, t.mitgliedId] }),
		check('anlass_anmeldung_antwort_check', sql`${t.antwort} in ('kommt', 'kommt-nicht')`),
		check(
			'anlass_anmeldung_bemerkung_check',
			sql`${t.antwort} = 'kommt-nicht' or ${t.bemerkung} is null`
		)
	]
);

// Push-Abo eines Geräts (FR-40); hängt an der Sitzung und verschwindet mit ihr.
export const pushAbo = pgTable(
	'push_abo',
	{
		endpunkt: text('endpunkt').primaryKey(),
		sitzungHash: text('sitzung_hash')
			.notNull()
			.references(() => sitzung.kennungHash, { onDelete: 'cascade' }),
		kontoId: integer('konto_id')
			.notNull()
			.references(() => konto.id, { onDelete: 'cascade' }),
		p256dh: text('p256dh').notNull(),
		auth: text('auth').notNull(),
		eingerichtetAm: timestamp('eingerichtet_am', { withTimezone: true }).notNull()
	},
	(t) => [
		index('push_abo_konto_id_idx').on(t.kontoId),
		// FR-40: ein Abo je Sitzung, also je Gerät.
		uniqueIndex('push_abo_sitzung_hash_unique').on(t.sitzungHash)
	]
);

// Mitteilung mit Zählern der Zustellung (FR-45); beim Verein zugleich der Eintrag der Übersicht
// (BB-FR-11): angeheftet, geändert am. Ohne Versand bleiben die Zähler 0 (BB-FR-12).
export const mitteilung = pgTable(
	'mitteilung',
	{
		id: serial('id').primaryKey(),
		bezug: text('bezug').$type<Bezug>().notNull(),
		anlassId: integer('anlass_id').references(() => anlass.id, { onDelete: 'cascade' }),
		absenderId: integer('absender_id').references(() => mitglied.id, { onDelete: 'set null' }),
		gesendetAm: timestamp('gesendet_am', { withTimezone: true }).notNull(),
		titel: text('titel').notNull(),
		text: text('text').notNull(),
		auswahl: text('auswahl').notNull(),
		weg: text('weg').$type<Weg>().notNull(),
		push: integer('push').notNull().default(0),
		mails: integer('mails').notNull().default(0),
		ersatzMails: integer('ersatz_mails').notNull().default(0),
		nichtErreichbar: integer('nicht_erreichbar').notNull().default(0),
		angeheftet: boolean('angeheftet').notNull().default(false),
		geaendertAm: timestamp('geaendert_am', { withTimezone: true })
	},
	(t) => [
		check('mitteilung_bezug_check', sql`${t.bezug} in ('anlass', 'verein')`),
		check('mitteilung_anlass_check', sql`(${t.bezug} = 'anlass') = (${t.anlassId} is not null)`),
		check(
			'mitteilung_weg_check',
			sql`${t.weg} in ('kein-versand', 'push', 'push-sonst-mail', 'push-und-mail')`
		),
		index('mitteilung_anlass_id_gesendet_am_idx').on(t.anlassId, t.gesendetAm),
		index('mitteilung_gesendet_am_idx').on(t.gesendetAm),
		index('mitteilung_bezug_angeheftet_gesendet_am_idx').on(t.bezug, t.angeheftet, t.gesendetAm)
	]
);
