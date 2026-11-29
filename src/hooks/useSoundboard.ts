import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { toast } from 'react-toastify';
import { getAvailableAudios, getGuilds, playSound } from '@services/apiService';
import { useSoundPreferences } from '@/hooks/useSoundPreferences';
import type { Channel, Guild } from '@/types/api';

/** Milliseconds the sound buttons stay disabled after a click */
const PLAY_COOLDOWN_MS = 1000;

/** The API's `{ error }` message when there is one, else a generic text. */
const errorMessage = (error: unknown) =>
  (isAxiosError(error) && error.response?.data?.error) || 'Unexpected error';

/**
 * All state and API calls for the soundboard page.
 * Pass the signed-in user's Discord ID (or undefined while the session loads);
 * nothing is fetched until it is known.
 */
export const useSoundboard = (userId: string | undefined) => {
  const [guilds, setGuilds] = useState<Guild[]>([]);
  const [selectedGuild, setSelectedGuild] = useState('');
  const [channels, setChannels] = useState<Channel[]>([]);
  const [selectedChannel, setSelectedChannel] = useState('');
  const [audios, setAudios] = useState<string[]>([]);
  const [isCoolingDown, setIsCoolingDown] = useState(false);
  const [query, setQuery] = useState('');
  const { favorites, recent, toggleFavorite, addRecent } = useSoundPreferences(
    userId,
    audios,
  );

  useEffect(() => {
    if (!userId) return;
    getGuilds()
      .then(setGuilds)
      .catch((e) => toast.error(`Failed to load guilds: ${errorMessage(e)}`));
    getAvailableAudios()
      .then(setAudios)
      .catch((e) => toast.error(`Failed to load audios: ${errorMessage(e)}`));
  }, [userId]);

  const isButtonDisabled = !selectedGuild || !selectedChannel || isCoolingDown;

  const handlePlaySound = async (audio: string) => {
    if (isButtonDisabled) return;

    setIsCoolingDown(true);
    try {
      await playSound(selectedChannel, audio);
      // Only successful plays count as "recent"
      addRecent(audio);
      toast.success('Sound is playing!', { position: 'bottom-left' });
    } catch (e) {
      toast.error(`Failed to play sound: ${errorMessage(e)}`, {
        position: 'bottom-left',
      });
    } finally {
      setTimeout(() => setIsCoolingDown(false), PLAY_COOLDOWN_MS);
    }
  };

  return {
    guilds,
    selectedGuild,
    setSelectedGuild,
    channels,
    setChannels,
    selectedChannel,
    setSelectedChannel,
    audios,
    query,
    setQuery,
    favorites,
    recent,
    toggleFavorite,
    isButtonDisabled,
    handlePlaySound,
  };
};
