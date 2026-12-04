import { arrayUnion, doc, getDoc, updateDoc } from 'firebase/firestore';

import { COLLECTION_ROOM } from '@/constants/db';
import { getRoomJoinLimitError } from '@/lib/get-room-join-limit-error';
import { UserType } from '@/types/user';

import { db } from './config';

export const sendJoinRoomRequest = async (roomId: string, user: UserType) => {
  const roomRef = doc(db, COLLECTION_ROOM, roomId);
  const roomSnap = await getDoc(roomRef);

  if (!roomSnap.exists()) {
    throw new Error('Такой комнаты не существует');
  }

  const roomData = roomSnap.data();
  const members = roomData.members || {};

  if (members[user.id]) {
    throw new Error('Вы уже участник этой комнаты ⚠️');
  }

  const joinLimitError = getRoomJoinLimitError({
    kind: roomData.kind,
    members,
  });

  if (joinLimitError) {
    throw new Error(joinLimitError);
  }

  const notifications = Array.isArray(roomData.notifications) ? roomData.notifications : [];
  const alreadySent = notifications.some((item) => {
    return Boolean(item) && typeof item === 'object' && item.userId === user.id;
  });

  if (alreadySent) {
    throw new Error('Запрос уже был отправлен ранее ⚠️');
  }

  const newNotification = {
    userId: user.id,
    name: `${user.firstName} ${user.lastName}`,
    email: user?.email || '',
    type: 'join_request',
  };

  try {
    await updateDoc(roomRef, {
      notifications: arrayUnion(newNotification),
    });
  } catch (error) {
    console.error('Ошибка при отправке заявки в комнату:', error);
    throw new Error('Не удалось отправить заявку');
  }

  return { success: true, message: 'Запрос успешно отправлен ✅' };
};
