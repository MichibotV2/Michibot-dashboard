import { act, renderHook } from '@testing-library/react';
import { useLocalStorage } from '../src/hooks/useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => window.localStorage.clear());

  it('returns the initial value when nothing is stored', () => {
    const { result } = renderHook(() => useLocalStorage('k', ['a']));
    expect(result.current[0]).toEqual(['a']);
  });

  it('reads a stored value', () => {
    window.localStorage.setItem('k', JSON.stringify(['x', 'y']));
    const { result } = renderHook(() => useLocalStorage<string[]>('k', []));
    expect(result.current[0]).toEqual(['x', 'y']);
  });

  it('writes values, including functional updates', () => {
    const { result } = renderHook(() => useLocalStorage<string[]>('k', []));
    act(() => result.current[1](['a']));
    act(() => result.current[1]((prev) => [...prev, 'b']));
    expect(result.current[0]).toEqual(['a', 'b']);
    expect(window.localStorage.getItem('k')).toBe('["a","b"]');
  });

  it('falls back to the initial value on bad JSON', () => {
    window.localStorage.setItem('k', '{not json');
    const { result } = renderHook(() => useLocalStorage<string[]>('k', ['d']));
    expect(result.current[0]).toEqual(['d']);
  });

  it('does not touch storage without a key', () => {
    const { result } = renderHook(() =>
      useLocalStorage<string[]>(undefined, []),
    );
    act(() => result.current[1](['a']));
    expect(result.current[0]).toEqual(['a']);
    expect(window.localStorage.length).toBe(0);
  });

  it('switches to the new key when it changes', () => {
    window.localStorage.setItem('a', '["from-a"]');
    window.localStorage.setItem('b', '["from-b"]');
    const { result, rerender } = renderHook(
      ({ k }) => useLocalStorage<string[]>(k, []),
      { initialProps: { k: 'a' } },
    );
    expect(result.current[0]).toEqual(['from-a']);
    rerender({ k: 'b' });
    expect(result.current[0]).toEqual(['from-b']);
  });
});
