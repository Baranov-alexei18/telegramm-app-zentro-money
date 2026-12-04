import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';

import { COLLECTION_ROOM, SUB_COLLECTION_MESSAGES } from '@/constants/db';

import { db } from './config';

export type RoomChatMessage = {
  id: string;
  text: string;
  senderId: string;
  senderName: string;
  createdAt: Date | null;
};

const toMessageDate = (value: unknown): Date | null => {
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

export const subscribeToRoomMessages = (
  roomId: string,
  onMessages: (messages: RoomChatMessage[]) => void
) => {
  const messagesQuery = query(
    collection(db, COLLECTION_ROOM, roomId, SUB_COLLECTION_MESSAGES),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(messagesQuery, (snapshot) => {
    const messages = snapshot.docs.map((item) => {
      const data = item.data();

      return {
        id: item.id,
        text: typeof data.text === 'string' ? data.text : '',
        senderId: typeof data.senderId === 'string' ? data.senderId : '',
        senderName: typeof data.senderName === 'string' ? data.senderName : '',
        createdAt: toMessageDate(data.createdAt),
      };
    });

    onMessages(messages);
  });
};
