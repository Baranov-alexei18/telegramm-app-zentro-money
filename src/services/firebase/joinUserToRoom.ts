import { arrayUnion, doc, runTransaction } from 'firebase/firestore';

import { COLLECTION_ROOM, COLLECTION_USER } from '@/constants/db';
import { applyRoomMemberJoin, withoutUserNotification } from '@/lib/apply-room-member-change';
import { RoomType } from '@/types/room';

import { db } from './config';

export const joinUserToRoom = async (callerId: string, userId: string, roomId: string) => {
  if (!roomId || !userId || !callerId) {
    throw new Error('Комната не найдена');
  }

  const roomRef = doc(db, COLLECTION_ROOM, roomId);
  const userRef = doc(db, COLLECTION_USER, userId);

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
    const nextMembers = applyRoomMemberJoin(roomData.members, roomData.kind, callerId, userId);
    const notifications = withoutUserNotification(roomData.notifications, userId);

    transaction.update(roomRef, {
      members: nextMembers,
      notifications,
    });
    transaction.update(userRef, {
      rooms: arrayUnion(roomId),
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
