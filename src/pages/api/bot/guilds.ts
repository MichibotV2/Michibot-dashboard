import type { NextApiRequest, NextApiResponse } from 'next';
import { callBot } from '@/server/botApi';
import { requireUser } from '@/server/requireUser';

/** GET /api/bot/guilds: servers (and voice channels) the signed-in user shares with the bot. */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const userId = await requireUser(req, res);
  if (!userId) return;

  // The user ID comes from the session, never from the browser
  const { status, body } = await callBot(
    `/guilds/${encodeURIComponent(userId)}`,
  );
  res.status(status).json(body);
}
