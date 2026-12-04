import { doc, updateDoc } from 'firebase/firestore';

import { COLLECTION_ROOM } from '@/constants/db';
import { RoomType } from '@/types/room';

import { db } from './config';

export const removeNotificationRoom = async (userId: string, room: RoomType) => {
  if (!room) throw new Error('Комната не найдена');

  const roomRef = doc(db, COLLECTION_ROOM, room.roomId);
  const updatedNotifications = room.notifications?.filter((item) => item.userId !== userId) || [];

  try {
    await updateDoc(roomRef, { notifications: updatedNotifications });
    return updatedNotifications;
  } catch (error) {
    console.error('Ошибка при отклонении заявки:', error);
    throw new Error('Не удалось отклонить заявку');
  }
};
