-- Rollen von Badibeach statt der tco-app: `mytco` wird `admin`, `mitglieder` wird `vorstand` (#9).
-- Erst die Checks lösen, dann die Zeilen lokaler Datenbanken umschreiben, dann die Checks neu setzen.
ALTER TABLE "konto_rolle" DROP CONSTRAINT "konto_rolle_rolle_check";--> statement-breakpoint
ALTER TABLE "sitzung" DROP CONSTRAINT "sitzung_ansicht_rolle_check";--> statement-breakpoint
UPDATE "konto_rolle" SET "rolle" = CASE "rolle" WHEN 'mytco' THEN 'admin' WHEN 'mitglieder' THEN 'vorstand' ELSE "rolle" END;--> statement-breakpoint
UPDATE "aenderung" SET "detail" = CASE "detail" WHEN 'mytco' THEN 'admin' WHEN 'mitglieder' THEN 'vorstand' ELSE "detail" END WHERE "aktion" IN ('rolle-vergeben', 'rolle-entzogen');--> statement-breakpoint
UPDATE "mitteilung" SET "auswahl" = CASE "auswahl" WHEN 'rolle-mytco' THEN 'rolle-admin' WHEN 'rolle-mitglieder' THEN 'rolle-vorstand' ELSE "auswahl" END;--> statement-breakpoint
UPDATE "sitzung" SET "ansicht_rolle" = 'vorstand' WHERE "ansicht_rolle" = 'mitglieder';--> statement-breakpoint
ALTER TABLE "konto_rolle" ADD CONSTRAINT "konto_rolle_rolle_check" CHECK ("konto_rolle"."rolle" in ('admin', 'vorstand'));--> statement-breakpoint
ALTER TABLE "sitzung" ADD CONSTRAINT "sitzung_ansicht_rolle_check" CHECK ("sitzung"."ansicht_rolle" is null or "sitzung"."ansicht_rolle" in ('mitglied', 'vorstand'));
