import GuildSelector from '@components/GuildSelector';
import ChannelSelector from '@components/ChannelSelector';
import SoundBoard from '@components/SoundBoard';
import type { Channel, Guild } from '@/types/api';

interface MainProps {
  guilds: Guild[];
  selectedGuild: string;
  setSelectedGuild: (guild: string) => void;
  channels: Channel[];
  setChannels: (channels: Channel[]) => void;
  selectedChannel: string | null;
  setSelectedChannel: (channel: string) => void;
  handlePlaySound: (audio: string) => void;
  isButtonDisabled: boolean;
  audios: string[];
  query: string;
  setQuery: (query: string) => void;
  favorites: string[];
  recent: string[];
  toggleFavorite: (audio: string) => void;
}
const Main = ({
  guilds,
  selectedGuild,
  setSelectedGuild,
  channels,
  setChannels,
  selectedChannel = '',
  setSelectedChannel,
  handlePlaySound,
  isButtonDisabled,
  audios,
  query,
  setQuery,
  favorites,
  recent,
  toggleFavorite,
}: MainProps) => {
  return (
    <div className="mt-6">
      <div className="flex justify-around flex-wrap gap-5">
        <GuildSelector
          guilds={guilds}
          selectedGuild={selectedGuild}
          setSelectedGuild={setSelectedGuild}
          setChannels={setChannels}
        />
        <ChannelSelector
          channels={channels}
          selectedChannel={selectedChannel ?? ''}
          setSelectedChannel={setSelectedChannel}
        />
      </div>
      <SoundBoard
        audios={audios}
        handlePlaySound={handlePlaySound}
        isButtonDisabled={isButtonDisabled}
        query={query}
        onQueryChange={setQuery}
        favorites={favorites}
        recent={recent}
        onToggleFavorite={toggleFavorite}
      />
    </div>
  );
};

export default Main;
