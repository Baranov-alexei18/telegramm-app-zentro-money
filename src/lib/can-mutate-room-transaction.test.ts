import { describe, expect, it } from 'vitest';

import { RoomUserRole } from '@/constants/room-roles';

import { canDeleteRoomTransaction, canModifyRoomTransaction } from './can-mutate-room-transaction';

describe('canModifyRoomTransaction', () => {
  it('должен разрешать админу менять чужую транзакцию', () => {
    expect(canModifyRoomTransaction(RoomUserRole.ADMIN, 'admin', 'member')).toBe(true);
  });

  it('должен разрешать участнику менять только свою транзакцию', () => {
    expect(canModifyRoomTransaction(RoomUserRole.USER, 'member', 'member')).toBe(true);
    expect(canModifyRoomTransaction(RoomUserRole.USER, 'member', 'admin')).toBe(false);
  });

  it('должен отказывать без роли', () => {
    expect(canModifyRoomTransaction(undefined, 'member', 'member')).toBe(false);
  });
});

describe('canDeleteRoomTransaction', () => {
  it('должен разрешать админу удалять чужую транзакцию', () => {
    expect(canDeleteRoomTransaction(RoomUserRole.ADMIN, 'admin', 'member')).toBe(true);
  });

  it('должен разрешать участнику удалять только свою транзакцию', () => {
    expect(canDeleteRoomTransaction(RoomUserRole.USER, 'member', 'member')).toBe(true);
    expect(canDeleteRoomTransaction(RoomUserRole.USER, 'member', 'admin')).toBe(false);
  });

  it('должен отказывать без роли', () => {
    expect(canDeleteRoomTransaction(undefined, 'member', 'member')).toBe(false);
  });
});
