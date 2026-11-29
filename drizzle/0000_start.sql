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
	CONSTRAINT "mitteilung_bezug_check" CHECK ("mitteilung"."bezug" in ('anlass', 'verein')),
	CONSTRAINT "mitteilung_anlass_check" CHECK (("mitteilung"."bezug" = 'anlass') = ("mitteilung"."anlass_id" is not null)),
	CONSTRAINT "mitteilung_weg_check" CHECK ("mitteilung"."weg" in ('push', 'push-sonst-mail', 'push-und-mail'))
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
ALTER TABLE "aenderung" ADD CONSTRAINT "aenderung_mitglied_id_mitglied_id_fk" FOREIGN KEY ("mitglied_id") REFERENCES "public"."mitglied"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "aenderung" ADD CONSTRAINT "aenderung_urheber_mitglied_id_mitglied_id_fk" FOREIGN KEY ("urheber_mitglied_id") REFERENCES "public"."mitglied"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "anlass" ADD CONSTRAINT "anlass_erstellt_von_mitglied_id_fk" FOREIGN KEY ("erstellt_von") REFERENCES "public"."mitglied"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "anlass_anmeldung" ADD CONSTRAINT "anlass_anmeldung_anlass_id_anlass_id_fk" FOREIGN KEY ("anlass_id") REFERENCES "public"."anlass"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "anlass_anmeldung" ADD CONSTRAINT "anlass_anmeldung_mitglied_id_mitglied_id_fk" FOREIGN KEY ("mitglied_id") REFERENCES "public"."mitglied"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "konto" ADD CONSTRAINT "konto_mitglied_id_mitglied_id_fk" FOREIGN KEY ("mitglied_id") REFERENCES "public"."mitglied"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "konto_rolle" ADD CONSTRAINT "konto_rolle_konto_id_konto_id_fk" FOREIGN KEY ("konto_id") REFERENCES "public"."konto"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mitteilung" ADD CONSTRAINT "mitteilung_anlass_id_anlass_id_fk" FOREIGN KEY ("anlass_id") REFERENCES "public"."anlass"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mitteilung" ADD CONSTRAINT "mitteilung_absender_id_mitglied_id_fk" FOREIGN KEY ("absender_id") REFERENCES "public"."mitglied"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "passkey" ADD CONSTRAINT "passkey_konto_id_konto_id_fk" FOREIGN KEY ("konto_id") REFERENCES "public"."konto"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "push_abo" ADD CONSTRAINT "push_abo_sitzung_hash_sitzung_kennung_hash_fk" FOREIGN KEY ("sitzung_hash") REFERENCES "public"."sitzung"("kennung_hash") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "push_abo" ADD CONSTRAINT "push_abo_konto_id_konto_id_fk" FOREIGN KEY ("konto_id") REFERENCES "public"."konto"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sitzung" ADD CONSTRAINT "sitzung_konto_id_konto_id_fk" FOREIGN KEY ("konto_id") REFERENCES "public"."konto"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "aenderung_mitglied_zeitpunkt_idx" ON "aenderung" USING btree ("mitglied_id","zeitpunkt");--> statement-breakpoint
CREATE INDEX "aenderung_zeitpunkt_idx" ON "aenderung" USING btree ("zeitpunkt");--> statement-breakpoint
CREATE UNIQUE INDEX "mitglied_mitgliedernummer_klein_unique" ON "mitglied" USING btree (lower("mitgliedernummer"));--> statement-breakpoint
CREATE UNIQUE INDEX "mitglied_email_klein_unique" ON "mitglied" USING btree (lower("email"));--> statement-breakpoint
CREATE INDEX "mitteilung_anlass_id_gesendet_am_idx" ON "mitteilung" USING btree ("anlass_id","gesendet_am");--> statement-breakpoint
CREATE INDEX "mitteilung_gesendet_am_idx" ON "mitteilung" USING btree ("gesendet_am");--> statement-breakpoint
CREATE INDEX "passkey_konto_id_idx" ON "passkey" USING btree ("konto_id");--> statement-breakpoint
CREATE INDEX "push_abo_konto_id_idx" ON "push_abo" USING btree ("konto_id");--> statement-breakpoint
CREATE UNIQUE INDEX "push_abo_sitzung_hash_unique" ON "push_abo" USING btree ("sitzung_hash");--> statement-breakpoint
CREATE INDEX "sitzung_konto_id_idx" ON "sitzung" USING btree ("konto_id");