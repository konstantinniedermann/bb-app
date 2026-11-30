export type Einstellungen = {
	/** Geheimer Schlüssel für die Code-Verarbeitung, mindestens 32 Zeichen. */
	codeSchluessel: string;
	/** Versand über einen austauschbaren SMTP-Zugang (URL); Anbieter hängt an K-11.2 */
	smtpUrl: string;
	mailAbsender: string;
	/** Annahme K-21: Ansprechperson bei Login-Problemen ist eine Einstellung */
	kontakt: string;
	/** App-Adresse badibeach.example.org (K-10) */
	adresse: string;
	/** Nur Test: alle Mails gehen an diese eine Adresse. Auf Live leer (undefined). */
	mailNurAn: string | undefined;
	/**
	 * Nur Test, nur zusammen mit `mailNurAn`: Mails an diese Domain gehen über den zweiten Zugang
	 * echt hinaus, alle anderen weiter an `mailNurAn`. Domain kleingeschrieben, ohne `@`.
	 */
	mailEcht: { domain: string; smtpUrl: string } | undefined;
	/** SI-22: VAPID-Schlüsselpaar für Push. Ohne Paar ist Push aus, Mitteilungen gehen per E-Mail. */
	vapid: { oeffentlich: string; privat: string } | undefined;
};

/** App-Adresse badibeach.example.org (K-10), wenn BB_ADRESSE fehlt */
export const STANDARD_ADRESSE = 'https://badibeach.example.org';

/** Schlüssel aus `.env.example`; öffentlich im Repo, darum in Produktion verboten. */
export const BEISPIEL_SCHLUESSEL = 'nur-lokal-nicht-fuer-produktion-0123456789abcdef';

/** Öffentlicher VAPID-Schlüssel aus `.env.example`; im Repo bekannt, darum in Produktion verboten. */
export const BEISPIEL_VAPID_OEFFENTLICH =
	'BCUfPbrWschrERMITs9b_aJhHWZSvc7oWyUHpVd_omS5ejcBc5z7q2beiy7XknqCc5dnOM7olJiRPqYTc66ltm4'; // gitleaks:allow

/**
 * process.env statt `$app/env/private`, Begründung wie bei `holeDb` in `db/index.ts`.
 * Fehlertexte nennen nur den Namen der Variablen, nie ihren Wert (SI-05).
 */
export function leseEinstellungen(
	env: Record<string, string | undefined> = process.env
): Einstellungen {
	const codeSchluessel = env.BB_CODE_SCHLUESSEL;
	if (!codeSchluessel || codeSchluessel.length < 32) {
		throw new Error('BB_CODE_SCHLUESSEL fehlt oder ist kürzer als 32 Zeichen');
	}
	if (env.NODE_ENV === 'production' && codeSchluessel === BEISPIEL_SCHLUESSEL) {
		throw new Error('BB_CODE_SCHLUESSEL ist der Beispielwert aus .env.example');
	}
	const smtpUrl = pflicht(env, 'BB_SMTP_URL');
	if (env.NODE_ENV === 'production' && !tlsErzwungen(smtpUrl)) {
		throw new Error(
			'BB_SMTP_URL ohne TLS (smtps:// oder requireTLS=true, ohne die Zertifikatsprüfung abzuschalten)'
		);
	}
	const mailNurAn = env.MAIL_NUR_AN?.trim() || undefined;
	// Genau eine nackte Adresse: keine Listentrenner (, ;) und keine Form «Name <a@b>».
	if (mailNurAn !== undefined && !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(mailNurAn)) {
		throw new Error('MAIL_NUR_AN ist keine Mail-Adresse');
	}
	const mailEcht = leseMailEcht(env, mailNurAn, env.NODE_ENV === 'production');
	const vapid = leseVapid(env, env.NODE_ENV === 'production');
	return {
		codeSchluessel,
		smtpUrl,
		mailAbsender: pflicht(env, 'BB_MAIL_ABSENDER'),
		kontakt: pflicht(env, 'BB_KONTAKT'),
		adresse: env.BB_ADRESSE || STANDARD_ADRESSE,
		mailNurAn,
		mailEcht,
		vapid
	};
}

