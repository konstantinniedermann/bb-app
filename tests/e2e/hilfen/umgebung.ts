// Umgebung der E2E-Tests: playwright.config.ts gibt sie dem Server, die Hilfen im Testprozess
// lesen dieselben Werte (gleicher Code-Schlüssel, gleiche Datenbank). Standardwerte wie in
// .env.example; jede Variable lässt sich aus der Umgebung überschreiben (CI).

export const DATENBANK_URL =
	process.env.DATABASE_URL ?? 'postgres://badibeach:badibeach_lokal@localhost:56432/badibeach';

/** HTTP-API von Mailpit (docker-compose.yml, Service `mail`); in der CI über den Service-Namen. */
export const MAILPIT_URL = process.env.MAILPIT_URL || 'http://localhost:59025';

const STANDARD = {
	BB_CODE_SCHLUESSEL: 'nur-lokal-nicht-fuer-produktion-0123456789abcdef',
	// IP statt «localhost»: Mailpit lauscht nur auf 127.0.0.1, und wie nodemailer «localhost»
	// auflöst, hängt vom DNS des Netzes ab (in manchen Netzen landet es auf ::1).
	BB_SMTP_URL: 'smtp://127.0.0.1:52025',
	BB_MAIL_ABSENDER: 'Badibeach <app@example.org>',
	BB_KONTAKT: 'das Sekretariat (erfunden), sekretariat@example.org',
	// Das Beispiel-Paar aus .env.example (SI-22): Mit Schlüssel zeigt die App Push an. Echt
	// abonniert wird im E2E nicht, der Push-Dienst ist in der CI nicht erreichbar.
	BB_VAPID_OEFFENTLICH:
		'BCUfPbrWschrERMITs9b_aJhHWZSvc7oWyUHpVd_omS5ejcBc5z7q2beiy7XknqCc5dnOM7olJiRPqYTc66ltm4', // gitleaks:allow
	BB_VAPID_PRIVAT: 'AlluMnyXOTzUIJlj8DqJ8fyieKtuVOMsa0u-fKAuKxI' // gitleaks:allow
};

export type E2eEinstellungen = typeof STANDARD & { BB_ADRESSE: string };

/** `adresse` ist die baseURL der Tests; dorthin zeigen Links in Mails. */
export function e2eEinstellungen(adresse: string): E2eEinstellungen {
	const env = process.env;
	return {
		BB_CODE_SCHLUESSEL: env.BB_CODE_SCHLUESSEL || STANDARD.BB_CODE_SCHLUESSEL,
		BB_SMTP_URL: env.BB_SMTP_URL || STANDARD.BB_SMTP_URL,
		BB_MAIL_ABSENDER: env.BB_MAIL_ABSENDER || STANDARD.BB_MAIL_ABSENDER,
		BB_KONTAKT: env.BB_KONTAKT || STANDARD.BB_KONTAKT,
		BB_VAPID_OEFFENTLICH: env.BB_VAPID_OEFFENTLICH || STANDARD.BB_VAPID_OEFFENTLICH,
		BB_VAPID_PRIVAT: env.BB_VAPID_PRIVAT || STANDARD.BB_VAPID_PRIVAT,
		BB_ADRESSE: env.BB_ADRESSE || adresse
	};
}
