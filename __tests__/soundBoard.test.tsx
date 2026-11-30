import React from 'react';
import { render, fireEvent, cleanup } from '@testing-library/react';
import SoundBoard from '../src/components/SoundBoard';

describe('SoundBoard', () => {
  const audios = ['audio1.mp3', 'audio2.mp3'];
  const handlePlaySound = jest.fn();
  const extra = {
    query: '',
    onQueryChange: jest.fn(),
    favorites: [] as string[],
    recent: [] as string[],
    onToggleFavorite: jest.fn(),
  };

  it('renders correctly with given props', () => {
    const { getByText } = render(
      <SoundBoard
        audios={audios}
        handlePlaySound={handlePlaySound}
        isButtonDisabled={false}
        {...extra}
      />,
    );

    audios.forEach((audio) => {
      expect(getByText(audio)).toBeInTheDocument();
    });
  });

  it('disables buttons when isButtonDisabled is true', () => {
    const { getByTestId } = render(
      <SoundBoard
        audios={audios}
        handlePlaySound={handlePlaySound}
        isButtonDisabled={true}
        {...extra}
      />,
    );

    audios.forEach((audio) => {
      expect(getByTestId(`sound-button${audio}`)).toBeDisabled();
    });
  });

  it('calls handlePlaySound when a button is clicked', () => {
    const { getByTestId } = render(
      <SoundBoard
        audios={audios}
        handlePlaySound={handlePlaySound}
        isButtonDisabled={false}
        {...extra}
      />,
    );

    fireEvent.click(getByTestId(`sound-button${audios[0]}`));
    expect(handlePlaySound).toHaveBeenCalledWith(audios[0]);
  });

  it('matches snapshot', () => {
    const { container } = render(
      <SoundBoard
        audios={audios}
        handlePlaySound={handlePlaySound}
        isButtonDisabled={false}
        {...extra}
      />,
    );
    expect(container).toMatchSnapshot();
  });

  const library = ['meow.mp3', 'sad-meow.mp3', 'darkus-meow.mp3'];
  const renderBoard = (props: Partial<typeof extra> = {}) =>
    render(
      <SoundBoard
        audios={library}
        handlePlaySound={handlePlaySound}
        isButtonDisabled={false}
        {...extra}
        {...props}
      />,
    );

  it('filters by name without extension, ignoring case', () => {
    const { queryByText } = renderBoard({ query: 'DARK' });
    expect(queryByText('darkus-meow.mp3')).toBeInTheDocument();
    expect(queryByText('meow.mp3')).not.toBeInTheDocument();
    // The extension is not searched
    cleanup();
    const { queryByText: q2 } = renderBoard({ query: 'mp3' });
    expect(q2("No sounds match 'mp3' 😿")).toBeInTheDocument();
  });

  it('shows an empty state when nothing matches', () => {
    const { getByText } = renderBoard({ query: 'xyz' });
    expect(getByText("No sounds match 'xyz' 😿")).toBeInTheDocument();
  });

  it('reports typing in the search box', () => {
    const { getByLabelText } = renderBoard();
    fireEvent.change(getByLabelText('Search sounds'), {
      target: { value: 'sad' },
    });
    expect(extra.onQueryChange).toHaveBeenCalledWith('sad');
  });

  it('toggles favorites with an accessible star button', () => {
    const { getByRole, getAllByRole } = renderBoard({
      favorites: ['sad-meow.mp3'],
    });
    fireEvent.click(getByRole('button', { name: 'Add meow to favorites' }));
    expect(extra.onToggleFavorite).toHaveBeenCalledWith('meow.mp3');
    // Shown in the Favorites section and in the main grid
    const removeButtons = getAllByRole('button', {
      name: 'Remove sad-meow from favorites',
    });
    expect(removeButtons).toHaveLength(2);
    expect(removeButtons[0]).toHaveAttribute('aria-pressed', 'true');
  });

  it('shows Favorites and Recent sections that also respect the search', () => {
    const { getByLabelText, queryByTestId } = renderBoard({
      favorites: ['meow.mp3'],
      recent: ['sad-meow.mp3', 'meow.mp3'],
    });
    expect(getByLabelText('Favorites')).toBeInTheDocument();
    expect(getByLabelText('Recent')).toBeInTheDocument();
    // Still in the main grid too
    expect(queryByTestId('sound-buttonmeow.mp3')).toBeInTheDocument();
    expect(queryByTestId('favorite-sound-buttonmeow.mp3')).toBeInTheDocument();

    cleanup();
    const filtered = renderBoard({
      query: 'sad',
      favorites: ['meow.mp3'],
      recent: ['sad-meow.mp3'],
    });
    expect(filtered.queryByLabelText('Favorites')).not.toBeInTheDocument();
    expect(filtered.getByLabelText('Recent')).toBeInTheDocument();
  });

  it('plays a sound from the Recent section', () => {
    const { getByTestId } = renderBoard({ recent: ['meow.mp3'] });
    fireEvent.click(getByTestId('recent-sound-buttonmeow.mp3'));
    expect(handlePlaySound).toHaveBeenCalledWith('meow.mp3');
  });
});
