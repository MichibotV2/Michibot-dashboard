import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/server/auth';

/**
 * Returns the signed-in user's Discord ID, or answers 401 and returns null.
 * Usage in an API route:
 *   const userId = await requireUser(req, res);
 *   if (!userId) return;
 */
export const requireUser = async (
  req: NextApiRequest,
  res: NextApiResponse,
): Promise<string | null> => {
  const session = await getServerSession(req, res, authOptions);
  const userId = session?.user?.id;
  if (!userId) {
    res.status(401).json({ error: 'Not signed in' });
    return null;
  }
  return userId;
};
