import { useEffect, useState } from 'react';

import { createMessageChat } from '@/services/firebase/createMessageChat';
import {
  RoomChatMessage,
  subscribeToRoomMessages,
} from '@/services/firebase/subscribeToRoomMessages';
import { UserType } from '@/types/user';

export const useRoomMessages = (roomId: string | undefined, user: UserType | null) => {
  const [messages, setMessages] = useState<RoomChatMessage[]>([]);

  useEffect(() => {
    if (!roomId) {
      setMessages([]);
      return;
    }

    return subscribeToRoomMessages(roomId, setMessages);
  }, [roomId]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();

    if (!roomId || !user || !trimmed) {
      return;
    }

    await createMessageChat(user, roomId, trimmed);
  };

  return { messages, sendMessage };
};
