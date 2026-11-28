import type { NextApiRequest, NextApiResponse } from 'next';
import { callBot } from '@/server/botApi';
import { requireUser } from '@/server/requireUser';

/** GET /api/bot/audios: file names of the sounds the bot can play. */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!(await requireUser(req, res))) return;

  const { status, body } = await callBot('/audios');
  res.status(status).json(body);
}
