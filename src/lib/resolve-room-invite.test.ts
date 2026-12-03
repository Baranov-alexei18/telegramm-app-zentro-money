import { describe, expect, it } from 'vitest';

import { RoomKind } from '@/constants/room-kind';
import { RoomUserRole } from '@/constants/room-roles';
import { RoomType } from '@/types/room';

import { resolveRoomInvite } from './resolve-room-invite';

const member = (role: RoomUserRole = RoomUserRole.USER): RoomType['members'][string] => ({
  role,
  joineredAt: new Date('2026-01-01'),
});

describe('resolveRoomInvite', () => {
  it('должен отклонять отсутствующую комнату', () => {
    expect(resolveRoomInvite(null, 'user-2')).toEqual({
      status: 'reject',
      message: 'Такой комнаты не существует',
    });
  });

  it('должен открывать комнату, если человек уже участник', () => {
    expect(
      resolveRoomInvite(
        {
          kind: RoomKind.SHARED_EXPENSES,
          members: {
            'user-1': member(RoomUserRole.ADMIN),
            'user-2': member(),
            'user-3': member(),
            'user-4': member(),
            'user-5': member(),
          },
        },
        'user-2'
      )
    ).toEqual({ status: 'open' });
  });

  it('должен пускать нового человека, пока в общей комнате есть место', () => {
    expect(
      resolveRoomInvite(
        {
          kind: RoomKind.SHARED_EXPENSES,
          members: {
            'user-1': member(RoomUserRole.ADMIN),
          },
        },
        'user-2'
      )
    ).toEqual({ status: 'join' });
  });

  it('должен отклонять личную комнату', () => {
    expect(
      resolveRoomInvite(
        {
          kind: RoomKind.SINGLE_PERSON,
          members: {
            'user-1': member(RoomUserRole.ADMIN),
          },
        },
        'user-2'
      )
    ).toEqual({
      status: 'reject',
      message: 'Эта комната только для одного человека',
    });
  });

  it('должен отклонять заполненную общую комнату', () => {
    expect(
      resolveRoomInvite(
        {
          kind: RoomKind.SHARED_EXPENSES,
          members: {
            'user-1': member(RoomUserRole.ADMIN),
            'user-2': member(),
            'user-3': member(),
            'user-4': member(),
            'user-5': member(),
          },
        },
        'user-6'
      ).status
    ).toBe('reject');
  });
});
