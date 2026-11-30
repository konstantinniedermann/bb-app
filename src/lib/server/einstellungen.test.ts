import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import {
	BEISPIEL_SCHLUESSEL,
	BEISPIEL_VAPID_OEFFENTLICH,
	leseEinstellungen
} from './einstellungen.ts';

const schluessel = 'k'.repeat(32);
const vollstaendig = {
	BB_CODE_SCHLUESSEL: schluessel,
	BB_SMTP_URL: 'smtp://mail.example.org:25',
	BB_MAIL_ABSENDER: 'Badibeach <app@example.org>',
	BB_KONTAKT: 'das Sekretariat (erfunden), sekretariat@example.org',
	BB_ADRESSE: 'http://localhost:5173'
};

describe('leseEinstellungen', () => {
	test('wirft ohne BB_CODE_SCHLUESSEL', () => {
		const ohne = { ...vollstaendig, BB_CODE_SCHLUESSEL: undefined };
		expect(() => leseEinstellungen(ohne)).toThrow(
			'BB_CODE_SCHLUESSEL fehlt oder ist kürzer als 32 Zeichen'
		);
	});

	test('wirft bei einem Schlüssel mit 31 Zeichen', () => {
		const env = { ...vollstaendig, BB_CODE_SCHLUESSEL: 'k'.repeat(31) };
		expect(() => leseEinstellungen(env)).toThrow(
			'BB_CODE_SCHLUESSEL fehlt oder ist kürzer als 32 Zeichen'
		);
	});

	test('Beispielschlüssel steht so in .env.example', () => {
		expect(readFileSync('.env.example', 'utf-8')).toContain(
			`BB_CODE_SCHLUESSEL=${BEISPIEL_SCHLUESSEL}\n`
		);
	});

	test('wirft in Produktion beim Beispielschlüssel; der Fehlertext nennt keinen Wert', () => {
		const env = {
			...vollstaendig,
			BB_CODE_SCHLUESSEL: BEISPIEL_SCHLUESSEL,
			NODE_ENV: 'production'
		};
		expect(() => leseEinstellungen(env)).toThrow(
			new Error('BB_CODE_SCHLUESSEL ist der Beispielwert aus .env.example')
		);
	});

	test('nimmt den Beispielschlüssel ausserhalb von Produktion an', () => {
		for (const NODE_ENV of [undefined, 'development', 'test']) {
			const env = { ...vollstaendig, BB_CODE_SCHLUESSEL: BEISPIEL_SCHLUESSEL, NODE_ENV };
			expect(leseEinstellungen(env).codeSchluessel).toBe(BEISPIEL_SCHLUESSEL);
		}
	});

	test('nimmt in Produktion einen eigenen Schlüssel an', () => {
		const env = {
			...vollstaendig,
			BB_SMTP_URL: 'smtps://mail.example.org:465',
			NODE_ENV: 'production'
		};
		expect(leseEinstellungen(env).codeSchluessel).toBe(schluessel);
	});

	test('Standardadresse ist https://badibeach.example.org', () => {
		const ohne = { ...vollstaendig, BB_ADRESSE: undefined };
		expect(leseEinstellungen(ohne).adresse).toBe('https://badibeach.example.org');
	});

	test('liest alle Werte', () => {
		expect(leseEinstellungen(vollstaendig)).toEqual({
			codeSchluessel: schluessel,
			smtpUrl: 'smtp://mail.example.org:25',
			mailAbsender: 'Badibeach <app@example.org>',
			kontakt: 'das Sekretariat (erfunden), sekretariat@example.org',
			adresse: 'http://localhost:5173'
		});
	});

	test.each(['BB_SMTP_URL', 'BB_MAIL_ABSENDER', 'BB_KONTAKT'])(
		'%s ist Pflicht; der Fehlertext nennt nur den Namen, nie einen Wert',
		(name) => {
			for (const wert of [undefined, '']) {
				const env = { ...vollstaendig, [name]: wert };
				expect(() => leseEinstellungen(env)).toThrow(new Error(`${name} fehlt`));
			}
		}
	);

	describe('MAIL_NUR_AN', () => {
		test('ohne Angabe oder leer ist mailNurAn undefined', () => {
			expect(leseEinstellungen(vollstaendig).mailNurAn).toBeUndefined();
			expect(leseEinstellungen({ ...vollstaendig, MAIL_NUR_AN: '' }).mailNurAn).toBeUndefined();
		});

		test('nimmt eine Adresse an', () => {
			const env = { ...vollstaendig, MAIL_NUR_AN: 'pl@example.org' };
			expect(leseEinstellungen(env).mailNurAn).toBe('pl@example.org');
		});

		test('wirft bei einem Wert ohne Adresse; der Fehlertext nennt keinen Wert', () => {
			const env = { ...vollstaendig, MAIL_NUR_AN: 'keine adresse' };
			expect(() => leseEinstellungen(env)).toThrow(new Error('MAIL_NUR_AN ist keine Mail-Adresse'));
		});

		// Genau eine Adresse: Trennzeichen einer Liste und Teile der Form «Name <a@b>» sind
		// nicht erlaubt, sonst ginge die Umleitung an mehrere oder unerwartete Empfänger.
		test.each([
			'b,a@example.org',
			'a;b@example.org',
			'<pl@example.org>',
			'"pl"@example.org',
			'pl@example.org,x@example.org'
		])('wirft bei %j', (wert) => {
			const env = { ...vollstaendig, MAIL_NUR_AN: wert };
			expect(() => leseEinstellungen(env)).toThrow(new Error('MAIL_NUR_AN ist keine Mail-Adresse'));
		});
	});

	// Nur Test: Mails an eine Domain gehen über einen zweiten Zugang echt hinaus.
	describe('MAIL_ECHT_DOMAIN und BB_SMTP_ECHT_URL', () => {
		const test_ = { ...vollstaendig, MAIL_NUR_AN: 'pl@example.org' };
		const relay = 'smtp://relay.example.org:587?requireTLS=true&name=app.example.org';

		test('zusammen ergeben sie mailEcht; die Domain klein und ohne führendes @', () => {
			const env = { ...test_, MAIL_ECHT_DOMAIN: ' @Example.ORG ', BB_SMTP_ECHT_URL: relay };
			expect(leseEinstellungen(env).mailEcht).toEqual({ domain: 'example.org', smtpUrl: relay });
		});

		test('ohne beide oder leer ist mailEcht undefined', () => {
			expect(leseEinstellungen(test_).mailEcht).toBeUndefined();
			const leer = { ...test_, MAIL_ECHT_DOMAIN: ' ', BB_SMTP_ECHT_URL: '' };
			expect(leseEinstellungen(leer).mailEcht).toBeUndefined();
		});

		test.each([{ MAIL_ECHT_DOMAIN: 'example.org' }, { BB_SMTP_ECHT_URL: relay }])(
			'wirft, wenn nur eine gesetzt ist: %j',
			(eine) => {
				expect(() => leseEinstellungen({ ...test_, ...eine })).toThrow(
					new Error('MAIL_ECHT_DOMAIN und BB_SMTP_ECHT_URL nur zusammen')
				);
			}
		);

		test('wirft ohne MAIL_NUR_AN, so wirkt die Weiche nie auf Live', () => {
			const env = { ...vollstaendig, MAIL_ECHT_DOMAIN: 'example.org', BB_SMTP_ECHT_URL: relay };
			expect(() => leseEinstellungen(env)).toThrow(
				new Error('MAIL_ECHT_DOMAIN nur zusammen mit MAIL_NUR_AN')
			);
		});

		test.each(['example', 'a@example.org', 'example.org,example.com', 'exa mple.org', '@'])(
			'wirft bei %j; der Fehlertext nennt keinen Wert',
			(MAIL_ECHT_DOMAIN) => {
				const env = { ...test_, MAIL_ECHT_DOMAIN, BB_SMTP_ECHT_URL: relay };
				expect(() => leseEinstellungen(env)).toThrow(
					new Error('MAIL_ECHT_DOMAIN ist keine Domain')
				);
			}
		);

		test('wirft in Produktion bei BB_SMTP_ECHT_URL ohne TLS', () => {
			const env = {
				...test_,
				NODE_ENV: 'production',
				BB_SMTP_URL: 'smtp://mail.invalid:1025',
				MAIL_ECHT_DOMAIN: 'example.org',
				BB_SMTP_ECHT_URL: 'smtp://relay.example.org:587'
			};
			expect(() => leseEinstellungen(env)).toThrow(
				new Error(
					'BB_SMTP_ECHT_URL ohne TLS (smtps:// oder requireTLS=true, ohne die Zertifikatsprüfung abzuschalten)'
				)
			);
		});

		test('nimmt in Produktion den Relay mit TLS an', () => {
			const env = {
				...test_,
				NODE_ENV: 'production',
				BB_SMTP_URL: 'smtp://mail.invalid:1025',
				MAIL_ECHT_DOMAIN: 'example.org',
				BB_SMTP_ECHT_URL: relay
			};
			expect(leseEinstellungen(env).mailEcht?.smtpUrl).toBe(relay);
		});
	});

	describe('TLS-Pflicht in Produktion', () => {
		const prod = (BB_SMTP_URL: string) => ({
			...vollstaendig,
			BB_SMTP_URL,
			NODE_ENV: 'production'
		});
		const fehler = new Error(
			'BB_SMTP_URL ohne TLS (smtps:// oder requireTLS=true, ohne die Zertifikatsprüfung abzuschalten)'
		);

		test.each([
			'smtp://mail.example.org:587',
			'smtp://mail.example.org:587?requireTLS=false',
			// Zertifikatsprüfung oder TLS über die Query abgeschaltet (nodemailer übernimmt sie)
			'smtp://mail.example.org:587?requireTLS=true&tls.rejectUnauthorized=false',
			'smtps://mail.example.org:465?tls.rejectUnauthorized=false',
			'smtps://mail.example.org:465?tls.rejectUnauthorized=0',
			'smtp://mail.example.org:587?requireTLS=true&ignoreTLS=true'
		])('weist %s ab', (url) => {
			expect(() => leseEinstellungen(prod(url))).toThrow(fehler);
		});

		test.each([
			'smtps://mail.example.org:465',
			'smtp://mail.example.org:587?requireTLS=true',
			'SMTPS://MAIL.EXAMPLE.ORG'
		])('nimmt %s an', (url) => {
			expect(leseEinstellungen(prod(url)).smtpUrl).toBe(url);
		});

		test.each([
			'smtp://localhost:52025',
			'smtp://127.0.0.1:25',
			'smtp://[::1]:25',
			'smtp://mail.invalid:25'
		])('nimmt %s ohne TLS an (Ausnahme: nie ein echter Empfänger)', (url) => {
			expect(leseEinstellungen(prod(url)).smtpUrl).toBe(url);
		});

		test('ausserhalb von Produktion ist smtp:// ohne TLS erlaubt', () => {
			const env = { ...vollstaendig, BB_SMTP_URL: 'smtp://mail.example.org:25' };
			expect(leseEinstellungen(env).smtpUrl).toBe('smtp://mail.example.org:25');
		});
	});

	describe('VAPID-Schlüssel', () => {
		const oeffentlich = 'B' + 'a1_-'.repeat(21) + 'a1';
		const privat = 'A' + 'z9_-'.repeat(10) + 'z9';

		test('SI-22: ohne VAPID-Schlüssel ist vapid undefined', () => {
			expect(leseEinstellungen(vollstaendig).vapid).toBeUndefined();
			const leer = { ...vollstaendig, BB_VAPID_OEFFENTLICH: '', BB_VAPID_PRIVAT: ' ' };
			expect(leseEinstellungen(leer).vapid).toBeUndefined();
		});

		test('SI-22: nur ein VAPID-Schlüssel wirft', () => {
			const nurOeffentlich = { ...vollstaendig, BB_VAPID_OEFFENTLICH: oeffentlich };
			const nurPrivat = { ...vollstaendig, BB_VAPID_PRIVAT: privat };
			for (const env of [nurOeffentlich, nurPrivat]) {
				expect(() => leseEinstellungen(env)).toThrow(
					'BB_VAPID_OEFFENTLICH und BB_VAPID_PRIVAT nur zusammen'
				);
			}
		});

		test('SI-22: beide gesetzt ergibt vapid', () => {
			const env = {
				...vollstaendig,
				BB_VAPID_OEFFENTLICH: oeffentlich,
				BB_VAPID_PRIVAT: privat
			};
			expect(leseEinstellungen(env).vapid).toEqual({ oeffentlich, privat });
		});

		test('SI-22: falsche Länge wirft', () => {
			const kurz = {
				...vollstaendig,
				BB_VAPID_OEFFENTLICH: oeffentlich.slice(1),
				BB_VAPID_PRIVAT: privat
			};
			expect(() => leseEinstellungen(kurz)).toThrow(
				new Error('BB_VAPID_OEFFENTLICH hat nicht 87 Zeichen')
			);
			const lang = {
				...vollstaendig,
				BB_VAPID_OEFFENTLICH: oeffentlich,
				BB_VAPID_PRIVAT: privat + 'a'
			};
			expect(() => leseEinstellungen(lang)).toThrow(
				new Error('BB_VAPID_PRIVAT hat nicht 43 Zeichen')
			);
		});

		test('SI-22: Beispiel-Paar in Produktion wirft', () => {
			const env = {
				...vollstaendig,
				BB_SMTP_URL: 'smtps://mail.example.org:465',
				BB_VAPID_OEFFENTLICH: BEISPIEL_VAPID_OEFFENTLICH,
				BB_VAPID_PRIVAT: privat,
				NODE_ENV: 'production'
			};
			expect(() => leseEinstellungen(env)).toThrow(
				new Error('BB_VAPID_OEFFENTLICH ist der Beispielwert aus .env.example')
			);
			expect(leseEinstellungen({ ...env, NODE_ENV: 'development' }).vapid?.oeffentlich).toBe(
				BEISPIEL_VAPID_OEFFENTLICH
			);
		});

		test('SI-22: Beispiel-Schlüssel steht so in .env.example', () => {
			expect(readFileSync('.env.example', 'utf-8')).toContain(
				`BB_VAPID_OEFFENTLICH=${BEISPIEL_VAPID_OEFFENTLICH}`
			);
		});

		test('SI-22: Fehlertext nennt keinen Wert', () => {
			const geheim = 'kein base64url!/geheim';
			const env = {
				...vollstaendig,
				BB_VAPID_OEFFENTLICH: oeffentlich,
				BB_VAPID_PRIVAT: geheim
			};
			expect(() => leseEinstellungen(env)).toThrow(
				new Error('BB_VAPID_PRIVAT ist nicht base64url')
			);
			const andersrum = { ...env, BB_VAPID_OEFFENTLICH: geheim, BB_VAPID_PRIVAT: privat };
			expect(() => leseEinstellungen(andersrum)).toThrow(
				new Error('BB_VAPID_OEFFENTLICH ist nicht base64url')
			);
		});
	});
});
