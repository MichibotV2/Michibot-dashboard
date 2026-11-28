/**
 * @jest-environment node
 */
import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import guildsHandler from '../src/pages/api/bot/guilds';
import audiosHandler from '../src/pages/api/bot/audios';
import playHandler from '../src/pages/api/bot/play';

jest.mock('next-auth/next', () => ({ getServerSession: jest.fn() }));
// authOptions pulls in the Discord provider; not needed here
jest.mock('../src/server/auth', () => ({ authOptions: {} }));

const mockedSession = getServerSession as jest.Mock;
const fetchMock = jest.fn();

/** Minimal req/res doubles for a Next.js API route */
const call = async (
  handler: (req: NextApiRequest, res: NextApiResponse) => unknown,
  { method = 'GET', body }: { method?: string; body?: unknown } = {},
) => {
  const res = {
    statusCode: 200,
    body: undefined as unknown,
    headers: {} as Record<string, string>,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(data: unknown) {
      this.body = data;
      return this;
    },
    setHeader(name: string, value: string) {
      this.headers[name] = value;
      return this;
    },
  };
  await handler(
    { method, body } as NextApiRequest,
    res as unknown as NextApiResponse,
  );
  return res;
};

const botReplies = (status: number, body: unknown) =>
  fetchMock.mockResolvedValue({ status, json: async () => body });

beforeEach(() => {
  process.env.BOT_API_URL = 'http://bot.test/';
  process.env.BOT_API_SECRET = 's3cret';
  global.fetch = fetchMock;
  mockedSession.mockResolvedValue({ user: { id: 'user-1' } });
});

describe('/api/bot/* routes', () => {
  it('answer 401 when not signed in, without calling the bot', async () => {
    mockedSession.mockResolvedValue(null);
    for (const [handler, method] of [
      [guildsHandler, 'GET'],
      [audiosHandler, 'GET'],
      [playHandler, 'POST'],
    ] as const) {
      const res = await call(handler, { method });
      expect(res.statusCode).toBe(401);
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('answer 405 for the wrong HTTP method', async () => {
    expect((await call(guildsHandler, { method: 'POST' })).statusCode).toBe(
      405,
    );
    expect((await call(playHandler, { method: 'GET' })).statusCode).toBe(405);
  });

  it('GET /guilds asks the bot for the session user, with the secret', async () => {
    botReplies(200, [{ guildId: 'g1' }]);

    const res = await call(guildsHandler);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual([{ guildId: 'g1' }]);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://bot.test/guilds/user-1');
    expect(init.headers.Authorization).toBe('Bearer s3cret');
  });

  it('POST /play sends the session user ID, not one from the browser', async () => {
    botReplies(200, { ok: true });

    await call(playHandler, {
      method: 'POST',
      body: { channelId: 'c1', sound: 'meow.mp3', userId: 'someone-else' },
    });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://bot.test/play');
    expect(JSON.parse(init.body)).toEqual({
      userId: 'user-1',
      channelId: 'c1',
      sound: 'meow.mp3',
    });
  });

  it('POST /play validates the body (400)', async () => {
    const res = await call(playHandler, { method: 'POST', body: {} });
    expect(res.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("passes the bot's error status and message through", async () => {
    botReplies(403, { error: "You can't join that voice channel" });
    const res = await call(playHandler, {
      method: 'POST',
      body: { channelId: 'c1', sound: 'meow.mp3' },
    });
    expect(res.statusCode).toBe(403);
    expect(res.body).toEqual({ error: "You can't join that voice channel" });
  });

  it('answers 502 when the bot is unreachable', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    fetchMock.mockRejectedValue(new TypeError('fetch failed'));
    const res = await call(audiosHandler);
    expect(res.statusCode).toBe(502);
  });

  it('answers 500 when BOT_API_SECRET is missing', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    delete process.env.BOT_API_SECRET;
    const res = await call(audiosHandler);
    expect(res.statusCode).toBe(500);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
