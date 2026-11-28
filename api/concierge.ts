import { BUILT_IN_SESSIONS } from '../src/shared/conferenceData.ts';
import {
  HttpError,
  runConciergePipeline,
  type ApiRequest,
  type ApiResponse,
} from './_lib/conciergeService.ts';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method Not Allowed. Use POST.' });
    return;
  }

  try {
    const result = await runConciergePipeline(req.body, BUILT_IN_SESSIONS);
    res.status(200).json(result);
  } catch (error) {
    if (error instanceof HttpError) {
      res.status(error.statusCode).json({ error: error.message });
      return;
    }
    const message = error instanceof Error ? error.message : 'Unexpected server error.';
    console.error('[/api/concierge] Error:', message);
    res.status(500).json({ error: message });
  }
}
