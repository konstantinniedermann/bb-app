import { postAustritt } from '../../../../../../lib/server/admin/schnittstellen.ts';
import { holeAdminDienste } from '../../../../../../lib/server/dienste.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = (e) => postAustritt(holeAdminDienste(), e);
