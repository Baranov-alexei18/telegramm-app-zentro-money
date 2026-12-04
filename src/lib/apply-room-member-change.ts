import { RoomUserRole } from '@/constants/room-roles';
import { PermissionRoom, RoomType } from '@/types/room';
import { canInRoom } from '@/utils/canInRoom';

import { ROOM_PERMISSION_DENIED_MESSAGE } from './can-mutate-room-transaction';
import { getRoomJoinLimitError } from './get-room-join-limit-error';
import { hasPersistedRoomKind } from './resolve-room-kind';

const INVALID_MEMBERS_MESSAGE = 'Некорректные данные участников';

const isRoomRole = (role: unknown): role is RoomUserRole =>
  role === RoomUserRole.ADMIN || role === RoomUserRole.USER;

const toJoinedAt = (value: unknown): Date | null => {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value;
  }

  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof value.toDate === 'function'
  ) {
    const date = value.toDate();

    if (date instanceof Date && !Number.isNaN(date.getTime())) {
      return date;
    }
  }

  return null;
};

export const normalizeRoomMembers = (members: unknown): RoomType['members'] => {
  if (members == null) {
    return {};
  }

  if (typeof members !== 'object') {
    throw new Error(INVALID_MEMBERS_MESSAGE);
  }

  const next: RoomType['members'] = {};

  for (const [userId, raw] of Object.entries(members)) {
    if (!raw || typeof raw !== 'object') {
      throw new Error(INVALID_MEMBERS_MESSAGE);
    }

    const record = raw as Record<string, unknown>;

    if (!isRoomRole(record.role)) {
      throw new Error(INVALID_MEMBERS_MESSAGE);
    }

    next[userId] = {
      role: record.role,
      joinedAt: toJoinedAt(record.joinedAt) ?? toJoinedAt(record.joineredAt) ?? new Date(0),
    };
  }

  return next;
};

export const withoutUserNotification = (
  notifications: unknown,
  userId: string
): NonNullable<RoomType['notifications']> => {
  if (!Array.isArray(notifications)) {
    return [];
  }

  return notifications.flatMap((item) => {
    if (!item || typeof item !== 'object' || !('userId' in item)) {
      return [];
    }

    const notification = item as NonNullable<RoomType['notifications']>[number];

    if (notification.userId === userId) {
      return [];
    }

    return [notification];
  });
};

export const applyRoomMemberJoin = (
  members: unknown,
  kind: unknown,
  callerId: string,
  userId: string
): RoomType['members'] => {
  const normalized = normalizeRoomMembers(members);

  if (callerId !== userId) {
    const caller = normalized[callerId];

    if (!caller || !canInRoom(caller.role, PermissionRoom.NOTIFICATION_VIEW)) {
      throw new Error(ROOM_PERMISSION_DENIED_MESSAGE);
    }
  }

  if (normalized[userId]) {
    throw new Error('Пользователь уже в комнате');
  }

  const roomKind = hasPersistedRoomKind(kind) ? kind : undefined;
  const limitError = getRoomJoinLimitError({ kind: roomKind, members: normalized });

  if (limitError) {
    throw new Error(limitError);
  }

  return {
    ...normalized,
    [userId]: { role: RoomUserRole.USER, joinedAt: new Date() },
  };
};

export const applyRoomMemberRemoval = (
  members: unknown,
  callerId: string,
  targetUserId: string
): RoomType['members'] => {
  const normalized = normalizeRoomMembers(members);
  const caller = normalized[callerId];

  if (!caller || !canInRoom(caller.role, PermissionRoom.REMOVE_USER)) {
    throw new Error(ROOM_PERMISSION_DENIED_MESSAGE);
  }

  if (callerId === targetUserId) {
    throw new Error('Нельзя удалить себя');
  }

  const target = normalized[targetUserId];

  if (!target) {
    throw new Error('Пользователь не найден в комнате');
  }

  if (target.role !== RoomUserRole.USER) {
    throw new Error('Нельзя удалить администратора');
  }

  const next = { ...normalized };
  delete next[targetUserId];

  return next;
};
