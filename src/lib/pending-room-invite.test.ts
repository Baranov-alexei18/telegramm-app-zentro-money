import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  clearPendingRoomInvite,
  getPostAuthPath,
  readPendingRoomInvite,
  savePendingRoomInvite,
} from './pending-room-invite';

const storage = new Map<string, string>();

describe('pendingRoomInvite', () => {
  afterEach(() => {
    storage.clear();
    vi.unstubAllGlobals();
  });

  it('должен возвращать главную, если приглашения нет', () => {
    vi.stubGlobal('sessionStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        storage.set(key, value);
      },
      removeItem: (key: string) => {
        storage.delete(key);
      },
    });

    expect(getPostAuthPath()).toBe('/');
  });

  it('должен запоминать комнату до входа и вести на неё после входа', () => {
    vi.stubGlobal('sessionStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        storage.set(key, value);
      },
      removeItem: (key: string) => {
        storage.delete(key);
      },
    });

    savePendingRoomInvite('room 1');

    expect(readPendingRoomInvite()).toBe('room 1');
    expect(getPostAuthPath()).toBe('/join/room%201');

    clearPendingRoomInvite();

    expect(readPendingRoomInvite()).toBeNull();
    expect(getPostAuthPath()).toBe('/');
  });
});
