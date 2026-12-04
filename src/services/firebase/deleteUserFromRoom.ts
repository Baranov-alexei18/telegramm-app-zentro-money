import { arrayRemove, doc, runTransaction } from 'firebase/firestore';

import { COLLECTION_ROOM, COLLECTION_USER } from '@/constants/db';
import { applyRoomMemberRemoval, withoutUserNotification } from '@/lib/apply-room-member-change';
import { RoomType } from '@/types/room';

import { db } from './config';

export const deleteUserFromRoom = async (
  callerId: string,
  targetUserId: string,
  roomId: string
) => {
  if (!roomId || !callerId || !targetUserId) {
    throw new Error('Комната не найдена');
  }

  const roomRef = doc(db, COLLECTION_ROOM, roomId);
  const userRef = doc(db, COLLECTION_USER, targetUserId);

  return runTransaction(db, async (transaction) => {
    const roomSnap = await transaction.get(roomRef);
    const userSnap = await transaction.get(userRef);

    if (!roomSnap.exists()) {
      throw new Error('Комната не найдена');
    }

    if (!userSnap.exists()) {
      throw new Error('Пользователь не найден в коллекции пользователей');
    }

    const roomData = roomSnap.data();
    const nextMembers = applyRoomMemberRemoval(roomData.members, callerId, targetUserId);
    const notifications = withoutUserNotification(roomData.notifications, targetUserId);

    transaction.update(roomRef, {
      members: nextMembers,
      notifications,
    });
    transaction.update(userRef, {
      rooms: arrayRemove(roomId),
    });

    return {
      members: nextMembers,
      notifications,
    } satisfies {
      members: RoomType['members'];
      notifications: RoomType['notifications'];
    };
  });
};
