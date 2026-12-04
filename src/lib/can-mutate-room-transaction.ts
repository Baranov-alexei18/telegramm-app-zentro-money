import { RoomUserRole } from '@/constants/room-roles';
import { PermissionRoom } from '@/types/room';
import { canInRoom } from '@/utils/canInRoom';

export const ROOM_PERMISSION_DENIED_MESSAGE = 'Недостаточно прав';

const canMutateOwnOrAny = (
  role: RoomUserRole | undefined,
  userId: string,
  transactionUserId: string,
  permission: PermissionRoom
) => {
  if (!canInRoom(role, permission)) {
    return false;
  }

  if (role === RoomUserRole.ADMIN) {
    return true;
  }

  return transactionUserId === userId;
};

export const canModifyRoomTransaction = (
  role: RoomUserRole | undefined,
  userId: string,
  transactionUserId: string
) => canMutateOwnOrAny(role, userId, transactionUserId, PermissionRoom.TRANSACTION_UPDATE);

export const canDeleteRoomTransaction = (
  role: RoomUserRole | undefined,
  userId: string,
  transactionUserId: string
) => canMutateOwnOrAny(role, userId, transactionUserId, PermissionRoom.TRANSACTION_DELETE);
