import {
  canDeleteRoomTransaction,
  canModifyRoomTransaction,
} from '@/lib/can-mutate-room-transaction';
import { useRoomStore } from '@/store/roomStore';
import { useUserStore } from '@/store/userStore';
import { PermissionRoom } from '@/types/room';
import { TransactionProps } from '@/types/transaction';
import { canInRoom } from '@/utils/canInRoom';

export const useRoomAccess = () => {
  const { user } = useUserStore();
  const { room } = useRoomStore();

  const role = room?.members[user?.id || '']?.role;

  if (!role || !user?.id) {
    return {
      canViewNotifications: () => false,

      canCreateTransaction: () => false,
      canModifyTransaction: () => false,
      canDeleteTransaction: () => false,

      canCreateCategory: () => false,
      canModifyCategory: () => false,
      canDeleteCategory: () => false,

      canDeleteUser: () => false,
      canUpdateRoom: () => false,
    };
  }

  return {
    canViewNotifications: () => canInRoom(role, PermissionRoom.NOTIFICATION_VIEW),

    canCreateTransaction: () => canInRoom(role, PermissionRoom.TRANSACTION_CREATE),

    canModifyTransaction: (transaction: TransactionProps) =>
      canModifyRoomTransaction(role, user.id, transaction.userId),

    canDeleteTransaction: (transaction: TransactionProps) =>
      canDeleteRoomTransaction(role, user.id, transaction.userId),

    canCreateCategory: () => canInRoom(role, PermissionRoom.CATEGORY_CREATE),

    canModifyCategory: () => canInRoom(role, PermissionRoom.CATEGORY_UPDATE),

    canDeleteCategory: () => canInRoom(role, PermissionRoom.CATEGORY_DELETE),

    canDeleteUser: () => canInRoom(role, PermissionRoom.REMOVE_USER),
    canUpdateRoom: () => canInRoom(role, PermissionRoom.ROOM_UPDATE),
  };
};
