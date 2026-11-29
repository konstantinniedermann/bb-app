import { holeAdminDienste, holeMitteilungAdminDienste } from '../../../../lib/server/dienste.ts';
import { getEinladungen, postEinladungen } from '../../../../lib/server/admin/schnittstellen.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = (e) => getEinladungen(holeAdminDienste(), e);
export const POST: RequestHandler = (e) => postEinladungen(holeMitteilungAdminDienste(), e);
