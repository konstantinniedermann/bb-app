import { holeMitteilungAdminDienste } from '../../../../../lib/server/dienste.ts';
import { postVereinAendern } from '../../../../../lib/server/mitteilung/verwaltung-schnittstellen.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = (e) => postVereinAendern(holeMitteilungAdminDienste(), e);
