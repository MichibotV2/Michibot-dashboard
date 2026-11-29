import React from 'react';

interface SoundBoardProps {
  audios: string[];
  handlePlaySound: (audio: string) => void;
  isButtonDisabled: boolean;
  /** Text typed in the search box */
  query: string;
  onQueryChange: (query: string) => void;
  /** Favorite sound names, in the order they were starred */
  favorites: string[];
  /** Recently played sound names, newest first */
  recent: string[];
  onToggleFavorite: (audio: string) => void;
}

/** "meow.mp3" -> "meow" */
const baseName = (audio: string) => audio.replace(/\.[^./]+$/, '');

const catGifs = [
  'https://media.giphy.com/media/JIX9t2j0ZTN9S/giphy.gif',
  'https://media.giphy.com/media/mlvseq9yvZhba/giphy.gif',
  'https://media.giphy.com/media/3oriO0OEd9QIDdllqo/giphy.gif',
  'https://media.giphy.com/media/vFKqnCdLPNOKc/giphy.gif',
  'https://media.giphy.com/media/13borq7Zo2kulO/giphy.gif',
  'https://media.giphy.com/media/Lq0h93752f6J9tijrh/giphy.gif',
  'https://media.giphy.com/media/Q56ZI04r6CakM/giphy.gif',
  'https://media.giphy.com/media/3oriO7A7bt1wsEP4cw/giphy.gif',
  'https://media.giphy.com/media/l0HUpt2s9Pclgt9Vm/giphy.gif',
  'https://media.giphy.com/media/1BgIQWDh52EVid0KlU/giphy.gif',
]; // Agrega más GIFs según sea necesario

interface SoundTileProps {
  audio: string;
  gif: string;
  isFavorite: boolean;
  isButtonDisabled: boolean;
  handlePlaySound: (audio: string) => void;
  onToggleFavorite: (audio: string) => void;
  /** Prefix for the play button's test id, so sections don't clash */
  testIdPrefix: string;
}

/** One sound: the play button, a star button and the name. */
const SoundTile: React.FC<SoundTileProps> = ({
  audio,
  gif,
  isFavorite,
  isButtonDisabled,
  handlePlaySound,
  onToggleFavorite,
  testIdPrefix,
}) => (
  <div className="flex flex-col items-center">
    <div className="relative">
      <button
        data-testid={`${testIdPrefix}${audio}`}
        onClick={() => handlePlaySound(audio)}
        disabled={isButtonDisabled}
        className={`w-32 h-32 rounded-md overflow-hidden ${
          isButtonDisabled
            ? 'opacity-50'
            : 'hover:scale-105 transition-transform'
        }`}
        style={{
          backgroundImage: `url(${gif})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      ></button>
      <button
        type="button"
        onClick={() => onToggleFavorite(audio)}
        aria-label={`${isFavorite ? 'Remove' : 'Add'} ${baseName(audio)} ${
          isFavorite ? 'from' : 'to'
        } favorites`}
        aria-pressed={isFavorite}
        className={`absolute top-1 right-1 rounded-full bg-black/60 px-1.5 text-lg leading-tight ${
          isFavorite ? 'text-yellow-400' : 'text-gray-300 hover:text-yellow-400'
        }`}
      >
        {isFavorite ? '★' : '☆'}
      </button>
    </div>
    <span className="text-xs text-white mt-1">{audio}</span>
  </div>
);

const SoundBoard: React.FC<SoundBoardProps> = ({
  audios,
  handlePlaySound,
  isButtonDisabled,
  query,
  onQueryChange,
  favorites,
  recent,
  onToggleFavorite,
}) => {
  // Search matches the name without the extension, ignoring case
  const needle = query.trim().toLowerCase();
  const matches = (audio: string) =>
    baseName(audio).toLowerCase().includes(needle);

  const visibleAudios = audios.filter(matches);
  const visibleFavorites = favorites.filter(matches);
  const visibleRecent = recent.filter(matches);

  // Same gif for a sound in every section
  const renderTile = (audio: string, testIdPrefix: string) => (
    <SoundTile
      key={audio}
      audio={audio}
      gif={catGifs[audios.indexOf(audio) % catGifs.length]}
      isFavorite={favorites.includes(audio)}
      isButtonDisabled={isButtonDisabled}
      handlePlaySound={handlePlaySound}
      onToggleFavorite={onToggleFavorite}
      testIdPrefix={testIdPrefix}
    />
  );

  const grid = 'mt-2 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4';

  return (
    <div className="mt-4">
      <input
        type="search"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="Search sounds..."
        aria-label="Search sounds"
        className="w-full max-w-xs rounded-md bg-discord-dark border border-gray-600 px-3 py-2 text-sm text-white"
      />

      {visibleFavorites.length > 0 && (
        <section aria-label="Favorites" className="mt-4">
          <h2 className="text-sm font-bold text-white">⭐ Favorites</h2>
          <div className={grid}>
            {visibleFavorites.map((a) =>
              renderTile(a, 'favorite-sound-button'),
            )}
          </div>
        </section>
      )}

      {visibleRecent.length > 0 && (
        <section aria-label="Recent" className="mt-4">
          <h2 className="text-sm font-bold text-white">🕒 Recent</h2>
          <div className={grid}>
            {visibleRecent.map((a) => renderTile(a, 'recent-sound-button'))}
          </div>
        </section>
      )}

      <section aria-label="All sounds" className="mt-4">
        {(visibleFavorites.length > 0 || visibleRecent.length > 0) && (
          <h2 className="text-sm font-bold text-white">All sounds</h2>
        )}
        {visibleAudios.length === 0 && needle ? (
          <p className="mt-2 text-sm text-white">
            No sounds match &apos;{query.trim()}&apos; 😿
          </p>
        ) : (
          <div className={grid}>
            {visibleAudios.map((a) => renderTile(a, 'sound-button'))}
          </div>
        )}
      </section>
    </div>
  );
};

export default SoundBoard;
