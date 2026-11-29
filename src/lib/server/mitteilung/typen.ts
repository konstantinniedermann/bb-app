// Dienst-Typen der Mitteilungen. Keine Schnittstellen-Datei: Die Schnittstellen der Mitglieder und
// der Verwaltung (`schnittstellen.ts`, `verwaltung-schnittstellen.ts`) und der Zusammenbau der
// Dienste holen sie von hier.
import type { AdminDienste } from '../admin/rechte.ts';
import type { Db } from '../db/index.ts';
import type { Mailer } from '../login/dienst.ts';
import type { PushSender } from './versand.ts';

/**
 * Die Rechte prüft die Verwaltung (`liest`/`schreibt`): Senden und der Verlauf an den Verein im
 * Bereich `mitteilungen` (Vorstand); den Verlauf eines Anlasses liest auch `mitglieder` (ruhend). `push: null` heisst: kein VAPID, Push ist aus.
 * `adresse`: Adresse von Badibeach für die Links; `kontakt`: wen Mitglieder bei Fragen anschreiben
 * (Einladung, BB-FR-15).
 */
export type MitteilungAdminDienste = AdminDienste & {
	push: PushSender | null;
	mailer: Mailer;
	adresse: string;
	kontakt: string;
};

// Für die Mitglieder: ohne Push-Sender und Mailer.
export type MitteilungDienste = { db: Db; vapidOeffentlich: string | null; jetzt?: () => Date };
