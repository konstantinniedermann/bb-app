CREATE TABLE "aenderung" (
	"id" serial PRIMARY KEY NOT NULL,
	"mitglied_id" integer NOT NULL,
	"zeitpunkt" timestamp with time zone DEFAULT now() NOT NULL,
	"urheber_art" text NOT NULL,
	"urheber_mitglied_id" integer,
	"aktion" text NOT NULL,
	"detail" text,
	CONSTRAINT "aenderung_urheber_art_check" CHECK ("aenderung"."urheber_art" in ('admin', 'mitglied', 'automatisch'))
);
--> statement-breakpoint
CREATE TABLE "anlass" (
	"id" serial PRIMARY KEY NOT NULL,
	"titel" text NOT NULL,
	"beginn" timestamp with time zone NOT NULL,
	"ort" text NOT NULL,
	"einladung" text DEFAULT '' NOT NULL,
	"anmeldeschluss" timestamp with time zone NOT NULL,
	"kalender_kennung" text NOT NULL,
	"termin_geaendert_am" timestamp with time zone,
	"erstellt_von" integer,
	"erstellt_am" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "anlass_kalender_kennung_unique" UNIQUE("kalender_kennung"),
	CONSTRAINT "anlass_schluss_check" CHECK ("anlass"."anmeldeschluss" <= "anlass"."beginn")
);
--> statement-breakpoint
CREATE TABLE "anlass_anmeldung" (
	"anlass_id" integer NOT NULL,
	"mitglied_id" integer NOT NULL,
	"antwort" text NOT NULL,
	"bemerkung" text,
	"geaendert_am" timestamp with time zone NOT NULL,
	CONSTRAINT "anlass_anmeldung_anlass_id_mitglied_id_pk" PRIMARY KEY("anlass_id","mitglied_id"),
	CONSTRAINT "anlass_anmeldung_antwort_check" CHECK ("anlass_anmeldung"."antwort" in ('kommt', 'kommt-nicht')),
	CONSTRAINT "anlass_anmeldung_bemerkung_check" CHECK ("anlass_anmeldung"."antwort" = 'kommt-nicht' or "anlass_anmeldung"."bemerkung" is null)
);
--> statement-breakpoint
CREATE TABLE "anmeldung" (
	"id" serial PRIMARY KEY NOT NULL,
	"kategorie_id" integer NOT NULL,
	"status" text DEFAULT 'bestaetigt' NOT NULL,
	"kommentar" text,
	"suchtext" text,
	"angemeldet_am" timestamp with time zone NOT NULL,
	"geaendert_am" timestamp with time zone NOT NULL,
	CONSTRAINT "anmeldung_status_check" CHECK ("anmeldung"."status" in ('bestaetigt', 'beantragt', 'abgelehnt', 'zurueckgezogen')),
	CONSTRAINT "anmeldung_suchtext_check" CHECK (char_length("anmeldung"."suchtext") <= 120)
);
--> statement-breakpoint
CREATE TABLE "anmeldung_spieler" (
	"anmeldung_id" integer NOT NULL,
	"mitglied_id" integer NOT NULL,
	CONSTRAINT "anmeldung_spieler_anmeldung_id_mitglied_id_pk" PRIMARY KEY("anmeldung_id","mitglied_id")
);
--> statement-breakpoint
CREATE TABLE "gespraech" (
	"id" serial PRIMARY KEY NOT NULL,
	"turnier_id" integer NOT NULL,
	"mitglied_id" integer NOT NULL,
	"zustand" text DEFAULT 'offen' NOT NULL,
	"gelesen_am" timestamp with time zone,
	"letzte_am" timestamp with time zone NOT NULL,
	CONSTRAINT "gespraech_turnier_mitglied_unique" UNIQUE("turnier_id","mitglied_id"),
	CONSTRAINT "gespraech_zustand_check" CHECK ("gespraech"."zustand" in ('offen', 'erledigt'))
);
--> statement-breakpoint
CREATE TABLE "ic_abruf" (
	"saison" integer NOT NULL,
	"wettbewerb" text NOT NULL,
	"versucht_am" timestamp with time zone NOT NULL,
	"wort" text NOT NULL,
	CONSTRAINT "ic_abruf_saison_wettbewerb_pk" PRIMARY KEY("saison","wettbewerb"),
	CONSTRAINT "ic_abruf_wettbewerb_check" CHECK ("ic_abruf"."wettbewerb" in ('ic', 'jic')),
	CONSTRAINT "ic_abruf_wort_check" CHECK ("ic_abruf"."wort" in ('ok', 'keine-teams', 'form', 'stoerung'))
);
--> statement-breakpoint
CREATE TABLE "ic_begegnung" (
	"saison" integer NOT NULL,
	"team_id" integer NOT NULL,
	"begegnung_id" integer NOT NULL,
	"runde" integer NOT NULL,
	"datum" date NOT NULL,
	"heim" text NOT NULL,
	"gast" text NOT NULL,
	"heim_punkte" integer,
	"gast_punkte" integer,
	CONSTRAINT "ic_begegnung_saison_team_id_begegnung_id_pk" PRIMARY KEY("saison","team_id","begegnung_id")
);
--> statement-breakpoint
CREATE TABLE "ic_bericht" (
	"saison" integer NOT NULL,
	"team_id" integer NOT NULL,
	"begegnung_id" integer NOT NULL,
	"tco_heim" boolean NOT NULL,
	"tco_saetze" integer NOT NULL,
	"gegner_saetze" integer NOT NULL,
	"tco_games" integer NOT NULL,
	"gegner_games" integer NOT NULL,
	CONSTRAINT "ic_bericht_saison_team_id_begegnung_id_pk" PRIMARY KEY("saison","team_id","begegnung_id")
);
--> statement-breakpoint
CREATE TABLE "ic_entscheid" (
	"saison" integer NOT NULL,
	"team_id" integer NOT NULL,
	"begegnung_id" integer NOT NULL,
	"art" text NOT NULL,
	"runde" integer NOT NULL,
	"datum" date NOT NULL,
	"zeit" text,
	"heim_id" integer NOT NULL,
	"heim_name" text NOT NULL,
	"heim_punkte" integer,
	"heim_markiert" boolean NOT NULL,
	"gast_id" integer NOT NULL,
	"gast_name" text NOT NULL,
	"gast_punkte" integer,
	"gast_markiert" boolean NOT NULL,
	CONSTRAINT "ic_entscheid_saison_team_id_begegnung_id_pk" PRIMARY KEY("saison","team_id","begegnung_id"),
	CONSTRAINT "ic_entscheid_art_check" CHECK ("ic_entscheid"."art" in ('aufstieg', 'abstieg'))
);
--> statement-breakpoint
CREATE TABLE "ic_folgen" (
	"konto_id" integer NOT NULL,
	"team_id" integer NOT NULL,
	"seit" timestamp with time zone NOT NULL,
	CONSTRAINT "ic_folgen_konto_id_team_id_pk" PRIMARY KEY("konto_id","team_id")
);
--> statement-breakpoint
CREATE TABLE "ic_gemeldet" (
	"saison" integer NOT NULL,
	"begegnung_id" integer NOT NULL,
	"gemeldet_am" timestamp with time zone NOT NULL,
	CONSTRAINT "ic_gemeldet_saison_begegnung_id_pk" PRIMARY KEY("saison","begegnung_id")
);
--> statement-breakpoint
CREATE TABLE "ic_partie" (
	"saison" integer NOT NULL,
	"team_id" integer NOT NULL,
	"begegnung_id" integer NOT NULL,
	"art" text NOT NULL,
	"position" integer NOT NULL,
	"saetze" text[] NOT NULL,
	"aufgabe" text,
	CONSTRAINT "ic_partie_saison_team_id_begegnung_id_art_position_pk" PRIMARY KEY("saison","team_id","begegnung_id","art","position"),
	CONSTRAINT "ic_partie_art_check" CHECK ("ic_partie"."art" in ('einzel', 'doppel')),
	CONSTRAINT "ic_partie_aufgabe_check" CHECK ("ic_partie"."aufgabe" in ('tco', 'gegner'))
);
--> statement-breakpoint
CREATE TABLE "ic_rang" (
	"saison" integer NOT NULL,
	"team_id" integer NOT NULL,
	"rang" integer NOT NULL,
	"team_name" text NOT NULL,
	"st_team_id" integer NOT NULL,
	"punkte" integer NOT NULL,
	"saetze" text NOT NULL,
	CONSTRAINT "ic_rang_saison_team_id_st_team_id_pk" PRIMARY KEY("saison","team_id","st_team_id")
);
--> statement-breakpoint
CREATE TABLE "ic_spieler" (
	"saison" integer NOT NULL,
	"team_id" integer NOT NULL,
	"begegnung_id" integer NOT NULL,
	"art" text NOT NULL,
	"position" integer NOT NULL,
	"seite" text NOT NULL,
	"nr" integer NOT NULL,
	"st_id" integer,
	"name" text NOT NULL,
	"klassierung" text NOT NULL,
	"rangliste" integer,
	CONSTRAINT "ic_spieler_saison_team_id_begegnung_id_art_position_seite_nr_pk" PRIMARY KEY("saison","team_id","begegnung_id","art","position","seite","nr"),
	CONSTRAINT "ic_spieler_nr_check" CHECK ("ic_spieler"."nr" in (1, 2)),
	CONSTRAINT "ic_spieler_nummern_check" CHECK (("ic_spieler"."seite" = 'tco' and "ic_spieler"."st_id" is not null and "ic_spieler"."rangliste" is not null) or ("ic_spieler"."seite" = 'gegner' and "ic_spieler"."st_id" is null and "ic_spieler"."rangliste" is null))
);
--> statement-breakpoint
CREATE TABLE "ic_stand" (
	"saison" integer NOT NULL,
	"wettbewerb" text NOT NULL,
	"abgerufen_am" timestamp with time zone NOT NULL,
	CONSTRAINT "ic_stand_saison_wettbewerb_pk" PRIMARY KEY("saison","wettbewerb"),
	CONSTRAINT "ic_stand_wettbewerb_check" CHECK ("ic_stand"."wettbewerb" in ('ic', 'jic'))
);
--> statement-breakpoint
CREATE TABLE "ic_team" (
	"saison" integer NOT NULL,
	"team_id" integer NOT NULL,
	"wettbewerb" text NOT NULL,
	"team_name" text NOT NULL,
	"liga" text NOT NULL,
	"gruppe" integer NOT NULL,
	"reihenfolge" integer NOT NULL,
	CONSTRAINT "ic_team_saison_team_id_pk" PRIMARY KEY("saison","team_id"),
	CONSTRAINT "ic_team_wettbewerb_check" CHECK ("ic_team"."wettbewerb" in ('ic', 'jic'))
);
--> statement-breakpoint
CREATE TABLE "kategorie" (
	"id" serial PRIMARY KEY NOT NULL,
	"turnier_id" integer NOT NULL,
	"name" text NOT NULL,
	"geschlecht" text NOT NULL,
	"art" text NOT NULL,
	"jahrgang_von" integer,
	"jahrgang_bis" integer,
	"klassierung_von" text,
	"klassierung_bis" text,
	"mindestsumme" integer,
	"status" text DEFAULT 'aktiv' NOT NULL,
	CONSTRAINT "kategorie_geschlecht_check" CHECK ("kategorie"."geschlecht" in ('herren', 'damen', 'mixed', 'offen')),
	CONSTRAINT "kategorie_art_check" CHECK (("kategorie"."art" = 'einzel' and "kategorie"."klassierung_von" is not null and "kategorie"."klassierung_bis" is not null and "kategorie"."mindestsumme" is null and "kategorie"."geschlecht" <> 'mixed') or ("kategorie"."art" = 'doppel' and "kategorie"."klassierung_von" is null and "kategorie"."klassierung_bis" is null and "kategorie"."mindestsumme" is not null)),
	CONSTRAINT "kategorie_status_check" CHECK ("kategorie"."status" in ('aktiv', 'abgesagt'))
);
--> statement-breakpoint
CREATE TABLE "konto" (
	"id" serial PRIMARY KEY NOT NULL,
	"mitglied_id" integer NOT NULL,
	"sitzungsversion" integer DEFAULT 1 NOT NULL,
	"gesperrt" boolean DEFAULT false NOT NULL,
	"brief_code_hash" text,
	"brief_code_ablauf" timestamp with time zone,
	"brief_code_benutzt_am" timestamp with time zone,
	"mail_code_hash" text,
	"mail_code_ablauf" timestamp with time zone,
	"mail_code_fehlversuche" integer DEFAULT 0 NOT NULL,
	"passkey_kennung" text,
	"thema_anlaesse" boolean DEFAULT true NOT NULL,
	"thema_cm" boolean DEFAULT true NOT NULL,
	"thema_verein" boolean DEFAULT true NOT NULL,
	CONSTRAINT "konto_mitglied_id_unique" UNIQUE("mitglied_id"),
	CONSTRAINT "konto_brief_code_hash_unique" UNIQUE("brief_code_hash"),
	CONSTRAINT "konto_passkey_kennung_unique" UNIQUE("passkey_kennung")
);
--> statement-breakpoint
CREATE TABLE "konto_rolle" (
	"konto_id" integer NOT NULL,
	"rolle" text NOT NULL,
	CONSTRAINT "konto_rolle_konto_id_rolle_pk" PRIMARY KEY("konto_id","rolle"),
	CONSTRAINT "konto_rolle_rolle_check" CHECK ("konto_rolle"."rolle" in ('mytco', 'mitglieder', 'cm', 'lizenz'))
);
--> statement-breakpoint
CREATE TABLE "mitglied" (
	"id" serial PRIMARY KEY NOT NULL,
	"vorname" text NOT NULL,
	"nachname" text NOT NULL,
	"rufname" text,
	"strasse" text,
	"plz" text,
	"ort" text,
	"email" text,
	"status" text DEFAULT 'aktiv' NOT NULL,
	"mitgliedernummer" text,
	"telefon" text,
	"geschlecht" text,
	"jahrgang" integer,
	"klassierung" text,
	"lizenznummer" text,
	"fairgate_offen_seit" timestamp with time zone,
	"austritt_am" timestamp with time zone,
	"vorgemerkt_am" timestamp with time zone,
	"status_vorher" text,
	CONSTRAINT "mitglied_email_unique" UNIQUE("email"),
	CONSTRAINT "mitglied_status_check" CHECK ("mitglied"."status" in ('aktiv', 'ausgetreten', 'vorgemerkt', 'geloescht')),
	CONSTRAINT "mitglied_geloescht_check" CHECK ("mitglied"."status" = 'geloescht' or ("mitglied"."email" is not null and "mitglied"."strasse" is not null and "mitglied"."plz" is not null and "mitglied"."ort" is not null)),
	CONSTRAINT "mitglied_status_vorher_check" CHECK ("mitglied"."status_vorher" is null or "mitglied"."status_vorher" in ('aktiv', 'ausgetreten')),
	CONSTRAINT "mitglied_vorgemerkt_check" CHECK ("mitglied"."status" <> 'vorgemerkt' or ("mitglied"."vorgemerkt_am" is not null and "mitglied"."status_vorher" is not null)),
	CONSTRAINT "mitglied_ausgetreten_check" CHECK ("mitglied"."status" <> 'ausgetreten' or "mitglied"."austritt_am" is not null),
	CONSTRAINT "mitglied_geschlecht_check" CHECK ("mitglied"."geschlecht" in ('w', 'm')),
	CONSTRAINT "mitglied_klassierung_check" CHECK ("mitglied"."klassierung" is null or "mitglied"."klassierung" in ('N1', 'N2', 'N3', 'N4', 'R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7', 'R8', 'R9', 'keine'))
);
--> statement-breakpoint
CREATE TABLE "mitteilung" (
	"id" serial PRIMARY KEY NOT NULL,
	"bezug" text NOT NULL,
	"anlass_id" integer,
	"turnier_id" integer,
	"kategorie" text,
	"absender_id" integer,
	"gesendet_am" timestamp with time zone NOT NULL,
	"titel" text NOT NULL,
	"text" text NOT NULL,
	"auswahl" text NOT NULL,
	"weg" text NOT NULL,
	"push" integer DEFAULT 0 NOT NULL,
	"mails" integer DEFAULT 0 NOT NULL,
	"ersatz_mails" integer DEFAULT 0 NOT NULL,
	"nicht_erreichbar" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "mitteilung_bezug_check" CHECK ("mitteilung"."bezug" in ('anlass', 'verein', 'turnier')),
	CONSTRAINT "mitteilung_anlass_check" CHECK (("mitteilung"."bezug" = 'anlass') = ("mitteilung"."anlass_id" is not null)),
	CONSTRAINT "mitteilung_turnier_check" CHECK (("mitteilung"."bezug" = 'turnier') = ("mitteilung"."turnier_id" is not null)),
	CONSTRAINT "mitteilung_kategorie_check" CHECK ("mitteilung"."kategorie" is null or "mitteilung"."bezug" = 'turnier'),
	CONSTRAINT "mitteilung_weg_check" CHECK ("mitteilung"."weg" in ('push', 'push-sonst-mail', 'push-und-mail'))
);
--> statement-breakpoint
CREATE TABLE "nachricht" (
	"id" serial PRIMARY KEY NOT NULL,
	"gespraech_id" integer NOT NULL,
	"von" text NOT NULL,
	"admin_mitglied_id" integer,
	"text" text NOT NULL,
	"gesendet_am" timestamp with time zone NOT NULL,
	CONSTRAINT "nachricht_von_check" CHECK ("nachricht"."von" in ('mitglied', 'leitung')),
	CONSTRAINT "nachricht_text_check" CHECK (char_length("nachricht"."text") between 1 and 1000)
);
--> statement-breakpoint
CREATE TABLE "partner_anfrage" (
	"id" serial PRIMARY KEY NOT NULL,
	"kategorie_id" integer NOT NULL,
	"von_id" integer NOT NULL,
	"an_id" integer NOT NULL,
	"gestellt_am" timestamp with time zone NOT NULL,
	CONSTRAINT "partner_anfrage_von_unique" UNIQUE("kategorie_id","von_id"),
	CONSTRAINT "partner_anfrage_selbst_check" CHECK ("partner_anfrage"."von_id" <> "partner_anfrage"."an_id")
);
--> statement-breakpoint
CREATE TABLE "passkey" (
	"kennung" text PRIMARY KEY NOT NULL,
	"konto_id" integer NOT NULL,
	"oeffentlicher_schluessel" text NOT NULL,
	"zaehler" bigint DEFAULT 0 NOT NULL,
	"transporte" text[] DEFAULT '{}'::text[] NOT NULL,
	"rp_id" text NOT NULL,
	"geraet" text NOT NULL,
	"eingerichtet_am" timestamp with time zone NOT NULL,
	"zuletzt_benutzt" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "push_abo" (
	"endpunkt" text PRIMARY KEY NOT NULL,
	"sitzung_hash" text NOT NULL,
	"konto_id" integer NOT NULL,
	"p256dh" text NOT NULL,
	"auth" text NOT NULL,
	"eingerichtet_am" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sitzung" (
	"kennung_hash" text PRIMARY KEY NOT NULL,
	"konto_id" integer NOT NULL,
	"sitzungsversion" integer NOT NULL,
	"erstellt_am" timestamp with time zone NOT NULL,
	"zuletzt_genutzt" timestamp with time zone NOT NULL,
	"passkey_hinweis" boolean DEFAULT false NOT NULL,
	"admin_bestaetigt_am" timestamp with time zone,
	"admin_code_hash" text,
	"admin_code_ablauf" timestamp with time zone,
	"admin_code_fehlversuche" integer DEFAULT 0 NOT NULL,
	"ansicht_rolle" text,
	CONSTRAINT "sitzung_ansicht_rolle_check" CHECK ("sitzung"."ansicht_rolle" is null or "sitzung"."ansicht_rolle" in ('mitglied', 'mitglieder', 'cm', 'lizenz'))
);
--> statement-breakpoint
CREATE TABLE "turnier" (
	"id" serial PRIMARY KEY NOT NULL,
	"jahr" integer NOT NULL,
	"name" text NOT NULL,
	"anmeldeschluss" date NOT NULL,
	"status" text DEFAULT 'vorbereitung' NOT NULL,
	"erstellt_am" timestamp with time zone DEFAULT now() NOT NULL,
	"kontakt_mitglied_id" integer,
	CONSTRAINT "turnier_jahr_unique" UNIQUE("jahr"),
	CONSTRAINT "turnier_status_check" CHECK ("turnier"."status" in ('vorbereitung', 'offen', 'geschlossen'))
);
--> statement-breakpoint
CREATE TABLE "turniernummer" (
	"id" serial PRIMARY KEY NOT NULL,
	"turnier_id" integer NOT NULL,
	"bezeichnung" text NOT NULL,
	"nummer" text NOT NULL,
	"reihenfolge" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "aenderung" ADD CONSTRAINT "aenderung_mitglied_id_mitglied_id_fk" FOREIGN KEY ("mitglied_id") REFERENCES "public"."mitglied"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "aenderung" ADD CONSTRAINT "aenderung_urheber_mitglied_id_mitglied_id_fk" FOREIGN KEY ("urheber_mitglied_id") REFERENCES "public"."mitglied"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "anlass" ADD CONSTRAINT "anlass_erstellt_von_mitglied_id_fk" FOREIGN KEY ("erstellt_von") REFERENCES "public"."mitglied"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "anlass_anmeldung" ADD CONSTRAINT "anlass_anmeldung_anlass_id_anlass_id_fk" FOREIGN KEY ("anlass_id") REFERENCES "public"."anlass"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "anlass_anmeldung" ADD CONSTRAINT "anlass_anmeldung_mitglied_id_mitglied_id_fk" FOREIGN KEY ("mitglied_id") REFERENCES "public"."mitglied"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "anmeldung" ADD CONSTRAINT "anmeldung_kategorie_id_kategorie_id_fk" FOREIGN KEY ("kategorie_id") REFERENCES "public"."kategorie"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "anmeldung_spieler" ADD CONSTRAINT "anmeldung_spieler_anmeldung_id_anmeldung_id_fk" FOREIGN KEY ("anmeldung_id") REFERENCES "public"."anmeldung"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "anmeldung_spieler" ADD CONSTRAINT "anmeldung_spieler_mitglied_id_mitglied_id_fk" FOREIGN KEY ("mitglied_id") REFERENCES "public"."mitglied"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gespraech" ADD CONSTRAINT "gespraech_turnier_id_turnier_id_fk" FOREIGN KEY ("turnier_id") REFERENCES "public"."turnier"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gespraech" ADD CONSTRAINT "gespraech_mitglied_id_mitglied_id_fk" FOREIGN KEY ("mitglied_id") REFERENCES "public"."mitglied"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ic_begegnung" ADD CONSTRAINT "ic_begegnung_saison_team_id_ic_team_saison_team_id_fk" FOREIGN KEY ("saison","team_id") REFERENCES "public"."ic_team"("saison","team_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ic_bericht" ADD CONSTRAINT "ic_bericht_saison_team_id_ic_team_saison_team_id_fk" FOREIGN KEY ("saison","team_id") REFERENCES "public"."ic_team"("saison","team_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ic_entscheid" ADD CONSTRAINT "ic_entscheid_saison_team_id_ic_team_saison_team_id_fk" FOREIGN KEY ("saison","team_id") REFERENCES "public"."ic_team"("saison","team_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ic_folgen" ADD CONSTRAINT "ic_folgen_konto_id_konto_id_fk" FOREIGN KEY ("konto_id") REFERENCES "public"."konto"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ic_partie" ADD CONSTRAINT "ic_partie_bericht_fk" FOREIGN KEY ("saison","team_id","begegnung_id") REFERENCES "public"."ic_bericht"("saison","team_id","begegnung_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ic_rang" ADD CONSTRAINT "ic_rang_saison_team_id_ic_team_saison_team_id_fk" FOREIGN KEY ("saison","team_id") REFERENCES "public"."ic_team"("saison","team_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ic_spieler" ADD CONSTRAINT "ic_spieler_partie_fk" FOREIGN KEY ("saison","team_id","begegnung_id","art","position") REFERENCES "public"."ic_partie"("saison","team_id","begegnung_id","art","position") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kategorie" ADD CONSTRAINT "kategorie_turnier_id_turnier_id_fk" FOREIGN KEY ("turnier_id") REFERENCES "public"."turnier"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "konto" ADD CONSTRAINT "konto_mitglied_id_mitglied_id_fk" FOREIGN KEY ("mitglied_id") REFERENCES "public"."mitglied"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "konto_rolle" ADD CONSTRAINT "konto_rolle_konto_id_konto_id_fk" FOREIGN KEY ("konto_id") REFERENCES "public"."konto"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mitteilung" ADD CONSTRAINT "mitteilung_anlass_id_anlass_id_fk" FOREIGN KEY ("anlass_id") REFERENCES "public"."anlass"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mitteilung" ADD CONSTRAINT "mitteilung_turnier_id_turnier_id_fk" FOREIGN KEY ("turnier_id") REFERENCES "public"."turnier"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mitteilung" ADD CONSTRAINT "mitteilung_absender_id_mitglied_id_fk" FOREIGN KEY ("absender_id") REFERENCES "public"."mitglied"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "nachricht" ADD CONSTRAINT "nachricht_gespraech_id_gespraech_id_fk" FOREIGN KEY ("gespraech_id") REFERENCES "public"."gespraech"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "nachricht" ADD CONSTRAINT "nachricht_admin_mitglied_id_mitglied_id_fk" FOREIGN KEY ("admin_mitglied_id") REFERENCES "public"."mitglied"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "partner_anfrage" ADD CONSTRAINT "partner_anfrage_kategorie_id_kategorie_id_fk" FOREIGN KEY ("kategorie_id") REFERENCES "public"."kategorie"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "partner_anfrage" ADD CONSTRAINT "partner_anfrage_von_id_mitglied_id_fk" FOREIGN KEY ("von_id") REFERENCES "public"."mitglied"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "partner_anfrage" ADD CONSTRAINT "partner_anfrage_an_id_mitglied_id_fk" FOREIGN KEY ("an_id") REFERENCES "public"."mitglied"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "passkey" ADD CONSTRAINT "passkey_konto_id_konto_id_fk" FOREIGN KEY ("konto_id") REFERENCES "public"."konto"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "push_abo" ADD CONSTRAINT "push_abo_sitzung_hash_sitzung_kennung_hash_fk" FOREIGN KEY ("sitzung_hash") REFERENCES "public"."sitzung"("kennung_hash") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "push_abo" ADD CONSTRAINT "push_abo_konto_id_konto_id_fk" FOREIGN KEY ("konto_id") REFERENCES "public"."konto"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sitzung" ADD CONSTRAINT "sitzung_konto_id_konto_id_fk" FOREIGN KEY ("konto_id") REFERENCES "public"."konto"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "turnier" ADD CONSTRAINT "turnier_kontakt_mitglied_id_mitglied_id_fk" FOREIGN KEY ("kontakt_mitglied_id") REFERENCES "public"."mitglied"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "turniernummer" ADD CONSTRAINT "turniernummer_turnier_id_turnier_id_fk" FOREIGN KEY ("turnier_id") REFERENCES "public"."turnier"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "aenderung_mitglied_zeitpunkt_idx" ON "aenderung" USING btree ("mitglied_id","zeitpunkt");--> statement-breakpoint
CREATE INDEX "aenderung_zeitpunkt_idx" ON "aenderung" USING btree ("zeitpunkt");--> statement-breakpoint
CREATE INDEX "anmeldung_kategorie_idx" ON "anmeldung" USING btree ("kategorie_id");--> statement-breakpoint
CREATE INDEX "anmeldung_spieler_mitglied_idx" ON "anmeldung_spieler" USING btree ("mitglied_id");--> statement-breakpoint
CREATE UNIQUE INDEX "kategorie_name_aktiv_unique" ON "kategorie" USING btree ("turnier_id",lower("name")) WHERE "kategorie"."status" = 'aktiv';--> statement-breakpoint
CREATE UNIQUE INDEX "mitglied_mitgliedernummer_klein_unique" ON "mitglied" USING btree (lower("mitgliedernummer"));--> statement-breakpoint
CREATE UNIQUE INDEX "mitglied_email_klein_unique" ON "mitglied" USING btree (lower("email"));--> statement-breakpoint
CREATE INDEX "mitteilung_anlass_id_gesendet_am_idx" ON "mitteilung" USING btree ("anlass_id","gesendet_am");--> statement-breakpoint
CREATE INDEX "mitteilung_turnier_id_gesendet_am_idx" ON "mitteilung" USING btree ("turnier_id","gesendet_am");--> statement-breakpoint
CREATE INDEX "mitteilung_gesendet_am_idx" ON "mitteilung" USING btree ("gesendet_am");--> statement-breakpoint
CREATE INDEX "nachricht_gespraech_idx" ON "nachricht" USING btree ("gespraech_id");--> statement-breakpoint
CREATE INDEX "partner_anfrage_an_idx" ON "partner_anfrage" USING btree ("an_id");--> statement-breakpoint
CREATE INDEX "passkey_konto_id_idx" ON "passkey" USING btree ("konto_id");--> statement-breakpoint
CREATE INDEX "push_abo_konto_id_idx" ON "push_abo" USING btree ("konto_id");--> statement-breakpoint
CREATE UNIQUE INDEX "push_abo_sitzung_hash_unique" ON "push_abo" USING btree ("sitzung_hash");--> statement-breakpoint
CREATE INDEX "sitzung_konto_id_idx" ON "sitzung" USING btree ("konto_id");--> statement-breakpoint
CREATE INDEX "turniernummer_turnier_idx" ON "turniernummer" USING btree ("turnier_id");