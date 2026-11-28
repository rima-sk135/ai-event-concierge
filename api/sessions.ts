import {
  BUILT_IN_SESSIONS,
  DEFAULT_CONFERENCE_META,
} from '../src/shared/conferenceData.ts';
import type { ApiRequest, ApiResponse } from './_lib/conciergeService.ts';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({ error: 'Method Not Allowed. Use GET.' });
    return;
  }

  res.status(200).json({
    meta: DEFAULT_CONFERENCE_META,
    sessions: BUILT_IN_SESSIONS,
  });
}
