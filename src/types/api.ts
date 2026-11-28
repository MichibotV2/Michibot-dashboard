/**
 * Shapes returned by the bot's HTTP API (passed through unchanged by /api/bot/*).
 * Source of truth: MichibotV2/src/api/types.ts. Keep both in sync.
 */

export interface Channel {
  id: string;
  name: string;
}

/** GET /api/bot/guilds */
export interface Guild {
  guildId: string;
  guildName: string;
  voiceChannels: Channel[];
}

/** Error responses from the API */
export interface ApiError {
  error: string;
}
