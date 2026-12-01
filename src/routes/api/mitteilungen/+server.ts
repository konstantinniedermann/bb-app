import { holeMitteilungDienste } from '../../../lib/server/dienste.ts';
import { getMitteilungen } from '../../../lib/server/mitteilung/schnittstellen.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = (e) => getMitteilungen(holeMitteilungDienste(), e);
