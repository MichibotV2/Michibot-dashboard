import { act, renderHook } from '@testing-library/react';
import { useSoundPreferences } from '../src/hooks/useSoundPreferences';

const audios = ['a.mp3', 'b.mp3', 'c.mp3', 'd.mp3', 'e.mp3', 'f.mp3'];

describe('useSoundPreferences', () => {
  beforeEach(() => window.localStorage.clear());

  it('toggles favorites and keeps them after a reload', () => {
    const first = renderHook(() => useSoundPreferences('u1', audios));
    act(() => first.result.current.toggleFavorite('b.mp3'));
    act(() => first.result.current.toggleFavorite('a.mp3'));
    expect(first.result.current.favorites).toEqual(['b.mp3', 'a.mp3']);
    act(() => first.result.current.toggleFavorite('b.mp3'));
    expect(first.result.current.favorites).toEqual(['a.mp3']);
    first.unmount();

    const second = renderHook(() => useSoundPreferences('u1', audios));
    expect(second.result.current.favorites).toEqual(['a.mp3']);
  });

  it('keeps the 5 newest recent sounds without duplicates', () => {
    const { result } = renderHook(() => useSoundPreferences('u1', audios));
    ['a.mp3', 'b.mp3', 'c.mp3', 'd.mp3', 'e.mp3', 'f.mp3', 'c.mp3'].forEach(
      (a) => act(() => result.current.addRecent(a)),
    );
    expect(result.current.recent).toEqual([
      'c.mp3',
      'f.mp3',
      'e.mp3',
      'd.mp3',
      'b.mp3',
    ]);
  });

  it('hides sounds that no longer exist', () => {
    window.localStorage.setItem(
      'michibot:favorites:u1',
      JSON.stringify(['gone.mp3', 'a.mp3']),
    );
    window.localStorage.setItem(
      'michibot:recent:u1',
      JSON.stringify(['gone.mp3', 'b.mp3']),
    );
    const { result } = renderHook(() => useSoundPreferences('u1', audios));
    expect(result.current.favorites).toEqual(['a.mp3']);
    expect(result.current.recent).toEqual(['b.mp3']);
  });

  it('keeps users separate and ignores malformed data', () => {
    window.localStorage.setItem(
      'michibot:favorites:u1',
      JSON.stringify(['a.mp3']),
    );
    window.localStorage.setItem('michibot:favorites:u3', '{"x":1}');
    const u2 = renderHook(() => useSoundPreferences('u2', audios));
    expect(u2.result.current.favorites).toEqual([]);
    const u3 = renderHook(() => useSoundPreferences('u3', audios));
    expect(u3.result.current.favorites).toEqual([]);
  });
});
