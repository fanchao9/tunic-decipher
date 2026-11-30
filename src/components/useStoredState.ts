import { useCallback, useMemo, useSyncExternalStore } from 'react';

const cache = new Map<string, string | null>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function readRaw(key: string): string | null {
  if (!cache.has(key)) {
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(key);
    } catch {

    }
    cache.set(key, raw);
  }
  return cache.get(key) ?? null;
}

function writeRaw(key: string, raw: string) {
  cache.set(key, raw);
  try {
    window.localStorage.setItem(key, raw);
  } catch {

  }
  listeners.forEach((listener) => listener());
}

function parse<T>(raw: string | null, fallback: T, isValid: (value: unknown) => value is T): T {
  if (raw === null) return fallback;
  try {
    const value: unknown = JSON.parse(raw);
    return isValid(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

const getServerSnapshot = () => null;

export function useStoredState<T>(
  key: string,
  fallback: T,
  isValid: (value: unknown) => value is T,
): [T, (update: T | ((current: T) => T)) => void] {
  const raw = useSyncExternalStore(subscribe, () => readRaw(key), getServerSnapshot);
  const value = useMemo(() => parse(raw, fallback, isValid), [raw, fallback, isValid]);

  const setValue = useCallback(
    (update: T | ((current: T) => T)) => {
      const current = parse(readRaw(key), fallback, isValid);
      const next = typeof update === 'function' ? (update as (current: T) => T)(current) : update;
      writeRaw(key, JSON.stringify(next));
    },
    [key, fallback, isValid],
  );

  return [value, setValue];
}
