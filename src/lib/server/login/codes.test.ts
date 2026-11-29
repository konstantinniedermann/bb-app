import { describe, expect, it } from 'vitest';
import { erzeugeMailCode, gleich, hashMailCode, normalisiereMailCode } from './codes.ts';

const SCHLUESSEL = 'a'.repeat(32);

describe('Mail-Code erzeugen', () => {
	it('SI-01: Mail-Code hat 6 Ziffern, auch mit führender Null', () => {
		expect(erzeugeMailCode((n) => new Uint8Array(n))).toBe('000000');
		expect(erzeugeMailCode()).toMatch(/^\d{6}$/);
	});

	it('SI-01: Mail-Code verwirft Bytes ab 250 statt Modulo', () => {
		const folge = [255, 250, ...new Array(20).fill(3)];
		let pos = 0;
		const zufall = (n: number) => {
			const teil = folge.slice(pos, pos + n);
			pos += n;
			while (teil.length < n) teil.push(3);
			return Uint8Array.from(teil);
		};
		expect(erzeugeMailCode(zufall)).toBe('333333');
	});

	it('SI-01: grobe Gleichverteilung', () => {
		const zaehler = new Map<string, number>();
		for (let i = 0; i < 3000; i++) {
			for (const z of erzeugeMailCode()) zaehler.set(z, (zaehler.get(z) ?? 0) + 1);
		}
		expect(zaehler.size).toBe(10);
		for (const anzahl of zaehler.values()) {
			expect(anzahl).toBeGreaterThanOrEqual(1500);
			expect(anzahl).toBeLessThanOrEqual(2100);
		}
	});
});

describe('normalisieren', () => {
	it('normalisiereMailCode', () => {
		expect(normalisiereMailCode(' 012 345 ')).toBe('012345');
		expect(normalisiereMailCode('12345a')).toBeNull();
		expect(normalisiereMailCode('12345')).toBeNull();
	});
});

describe('Hashes', () => {
	it('DS-10: Hash hängt vom Schlüssel ab und ist deterministisch', () => {
		const code = erzeugeMailCode();
		const h = hashMailCode(SCHLUESSEL, 1, code);
		expect(h).toMatch(/^[0-9a-f]{64}$/);
		expect(hashMailCode(SCHLUESSEL, 1, code)).toBe(h);
		expect(hashMailCode('b'.repeat(32), 1, code)).not.toBe(h);
	});

	it('DS-10: hashMailCode unterscheidet Konten', () => {
		const code = erzeugeMailCode();
		expect(hashMailCode(SCHLUESSEL, 1, code)).not.toBe(hashMailCode(SCHLUESSEL, 2, code));
		expect(hashMailCode(SCHLUESSEL, 1, code)).toBe(hashMailCode(SCHLUESSEL, 1, code));
	});

	it('gleich vergleicht, auch bei verschiedener Länge', () => {
		expect(gleich('abc', 'abc')).toBe(true);
		expect(gleich('abc', 'abd')).toBe(false);
		expect(gleich('abc', 'abcd')).toBe(false);
	});
});
