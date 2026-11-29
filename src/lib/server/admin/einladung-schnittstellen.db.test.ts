import { afterAll, describe, expect, test, vi } from 'vitest';
import { ereignis } from '../../../../tests/hilfen/anfrage.ts';
import { legeMitgliedAn } from '../../../../tests/hilfen/mitglieder.ts';
import { erstelleDb } from '../db/index.ts';
import { erstelleBremsen } from '../login/bremse.ts';
import { erstelleSitzung, pruefeSitzung, type AngemeldetesKonto } from '../login/sitzung.ts';
import type { MitteilungAdminDienste } from '../mitteilung/typen.ts';
import type { AdminDienste } from './rechte.ts';
import { getEinladungen, postEinladungen } from './schnittstellen.ts';
import { erstelleZugangDienst } from './zugang.ts';

const db = erstelleDb(process.env.DATABASE_URL!);

afterAll(async () => {
	await db.$client.end();
});

const start = new Date('2026-12-01T10:00:00Z');

function baue() {
	const post: { text: string }[] = [];
	const d: MitteilungAdminDienste = {
		db,
		zugang: erstelleZugangDienst({
			db,
			schluessel: 'x'.repeat(40),
			kontakt: 'kontakt@example.org',
			mailer: async (n) => {
				post.push(n);
			},
			bremsen: erstelleBremsen(),
			jetzt: () => start
		}),
		hinweis: vi.fn<AdminDienste['hinweis']>(async () => {}),
		jetzt: () => start,
		push: null,
		mailer: vi.fn<MitteilungAdminDienste['mailer']>(async () => {}),
		adresse: 'https://badibeach.example.org',
		kontakt: 'kontakt@example.org'
	};
	return { d, post };
}

async function bestaetigt(
	s: ReturnType<typeof baue>,
	rollen: string[]
): Promise<AngemeldetesKonto> {
	const m = await legeMitgliedAn(db, { rollen });
	const kennung = await erstelleSitzung(db, m.kontoId, start);
	const konto = (await pruefeSitzung(db, kennung, start))!.konto;
	await (
		await s.d.zugang.fordereCodeAn(konto)
	).arbeit;
	expect(await s.d.zugang.bestaetige(konto, s.post.at(-1)!.text.slice(0, 6))).toBe('ok');
	return konto;
}

describe('Schnittstellen der Einladung', () => {
	test('BB-FR-15: Administration lädt ein (200, Zahlen)', async () => {
		const s = baue();
		const admin = await bestaetigt(s, ['admin']);
		const a = await legeMitgliedAn(db);
		const b = await legeMitgliedAn(db, { status: 'ausgetreten' });
		const r = await postEinladungen(
			s.d,
			ereignis({ konto: admin, body: { ids: [a.mitgliedId, b.mitgliedId] } })
		);
		expect([r.status, await r.json()]).toEqual([200, { gesendet: 1, nichtGesendet: 1 }]);
		expect(s.d.mailer).toHaveBeenCalledTimes(1);
		expect(vi.mocked(s.d.mailer).mock.calls[0][0]).toMatchObject({
			an: a.email,
			betreff: 'Die Badibeach-App ist da'
		});
	});

	test('BB-FR-15: leere, zu lange oder ungültige ids → eingabe', async () => {
		const s = baue();
		const admin = await bestaetigt(s, ['admin']);
		const zuViele = Array.from({ length: 1001 }, (_, i) => i + 1);
		for (const ids of [[], zuViele, ['1'], [1.5], [0], [-3], null, 'x', [Number.MAX_VALUE]]) {
			const r = await postEinladungen(s.d, ereignis({ konto: admin, body: { ids } }));
			expect([JSON.stringify(ids).slice(0, 20), r.status, await r.json()]).toEqual([
				JSON.stringify(ids).slice(0, 20),
				400,
				{ fehler: 'eingabe' }
			]);
		}
		expect(s.d.mailer).not.toHaveBeenCalled();
	});

	test('BB-FR-15, BB-RR-05: Vorstand → kein-admin, keine Mail', async () => {
		const s = baue();
		const vorstand = await bestaetigt(s, ['vorstand']);
		const a = await legeMitgliedAn(db);
		const r = await postEinladungen(
			s.d,
			ereignis({ konto: vorstand, body: { ids: [a.mitgliedId] } })
		);
		expect([r.status, await r.json()]).toEqual([403, { fehler: 'kein-admin' }]);
		expect(s.d.mailer).not.toHaveBeenCalled();
	});

	test('BB-FR-15: in Ansicht als … → nur-ansehen, keine Mail', async () => {
		const s = baue();
		const admin = await bestaetigt(s, ['admin', 'vorstand']);
		const a = await legeMitgliedAn(db);
		const r = await postEinladungen(
			s.d,
			ereignis({ konto: { ...admin, ansicht: 'mitglied' }, body: { ids: [a.mitgliedId] } })
		);
		expect([r.status, await r.json()]).toEqual([403, { fehler: 'nur-ansehen' }]);
		expect(s.d.mailer).not.toHaveBeenCalled();
	});

	test('BB-FR-15: getEinladungen liefert die Liste', async () => {
		const s = baue();
		const leser = await bestaetigt(s, ['admin']);
		const a = await legeMitgliedAn(db, { vorname: 'Lina', nachname: 'Liste' });
		const r = await getEinladungen(s.d, ereignis({ konto: leser }));
		expect(r.status).toBe(200);
		const zeilen = (await r.json()) as { id: number; name: string; stand: string }[];
		expect(zeilen.find((z) => z.id === a.mitgliedId)).toMatchObject({
			name: 'Liste, Lina',
			stand: 'offen'
		});
	});
});
