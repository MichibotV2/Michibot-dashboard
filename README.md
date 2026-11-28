<p align="center">
<img src="public/thebiter-round.png" alt="Michibot avatar" style="width:150px; height:150px; border-radius:50%;">
</p>

# Michibot Dashboard

A Next.js web soundboard for the Michibot Discord bot. Sign in with Discord, pick a server and a voice channel you share with the bot, and click a cat GIF: Michibot joins that channel and plays the sound.

The dashboard holds no bot logic. It is a thin UI over the bot's HTTP API in **[MichibotV2](../MichibotV2)**.

📐 **System architecture, the API contract, and step-by-step recipes are in [MichibotV2/docs/ARCHITECTURE.md](../MichibotV2/docs/ARCHITECTURE.md).** Read it first.

This README covers **local development**.

## The Michibot workspace

| Repo | Role | Local URL |
| --- | --- | --- |
| [MichibotV2](../MichibotV2) | Discord bot + HTTP API | `http://localhost:8081` |
| **michibot-dashboard** (this repo) | Next.js soundboard | `http://localhost:3000` |
| [michibot-reverse-proxy](../michibot-reverse-proxy) | Nginx for production; **not needed locally** | — |

---

## Quick start

1. Use **Node.js 26** (pinned in `.nvmrc`; with nvm-windows: `nvm install 26` then `nvm use 26`).
2. Start the bot API: in `../MichibotV2`, run `npm run dev` (serves `http://localhost:8081`).
3. In this repo:
   ```bash
   cp .env.example .env.local   # fill in the Discord OAuth values and BOT_API_SECRET
   npm install
   npm run dev                  # http://localhost:3000
   ```
4. Open `http://localhost:3000`, sign in with Discord, and you're redirected to `/play`.

If the bot isn't running, the page still loads but shows "Failed to load guilds: Bot is unreachable" toasts. "Unauthorized" means `BOT_API_SECRET` differs between the two `.env` files.

**Discord OAuth setup:** in the developer portal, under **OAuth2 → Redirects** of the app whose client ID you use, add `http://localhost:3000/api/auth/callback/discord`.

## Environment variables (`.env.local`)

| Variable | Required | Purpose |
| --- | --- | --- |
| `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET` | yes | Discord OAuth app |
| `NEXTAUTH_SECRET` | yes | Any random string (e.g. `openssl rand -base64 32`) |
| `NEXTAUTH_URL` | yes | `http://localhost:3000` |
| `BOT_API_URL` | no | Bot API URL, default `http://localhost:8081`. Server-side only and read at runtime, so changing it needs no rebuild |
| `BOT_API_SECRET` | **yes** | Shared secret; must equal `BOT_API_SECRET` in the bot's `.env`. Server-side only |
| `NEXT_PUBLIC_BOT_CLIENT_ID` | no | Which bot the landing page's invite link adds (defaults to the production Michibot) |

Only `NEXT_PUBLIC_*` variables reach the browser, and they are inlined when the dev server starts or at build time. Restart `npm run dev` after changing any variable. `.env*` files are git-ignored except `.env.example`: **never commit or print them.**

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server (Turbopack) |
| `npm run check` | **Lint + typecheck + tests. Run before every push** (CI runs it on PRs) |
| `npm run lint` / `npm run lint:fix` | ESLint (+ Prettier) |
| `npm run typecheck` | TypeScript only |
| `npm test` / `npm run test:watch` / `npm run test:coverage` | Jest |
| `npx jest -u` | Update snapshots after an **intended** UI change |
| `npm run build` | Production build (CI runs it too) |

## Project layout

```
src/
├── pages/            routes: "/" (landing), "/play" (soundboard)
│   └── api/          server-side routes: auth/ (next-auth), bot/ (proxy to the bot API)
├── server/           server-only code: auth options, bot API client (has the secret), session check
├── hooks/            useSoundboard: all /play state and API calls
├── components/       presentational UI: props in, JSX out, no API calls
├── services/         browser API client: calls /api/bot/* (never the bot directly)
├── types/api.ts      API response types (copy of MichibotV2/src/api/types.ts)
└── styles/           globals.css (Tailwind)
__tests__/            one test per component/hook, plus snapshots
public/               images, favicon
```

**Layers:** `pages` → `hooks` → `services` → `/api/bot/*` → `server/botApi` → bot, with `components` only rendering what they receive. The browser never talks to the bot directly, and nothing under `src/server/` may be imported by components or hooks. See [ARCHITECTURE.md §4](../MichibotV2/docs/ARCHITECTURE.md#4-the-dashboard-michibot-dashboard).

**Path aliases** (`tsconfig.json`, mirrored in `jest.config.ts`): `@/*` → `src/*`, `@components/*`, `@services/*`, `@pages/*`.

## Conventions

- **Prettier:** single quotes, trailing commas.
- **Components:** arrow functions with a `default` export; the props interface is named `<Component>Props`; file name = component name (`SoundBoard.tsx`).
- **Styling:** Tailwind utilities and the Discord palette in `tailwind.config.ts` (`discord-dark`, `discord-dark-light`, `discord-gray`, `discord-blurple`, `discord-green`, `discord-red`).
- **Tests:** every component/hook gets `__tests__/<camelName>.test.tsx` with behavior tests (components also get a `toMatchSnapshot()`).
- **API changes:** update `src/types/api.ts` together with the bot's `src/api/types.ts`.
- **Remote images** go through `next/image`; only `cdn.discordapp.com` is allowed (`next.config.ts`).
- **Branches:** `dev` → `pre` → `master`. PRs must pass `npm run check` and `npm run build`.
- UI copy is mixed: Spanish on the landing card, English elsewhere.

> Deployment (Docker Hub + Raspberry Pi via `.github/workflows/deploy.yml`) is out of scope for local work. The workflow passes `BOT_API_URL` and `BOT_API_SECRET`, which must exist as GitHub secrets before the next deploy.

## Issue automation with Claude

Claude helps with issues through GitHub Actions (`.github/workflows/claude*.yml`); its rules are in [CLAUDE.md](CLAUDE.md).

| You do | Claude does |
| --- | --- |
| Open an issue | Comments: doable?, plan, size, priority. Adds `triage:*`, `priority:*`, `size:*` labels. Issues from people without write access are picked up by the Monday sweep. |
| Add the label **`claude:implement`** | Implements it on a branch from `dev`, runs `npm run check` + `npm run build`, opens a PR into `dev`, and links it on the issue |
| Comment **`@claude …`** on an issue or PR | Answers, or pushes the requested changes to the PR branch |
| Review and merge the PR | Never merges anything itself |

Only people with write access can trigger Claude. Read an issue before labeling it `claude:implement`: the label is your approval.

## Gotchas

- **Empty server list?** It only shows servers where **both you and the bot** are members. Invite the bot (the landing page's button, or your own test bot via `NEXT_PUBLIC_BOT_CLIENT_ID`).
- The OAuth app (`DISCORD_CLIENT_ID`) and the bot can be different Discord applications. The dashboard only uses OAuth to learn your Discord user ID.
- **"Unauthorized" errors** mean the two `BOT_API_SECRET` values don't match. Fix them and restart both apps.
- **"You can't join that voice channel"** comes from the bot: you may only play sounds in channels you could join yourself.
