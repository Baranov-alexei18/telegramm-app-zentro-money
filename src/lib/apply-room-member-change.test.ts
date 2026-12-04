import { describe, expect, it } from 'vitest';

import { RoomKind } from '@/constants/room-kind';
import { RoomUserRole } from '@/constants/room-roles';

import {
  applyRoomMemberJoin,
  applyRoomMemberRemoval,
  normalizeRoomMembers,
} from './apply-room-member-change';

const adminJoinedAt = new Date('2026-01-01T00:00:00.000Z');

const members = {
  'user-1': { role: RoomUserRole.ADMIN, joinedAt: adminJoinedAt },
  'user-2': { role: RoomUserRole.USER, joinedAt: new Date('2026-01-02T00:00:00.000Z') },
};

describe('normalizeRoomMembers', () => {
  it('должен читать устаревшее поле joineredAt как дату вступления', () => {
    const normalized = normalizeRoomMembers({
      'user-1': { role: RoomUserRole.ADMIN, joineredAt: adminJoinedAt },
    });

    expect(normalized['user-1']).toEqual({
      role: RoomUserRole.ADMIN,
      joinedAt: adminJoinedAt,
    });
  });

  it('должен читать дату из Timestamp.toDate', () => {
    const normalized = normalizeRoomMembers({
      'user-1': {
        role: RoomUserRole.USER,
        joinedAt: { toDate: () => adminJoinedAt },
      },
    });

    expect(normalized['user-1']?.joinedAt).toEqual(adminJoinedAt);
  });

  it('должен отказывать, если роль участника неизвестна', () => {
    expect(() => normalizeRoomMembers({ 'user-1': { role: 'owner' } })).toThrow(
      'Некорректные данные участников'
    );
  });
});

describe('applyRoomMemberJoin', () => {
  it('должен добавлять участника и сохранять чужую дату вступления', () => {
    const next = applyRoomMemberJoin(members, RoomKind.SHARED_EXPENSES, 'user-3', 'user-3');

    expect(next['user-3']?.role).toBe(RoomUserRole.USER);
    expect(next['user-3']?.joinedAt).toBeInstanceOf(Date);
    expect(next['user-1']).toEqual(members['user-1']);
  });

  it('должен разрешать админу принять другого человека', () => {
    const next = applyRoomMemberJoin(members, RoomKind.SHARED_EXPENSES, 'user-1', 'user-3');

    expect(next['user-3']?.role).toBe(RoomUserRole.USER);
  });

  it('должен отказывать участнику, который принимает другого человека', () => {
    expect(() =>
      applyRoomMemberJoin(members, RoomKind.SHARED_EXPENSES, 'user-2', 'user-3')
    ).toThrow('Недостаточно прав');
  });

  it('должен отказывать, если человек уже в комнате', () => {
    expect(() =>
      applyRoomMemberJoin(members, RoomKind.SHARED_EXPENSES, 'user-2', 'user-2')
    ).toThrow('Пользователь уже в комнате');
  });

  it('должен отказывать, если личная комната уже занята', () => {
    expect(() =>
      applyRoomMemberJoin(
        { 'user-1': members['user-1'] },
        RoomKind.SINGLE_PERSON,
        'user-3',
        'user-3'
      )
    ).toThrow('Эта комната только для одного человека');
  });
});

describe('applyRoomMemberRemoval', () => {
  it('должен удалять участника и оставлять дату админа', () => {
    const next = applyRoomMemberRemoval(members, 'user-1', 'user-2');

    expect(next['user-2']).toBeUndefined();
    expect(next['user-1']).toEqual(members['user-1']);
  });

  it('должен отказывать участнику', () => {
    expect(() => applyRoomMemberRemoval(members, 'user-2', 'user-1')).toThrow('Недостаточно прав');
  });

  it('должен отказывать при удалении себя и другого администратора', () => {
    const withSecondAdmin = {
      ...members,
      'user-3': { role: RoomUserRole.ADMIN, joinedAt: new Date('2026-01-03T00:00:00.000Z') },
    };

    expect(() => applyRoomMemberRemoval(members, 'user-1', 'user-1')).toThrow(
      'Нельзя удалить себя'
    );
    expect(() => applyRoomMemberRemoval(withSecondAdmin, 'user-1', 'user-3')).toThrow(
      'Нельзя удалить администратора'
    );
  });

  it('должен отказывать, если цель не найдена', () => {
    expect(() => applyRoomMemberRemoval(members, 'user-1', 'user-9')).toThrow(
      'Пользователь не найден в комнате'
    );
  });
});
