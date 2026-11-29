import { beforeEach, describe, expect, test, vi } from 'vitest';

const { sendNotification } = vi.hoisted(() => ({ sendNotification: vi.fn() }));
vi.mock('web-push', () => ({ sendNotification }));

import { erstelleWebPush, kontaktFuerPush } from './web-push.ts';

const VAPID = { oeffentlich: 'oeffentlicher-schluessel', privat: 'privater-schluessel' };
const ABO = { endpunkt: 'https://fcm.googleapis.com/fcm/send/erfunden', p256dh: 'p', auth: 'a' };
const fehlerMitStatus = (statusCode: number) =>
	Object.assign(new Error('Push-Dienst'), { statusCode });

beforeEach(() => {
	sendNotification.mockReset();
});

describe('Web-Push-Adapter', () => {
	test('FR-44: Erfolg gibt ok, mit TTL 86400, Timeout 10 s und den VAPID-Angaben', async () => {
		sendNotification.mockResolvedValue({ statusCode: 201 });
		const sende = erstelleWebPush(VAPID, 'https://badibeach.example.org');
		expect(await sende(ABO, '{"titel":"T"}')).toBe('ok');
		expect(sendNotification).toHaveBeenCalledExactlyOnceWith(
			{ endpoint: ABO.endpunkt, keys: { p256dh: 'p', auth: 'a' } },
			'{"titel":"T"}',
			{
				TTL: 86400,
				timeout: 10000,
				vapidDetails: {
					subject: 'https://badibeach.example.org',
					publicKey: VAPID.oeffentlich,
					privateKey: VAPID.privat
				}
			}
		);
	});

	test('FR-44: Status 404 und 410 heissen ungültig', async () => {
		const sende = erstelleWebPush(VAPID, 'https://badibeach.example.org');
		for (const status of [404, 410]) {
			sendNotification.mockRejectedValueOnce(fehlerMitStatus(status));
			expect(await sende(ABO, 'x'), String(status)).toBe('ungueltig');
		}
	});

	test('FR-44: andere Fehler heissen fehler', async () => {
		const sende = erstelleWebPush(VAPID, 'https://badibeach.example.org');
		sendNotification.mockRejectedValueOnce(fehlerMitStatus(429));
		expect(await sende(ABO, 'x')).toBe('fehler');
		sendNotification.mockRejectedValueOnce(new Error('Netz weg'));
		expect(await sende(ABO, 'x')).toBe('fehler');
		// So bricht web-push nach dem Timeout ab.
		sendNotification.mockRejectedValueOnce(new Error('Socket timeout'));
		expect(await sende(ABO, 'x')).toBe('fehler');
		sendNotification.mockRejectedValueOnce(null);
		expect(await sende(ABO, 'x')).toBe('fehler');
		sendNotification.mockImplementationOnce(() => {
			throw new Error('sofort');
		});
		expect(await sende(ABO, 'x')).toBe('fehler');
	});

	test('FR-44: Kontakt für den Push-Dienst: https-Adresse, sonst mailto mit der Absender-Adresse', () => {
		const absender = 'Badibeach <app@example.org>';
		expect(kontaktFuerPush('https://badibeach.example.org', absender)).toBe(
			'https://badibeach.example.org'
		);
		// Lokal ist die Adresse http:, das lehnt web-push ab.
		expect(kontaktFuerPush('http://localhost:5173', absender)).toBe('mailto:app@example.org');
		expect(kontaktFuerPush('http://localhost:5173', ' app@example.org ')).toBe(
			'mailto:app@example.org'
		);
		expect(kontaktFuerPush('', '"Badibeach, Verein" <verein@example.org>')).toBe(
			'mailto:verein@example.org'
		);
	});
});
