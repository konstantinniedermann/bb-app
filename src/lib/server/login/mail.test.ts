import { describe, expect, test, vi } from 'vitest';
import {
	baueAdresseVergebenMail,
	baueCodeMail,
	baueEinladungsMail,
	baueWechselCodeMail,
	erstelleSmtpMailer,
	leiteUm,
	weicheNachDomain
} from './mail.ts';
import type { Mailer } from './dienst.ts';

// Hält die Nachrichten fest, die nodemailer mit jsonTransport tatsächlich baut.
const gebaut = vi.hoisted(() => [] as { message: string }[]);
// Hält fest, womit nodemailer den Transport erzeugt (erstes Argument von createTransport).
const transporte = vi.hoisted(() => [] as unknown[]);

vi.mock('nodemailer', async (original) => {
	const echt = await original<typeof import('nodemailer')>();
	const createTransport = (...args: Parameters<typeof echt.default.createTransport>) => {
		transporte.push(args[0]);
		const transporter = echt.default.createTransport(...args);
		const sendMail = transporter.sendMail.bind(transporter);
		transporter.sendMail = (async (...a: Parameters<typeof sendMail>) => {
			const info = await sendMail(...a);
			gebaut.push(info as unknown as { message: string });
			return info;
		}) as typeof transporter.sendMail;
		return transporter;
	};
	return { default: { ...echt.default, createTransport } };
});

describe('baueCodeMail', () => {
	test('Betreff, Text beginnt mit dem Code, ohne Link', () => {
		const { betreff, text } = baueCodeMail('123456');
		expect(betreff).toBe('Dein Code für myBadibeach');
		expect(text.startsWith('123456')).toBe(true);
		expect(text).toContain('15 Minuten');
		expect(text).toContain(
			'Hast du keinen Code angefordert? Dann kannst du diese Mail ignorieren.'
		);
		expect(text).not.toContain('http');
	});
});

describe('baueWechselCodeMail', () => {
	test('SI-09: Mail an die bisherige Adresse nennt Code und «bisherige»', () => {
		const { betreff, text } = baueWechselCodeMail('123456', 'alt', 'kontakt@example.org');
		expect(betreff).not.toBe('');
		expect(text.startsWith('123456')).toBe(true);
		expect(text).toContain('bisherige');
		expect(text).toContain('15 Minuten');
		expect(text).toContain('Warst du das nicht? Dann melde dich bei kontakt@example.org');
		expect(text).not.toContain('ignorieren');
		expect(text).not.toContain('http');
		expect(text).not.toContain('ß');
	});

	test('SI-09: Mail an die neue Adresse nennt Code und «neue»', () => {
		const { text } = baueWechselCodeMail('654321', 'neu', 'kontakt@example.org');
		expect(text.startsWith('654321')).toBe(true);
		expect(text).toContain('neue Adresse');
		expect(text).not.toContain('http');
	});
});

describe('baueAdresseVergebenMail', () => {
	test('SI-04: Hinweis ohne Code, mit Kontakt', () => {
		const { betreff, text } = baueAdresseVergebenMail('kontakt@example.org');
		expect(betreff).not.toBe('');
		expect(text).not.toMatch(/\d{6}/);
		expect(text).toContain('schon in Gebrauch');
		expect(text).toContain('kontakt@example.org');
		expect(text).not.toContain('ß');
	});
});

describe('erstelleSmtpMailer', () => {
	test('verschickt from, to, subject und text, ohne html', async () => {
		const mailer = erstelleSmtpMailer({ jsonTransport: true }, 'Badibeach <absender@example.org>');
		await mailer({ an: 'mitglied@example.org', betreff: 'Betreff', text: 'Inhalt 123456' });
		expect(gebaut).toHaveLength(1);
		const nachricht = JSON.parse(gebaut[0].message);
		expect(nachricht.from).toEqual({ name: 'Badibeach', address: 'absender@example.org' });
		expect(nachricht.to).toEqual([{ address: 'mitglied@example.org', name: '' }]);
		expect(nachricht.subject).toBe('Betreff');
		expect(nachricht.text).toBe('Inhalt 123456');
		expect(nachricht.html).toBeUndefined();
	});

	// Ein hängender Mailserver soll eine Anfrage nicht minutenlang aufhalten (Vorgabe von
	// nodemailer: 2 min Verbindungsaufbau, 10 min Leerlauf).
	test('setzt bei einer SMTP-URL feste Zeitlimits', () => {
		transporte.length = 0;
		const url = 'smtp://mail.example.org:587?requireTLS=true';
		erstelleSmtpMailer(url, 'Badibeach <absender@example.org>');
		expect(transporte).toEqual([
			{ url, connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 20_000 }
		]);
	});
});

