import axiosInstance from '@services/axiosInstance';
import type { Guild } from '@/types/api';

/** Servers the signed-in user shares with the bot, with their voice channels. */
export const getGuilds = async (): Promise<Guild[]> => {
  const response = await axiosInstance.get<Guild[]>('/guilds');
  return response.data;
};

/** File names of the sounds the bot can play, e.g. "meow.mp3". */
export const getAvailableAudios = async (): Promise<string[]> => {
  const response = await axiosInstance.get<string[]>('/audios');
  return response.data;
};

/** Makes the bot join the channel, play the sound and leave. */
export const playSound = async (channelId: string, sound: string) => {
  const response = await axiosInstance.post('/play', { channelId, sound });
  return response.data;
};
