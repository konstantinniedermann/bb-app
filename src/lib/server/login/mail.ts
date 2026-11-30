import nodemailer from 'nodemailer';
import type { Mailer } from './dienst.ts';

export function baueCodeMail(code: string): { betreff: string; text: string } {
	return {
		betreff: 'Dein Code für myBadibeach',
		text: [
			`${code} ist dein Code für myBadibeach.`,
			'',
			'Der Code gilt 15 Minuten und nur einmal. Gib ihn auf der Anmeldeseite ein.',
			'',
			'Hast du keinen Code angefordert? Dann kannst du diese Mail ignorieren.'
		].join('\n')
	};
}

// BB-FR-15: Lädt zur App ein; enthält weder Code noch Login-Link, angemeldet wird wie immer per
// Code an die E-Mail. Annahme BB-K-22: Text wie im Entwurf (docs/abklaerungen.md).
export function baueEinladungsMail(a: { gruss: string; adresse: string; kontakt: string }): {
	betreff: string;
	text: string;
} {
	return {
		betreff: 'myBadibeach ist da',
		text: [
			`Hallo ${a.gruss}`,
			'',
			`Ab sofort gibt es myBadibeach, die App von Badibeach: ${a.adresse}`,
			'',
			'So meldest du dich an: Gib diese E-Mail-Adresse ein, du bekommst einen Code per Mail.',
			'',
			'Tipp: Speichere die App auf dem Startbildschirm, dann öffnet sie sich wie eine normale App.',
			'',
			`Fragen? ${a.kontakt}`,
			'',
			'Vorstand Badibeach'
		].join('\n')
	};
}

// SI-09: Je ein Code an die bisherige und an die neue Adresse; erst beide zusammen ändern die Adresse.
export function baueWechselCodeMail(
	code: string,
	art: 'alt' | 'neu',
	kontakt: string
): { betreff: string; text: string } {
	const fuer = art === 'alt' ? 'die bisherige Adresse' : 'die neue Adresse';
	const anderer = art === 'alt' ? 'an deine neue Adresse' : 'an deine bisherige Adresse';
	return {
		betreff: 'Dein Code für die Änderung deiner E-Mail-Adresse bei myBadibeach',
		text: [
			`${code} ist dein Code für ${fuer}.`,
			'',
			`Du willst deine E-Mail-Adresse bei myBadibeach ändern. Gib diesen Code im Feld für ${fuer} ein, zusammen mit dem Code, der ${anderer} ging.`,
			'',
			'Der Code gilt 15 Minuten und nur einmal.',
			'',
			art === 'alt'
				? `Warst du das nicht? Dann melde dich bei ${kontakt}, damit fremde Anmeldungen beendet werden können. Deine Adresse bleibt, wie sie ist, solange kein Code eingegeben wird.`
				: 'Hast du keine Änderung angefordert? Dann kannst du diese Mail ignorieren, deine Adresse bleibt, wie sie ist.'
		].join('\n')
	};
}

// SI-04: Geht statt eines Codes an eine neue Adresse, die schon einem anderen Mitglied gehört.
export function baueAdresseVergebenMail(kontakt: string): { betreff: string; text: string } {
	return {
		betreff: 'Änderung der E-Mail-Adresse bei myBadibeach nicht möglich',
		text: [
			'Jemand wollte diese Adresse bei myBadibeach als neue E-Mail-Adresse eintragen.',
			'',
			'Diese Adresse ist bei myBadibeach schon in Gebrauch, eine Änderung ist nicht möglich.',
			'',
			`Hast du Fragen dazu? Dann melde dich bei ${kontakt}.`
		].join('\n')
	};
}

// Versand über einen austauschbaren SMTP-Zugang (URL); Anbieter hängt an K-11.2
// Feste Zeitlimits in ms, damit ein hängender Mailserver keine Anfrage aufhält. Bei einer URL
// gewinnen gleichnamige Angaben aus ihrer Query (nodemailer, createTransport mit `url`).
const ZEITLIMITS = { connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 20_000 };

export function erstelleSmtpMailer(transport: string | object, absender: string): Mailer {
	const transporter = nodemailer.createTransport(
		typeof transport === 'string' ? { url: transport, ...ZEITLIMITS } : transport
	);
	return async ({ an, betreff, text }) => {
		await transporter.sendMail({ from: absender, to: an, subject: betreff, text });
	};
}

// Test-Umgebung: jede Mail geht an das Ziel, der Betreff nennt den ursprünglichen Empfänger.
export function leiteUm(mailer: Mailer, ziel: string | undefined): Mailer {
	if (!ziel) return mailer;
	return ({ an, betreff, text }) =>
		mailer({ an: ziel, betreff: `[Test für ${an}] ${betreff}`, text });
}

// Nur Test: Adressen der Domain bekommen echte Post, mit «[Test]» im Betreff; der Rest geht an
// `sonst` (die Umleitung in den Mail-Fänger). Echt geht nur genau eine nackte Adresse, nie eine
// Liste oder die Form «Name <a@b>».
const EINE_ADRESSE = /^[^\s@,;<>"]+@[^\s@,;<>"]+$/;

export function weicheNachDomain(echt: Mailer, sonst: Mailer, domain: string): Mailer {
	const ende = `@${domain}`;
	return (n) => {
		const an = n.an.trim().toLowerCase();
		return EINE_ADRESSE.test(an) && an.endsWith(ende)
			? echt({ ...n, betreff: `[Test] ${n.betreff}` })
			: sonst(n);
	};
}
