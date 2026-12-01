import { holeMitteilungDienste } from '../../../../lib/server/dienste.ts';
import { getMitteilung } from '../../../../lib/server/mitteilung/schnittstellen.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = (e) => getMitteilung(holeMitteilungDienste(), e);
