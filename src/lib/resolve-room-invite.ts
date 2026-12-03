import { getRoomJoinLimitError } from '@/lib/get-room-join-limit-error';
import { RoomType } from '@/types/room';

export const ROOM_INVITE_NOT_FOUND_MESSAGE = 'Такой комнаты не существует';

export type RoomInviteDecision =
  | { status: 'open' }
  | { status: 'join' }
  | { status: 'reject'; message: string };

export const resolveRoomInvite = (
  room: Pick<RoomType, 'kind' | 'members'> | null,
  userId: string
): RoomInviteDecision => {
  if (!room) {
    return { status: 'reject', message: ROOM_INVITE_NOT_FOUND_MESSAGE };
  }

  if (room.members?.[userId]) {
    return { status: 'open' };
  }

  const joinLimitError = getRoomJoinLimitError(room);

  if (joinLimitError) {
    return { status: 'reject', message: joinLimitError };
  }

  return { status: 'join' };
};
