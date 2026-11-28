import type { NextApiRequest, NextApiResponse } from 'next';
import { callBot } from '@/server/botApi';
import { requireUser } from '@/server/requireUser';

/**
 * POST /api/bot/play  { channelId, sound }
 * Asks the bot to play a sound. The bot checks that the signed-in user
 * can join that channel and that the sound exists.
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const userId = await requireUser(req, res);
  if (!userId) return;

  const { channelId, sound } = req.body ?? {};
  if (typeof channelId !== 'string' || typeof sound !== 'string') {
    return res
      .status(400)
      .json({ error: 'channelId and sound must be strings' });
  }

  const { status, body } = await callBot('/play', {
    method: 'POST',
    body: { userId, channelId, sound },
  });
  res.status(status).json(body);
}
