import { doc, getDoc } from 'firebase/firestore';

import { COLLECTION_ROOM } from '@/constants/db';
import { RoomType } from '@/types/room';

import { db } from './config';
import { ensureRoomKind } from './ensureRoomKind';

export const getRoomById = async (roomId: string): Promise<RoomType | null> => {
  const roomSnap = await getDoc(doc(db, COLLECTION_ROOM, roomId));

  if (!roomSnap.exists()) {
    return null;
  }

  const room = {
    roomId: roomSnap.id,
    ...roomSnap.data(),
  } as RoomType;

  return ensureRoomKind(room);
};
