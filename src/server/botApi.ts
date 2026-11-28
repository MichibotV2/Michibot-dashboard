/**
 * Server-only client for the bot's HTTP API.
 * Never import this from components or hooks: it uses the shared secret,
 * which must not reach the browser. The browser calls /api/bot/* instead.
 */

const REQUEST_TIMEOUT_MS = 10_000;

export interface BotResponse {
  status: number;
  body: unknown;
}

const botApiUrl = () =>
  (process.env.BOT_API_URL || 'http://localhost:8081').replace(/\/+$/, '');

/**
 * Calls the bot API with the shared secret.
 * Returns the bot's status and JSON body; network errors and timeouts become a 502.
 */
export const callBot = async (
  path: string,
  init: { method?: 'GET' | 'POST'; body?: unknown } = {},
): Promise<BotResponse> => {
  const secret = process.env.BOT_API_SECRET;
  if (!secret) {
    console.error('BOT_API_SECRET is not set: cannot call the bot API');
    return { status: 500, body: { error: 'Dashboard is not configured' } };
  }

  try {
    const response = await fetch(`${botApiUrl()}${path}`, {
      method: init.method ?? 'GET',
      headers: {
        Authorization: `Bearer ${secret}`,
        ...(init.body !== undefined && { 'Content-Type': 'application/json' }),
      },
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    const body = await response.json().catch(() => null);
    return { status: response.status, body };
  } catch (error) {
    console.error(`Bot API ${path} unreachable:`, error);
    return { status: 502, body: { error: 'Bot is unreachable' } };
  }
};