/** Beide leer: keine Weiche. Fehlertexte nennen nie den Wert (SI-05). */
function leseMailEcht(
	env: Record<string, string | undefined>,
	mailNurAn: string | undefined,
	produktion: boolean
): Einstellungen['mailEcht'] {
	const roh = env.MAIL_ECHT_DOMAIN?.trim() || undefined;
	const smtpUrl = env.BB_SMTP_ECHT_URL?.trim() || undefined;
	if (roh === undefined && smtpUrl === undefined) return undefined;
	if (roh === undefined || smtpUrl === undefined) {
		throw new Error('MAIL_ECHT_DOMAIN und BB_SMTP_ECHT_URL nur zusammen');
	}
	// Die Weiche gibt es nur, wo umgeleitet wird; Live hat kein MAIL_NUR_AN.
	if (mailNurAn === undefined) throw new Error('MAIL_ECHT_DOMAIN nur zusammen mit MAIL_NUR_AN');
	const domain = roh.toLowerCase().replace(/^@/, '');
	if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(domain)) {
		throw new Error('MAIL_ECHT_DOMAIN ist keine Domain');
	}
	if (produktion && !tlsErzwungen(smtpUrl)) {
		throw new Error(
			'BB_SMTP_ECHT_URL ohne TLS (smtps:// oder requireTLS=true, ohne die Zertifikatsprüfung abzuschalten)'
		);
	}
	return { domain, smtpUrl };
}

/** Beide leer: Push aus. Beide gesetzt: je base64url. Fehlertexte nennen nie den Wert (SI-05). */
function leseVapid(
	env: Record<string, string | undefined>,
	produktion: boolean
): Einstellungen['vapid'] {
	const oeffentlich = env.BB_VAPID_OEFFENTLICH?.trim() || undefined;
	const privat = env.BB_VAPID_PRIVAT?.trim() || undefined;
	if (oeffentlich === undefined && privat === undefined) return undefined;
	if (oeffentlich === undefined || privat === undefined) {
		throw new Error('BB_VAPID_OEFFENTLICH und BB_VAPID_PRIVAT nur zusammen');
	}
	// P-256: öffentlicher Schlüssel 65 Byte (87 Zeichen), privater 32 Byte (43 Zeichen).
	for (const [name, wert, laenge] of [
		['BB_VAPID_OEFFENTLICH', oeffentlich, 87],
		['BB_VAPID_PRIVAT', privat, 43]
	] as const) {
		if (!/^[A-Za-z0-9_-]+$/.test(wert)) throw new Error(`${name} ist nicht base64url`);
		if (wert.length !== laenge) throw new Error(`${name} hat nicht ${laenge} Zeichen`);
	}
	if (produktion && oeffentlich === BEISPIEL_VAPID_OEFFENTLICH) {
		throw new Error('BB_VAPID_OEFFENTLICH ist der Beispielwert aus .env.example');
	}
	return { oeffentlich, privat };
}

function pflicht(env: Record<string, string | undefined>, name: string): string {
	const wert = env[name];
	if (!wert) throw new Error(`${name} fehlt`);
	return wert;
}

/**
 * TLS ist erzwungen bei `smtps:` oder bei `smtp:` mit `requireTLS=true` (nodemailer wandelt
 * Query-Werte `true`/`false` in Booleans, `parseConnectionUrl`). Ausnahme ohne TLS nur für
 * Hosts, die nie zu einem echten Empfänger führen: Loopback und `.invalid` (RFC 2606, löst im
 * Internet nie auf; auf Test heisst nur der Mail-Fänger im internen Docker-Netz so). So kann auf
 * Live keine echte Mail unverschlüsselt rausgehen, während Test an den Mail-Fänger schickt.
 */
function tlsErzwungen(smtpUrl: string): boolean {
	let url: URL;
	try {
		url = new URL(smtpUrl);
	} catch {
		return false;
	}
	// nodemailer übernimmt Optionen aus der Query; diese zwei schalten Prüfung oder TLS ab.
	const pruefung = url.searchParams.get('tls.rejectUnauthorized');
	if (pruefung !== null && pruefung !== 'true') return false;
	if (url.searchParams.get('ignoreTLS') === 'true') return false;
	if (url.protocol === 'smtps:') return true;
	if (url.protocol !== 'smtp:') return false;
	if (url.searchParams.get('requireTLS') === 'true') return true;
	const host = url.hostname;
	return (
		host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || host.endsWith('.invalid')
	);
}