describe('leiteUm', () => {
	const sammler = () => {
		const aufrufe: Parameters<Mailer>[0][] = [];
		const mailer: Mailer = async (n) => {
			aufrufe.push(n);
		};
		return { aufrufe, mailer };
	};

	test('ohne Ziel bleibt der Mailer unverändert', () => {
		const { mailer } = sammler();
		expect(leiteUm(mailer, undefined)).toBe(mailer);
	});

	test('mit Ziel geht die Mail an das Ziel, der Betreff nennt den ursprünglichen Empfänger', async () => {
		const { aufrufe, mailer } = sammler();
		await leiteUm(
			mailer,
			'pl@example.org'
		)({
			an: 'erika.beispiel@example.org',
			betreff: 'Dein Code für myBadibeach',
			text: 'x'
		});
		expect(aufrufe).toEqual([
			{
				an: 'pl@example.org',
				betreff: '[Test für erika.beispiel@example.org] Dein Code für myBadibeach',
				text: 'x'
			}
		]);
	});
});

describe('weicheNachDomain', () => {
	const sammler = () => {
		const aufrufe: Parameters<Mailer>[0][] = [];
		const mailer: Mailer = async (n) => {
			aufrufe.push(n);
		};
		return { aufrufe, mailer };
	};

	test('Empfänger der Domain geht an echt, unverändert bis auf [Test] im Betreff', async () => {
		const echt = sammler();
		const sonst = sammler();
		await weicheNachDomain(
			echt.mailer,
			sonst.mailer,
			'example.org'
		)({ an: ' Erika.Beispiel@Example.ORG ', betreff: 'Dein Code für Badibeach', text: 'x' });
		expect(echt.aufrufe).toEqual([
			{ an: ' Erika.Beispiel@Example.ORG ', betreff: '[Test] Dein Code für Badibeach', text: 'x' }
		]);
		expect(sonst.aufrufe).toEqual([]);
	});

	// Alle Testadressen enden auf example.org (Prüfskript testdaten); darum wechselt hier die
	// eingestellte Domain: Oberdomain, Domain als blosses Ende des Namens, nur die Endung.
	test.each(['mail.example.org', 'xample.org', 'org'])(
		'bei Domain %s bleibt erika.beispiel@example.org bei sonst',
		async (domain) => {
			const echt = sammler();
			const sonst = sammler();
			const n = { an: 'erika.beispiel@example.org', betreff: 'Dein Code für Badibeach', text: 'x' };
			await weicheNachDomain(echt.mailer, sonst.mailer, domain)(n);
			expect(sonst.aufrufe).toEqual([n]);
			expect(echt.aufrufe).toEqual([]);
		}
	);

	// Echt hinaus geht nur genau eine nackte Adresse: Eine Liste, deren letzte Adresse zur Domain
	// gehört, darf die anderen Empfänger nicht mitnehmen.
	test.each([
		'b@example.org,erika.beispiel@example.org',
		'b@example.org;erika.beispiel@example.org',
		'"b"<erika.beispiel@example.org',
		'b erika.beispiel@example.org'
	])('%j bleibt bei sonst', async (an) => {
		const echt = sammler();
		const sonst = sammler();
		const n = { an, betreff: 'Dein Code für Badibeach', text: 'x' };
		await weicheNachDomain(echt.mailer, sonst.mailer, 'example.org')(n);
		expect(sonst.aufrufe).toEqual([n]);
		expect(echt.aufrufe).toEqual([]);
	});
});

describe('Einladungs-Mail', () => {
	const mail = baueEinladungsMail({
		gruss: 'Anna',
		adresse: 'https://badibeach.example.org',
		kontakt: 'kontakt@example.org'
	});

	test('BB-FR-15: Einladungs-Mail mit Link zur App, ohne Code', () => {
		expect(mail).toEqual({
			betreff: 'myBadibeach ist da',
			text: [
				'Hallo Anna',
				'',
				'Ab sofort gibt es myBadibeach, die App von Badibeach: https://badibeach.example.org',
				'',
				'So meldest du dich an: Gib diese E-Mail-Adresse ein, du bekommst einen Code per Mail.',
				'',
				'Tipp: Speichere die App auf dem Startbildschirm, dann öffnet sie sich wie eine normale App.',
				'',
				'Fragen? kontakt@example.org',
				'',
				'Vorstand Badibeach'
			].join('\n')
		});
	});

	test('BB-FR-15: keine sechsstellige Zahl und kein Login-Link', () => {
		expect(mail.text).not.toMatch(/\b\d{6}\b/);
		expect(mail.text).not.toContain('/login');
	});
});
