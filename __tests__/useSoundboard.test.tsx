import { act, renderHook, waitFor } from '@testing-library/react';
import { toast } from 'react-toastify';
import { AxiosError, AxiosHeaders } from 'axios';
import { useSoundboard } from '../src/hooks/useSoundboard';
import * as api from '../src/services/apiService';

jest.mock('../src/services/apiService');
jest.mock('react-toastify', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

const mockedApi = api as jest.Mocked<typeof api>;

const guilds = [
  {
    guildId: 'g1',
    guildName: 'Guild 1',
    voiceChannels: [{ id: 'c1', name: 'General' }],
  },
];

/** An axios error carrying the API's `{ error }` body */
const apiError = (status: number, error: string) =>
  new AxiosError('Request failed', 'ERR_BAD_RESPONSE', undefined, undefined, {
    status,
    statusText: '',
    data: { error },
    headers: {},
    config: { headers: new AxiosHeaders() },
  });

describe('useSoundboard', () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockedApi.getGuilds.mockResolvedValue(guilds);
    mockedApi.getAvailableAudios.mockResolvedValue(['meow.mp3']);
    mockedApi.playSound.mockResolvedValue({});
  });

  it('loads nothing until the user is known, then guilds and audios', async () => {
    const { result, rerender } = renderHook(
      ({ userId }) => useSoundboard(userId),
      { initialProps: { userId: undefined as string | undefined } },
    );
    expect(mockedApi.getGuilds).not.toHaveBeenCalled();
    expect(mockedApi.getAvailableAudios).not.toHaveBeenCalled();

    rerender({ userId: 'user-1' });
    await waitFor(() => expect(result.current.guilds).toEqual(guilds));
    expect(result.current.audios).toEqual(['meow.mp3']);
  });

  it('disables playing until a guild and channel are selected', async () => {
    const { result } = renderHook(() => useSoundboard('user-1'));
    expect(result.current.isButtonDisabled).toBe(true);

    await act(async () => result.current.handlePlaySound('meow.mp3'));
    expect(mockedApi.playSound).not.toHaveBeenCalled();

    act(() => {
      result.current.setSelectedGuild('g1');
      result.current.setSelectedChannel('c1');
    });
    expect(result.current.isButtonDisabled).toBe(false);

    await act(async () => result.current.handlePlaySound('meow.mp3'));
    expect(mockedApi.playSound).toHaveBeenCalledWith('c1', 'meow.mp3');
  });

  it("shows the API's error message when playing fails", async () => {
    mockedApi.playSound.mockRejectedValue(
      apiError(403, "You can't join that voice channel"),
    );
    const { result } = renderHook(() => useSoundboard('user-1'));
    act(() => {
      result.current.setSelectedGuild('g1');
      result.current.setSelectedChannel('c1');
    });

    await act(async () => result.current.handlePlaySound('meow.mp3'));
    expect(toast.error).toHaveBeenCalledWith(
      "Failed to play sound: You can't join that voice channel",
      expect.anything(),
    );
  });

  it('records a recent sound only after it played successfully', async () => {
    const { result } = renderHook(() => useSoundboard('user-1'));
    await waitFor(() => expect(result.current.audios).toEqual(['meow.mp3']));
    act(() => {
      result.current.setSelectedGuild('g1');
      result.current.setSelectedChannel('c1');
    });

    mockedApi.playSound.mockRejectedValueOnce(apiError(500, 'boom'));
    await act(async () => result.current.handlePlaySound('meow.mp3'));
    expect(result.current.recent).toEqual([]);

    await act(async () => {
      await new Promise((r) => setTimeout(r, 1100)); // wait out the cooldown
    });
    await act(async () => result.current.handlePlaySound('meow.mp3'));
    expect(result.current.recent).toEqual(['meow.mp3']);
  });
});
