import { describe, expect, it } from 'vitest';
import { istLokaleDatenbank } from './seed-lokal.ts';

describe('Seed nur für die lokale Datenbank', () => {
	it.each([
		'postgres://badibeach:badibeach_lokal@localhost:56432/badibeach',
		'postgres://badibeach:badibeach_lokal@127.0.0.1:56432/badibeach'
	])('erlaubt %s', (url) => {
		expect(istLokaleDatenbank(url)).toBe(true);
	});

	it.each([
		'postgres://db.example.org:5432/badibeach',
		'postgres://localhost.example.org/badibeach',
		'kein url',
		undefined
	])('verweigert %s', (url) => {
		expect(istLokaleDatenbank(url)).toBe(false);
	});
});
