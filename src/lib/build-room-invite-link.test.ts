import { describe, expect, it } from 'vitest';

import { buildRoomInviteLink } from './build-room-invite-link';

describe('buildRoomInviteLink', () => {
  it('должен собирать адрес входа в комнату', () => {
    expect(buildRoomInviteLink('https://app.test', 'room-1')).toBe('https://app.test/join/room-1');
  });

  it('должен убирать хвостовой слэш у origin', () => {
    expect(buildRoomInviteLink('https://app.test/', 'room-1')).toBe('https://app.test/join/room-1');
  });

  it('должен кодировать символы в идентификаторе комнаты', () => {
    expect(buildRoomInviteLink('https://app.test', 'a/b c')).toBe(
      'https://app.test/join/a%2Fb%20c'
    );
  });
});
