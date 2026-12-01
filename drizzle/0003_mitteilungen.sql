-- Mitteilungen des Vorstands (#13): Weg «kein Versand», angeheftet, geändert am; Index für die Übersicht.
ALTER TABLE "mitteilung" DROP CONSTRAINT "mitteilung_weg_check";--> statement-breakpoint
ALTER TABLE "mitteilung" ADD COLUMN "angeheftet" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "mitteilung" ADD COLUMN "geaendert_am" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "mitteilung_bezug_angeheftet_gesendet_am_idx" ON "mitteilung" USING btree ("bezug","angeheftet","gesendet_am");--> statement-breakpoint
ALTER TABLE "mitteilung" ADD CONSTRAINT "mitteilung_weg_check" CHECK ("mitteilung"."weg" in ('kein-versand', 'push', 'push-sonst-mail', 'push-und-mail'));
