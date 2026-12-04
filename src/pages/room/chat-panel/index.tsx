import { useState } from 'react';
import { Icon } from '@iconify/react';
import cn from 'classnames';

import { PlayStoreIcon } from '@/components/icons/play-store-icon';
import { BottomSheet } from '@/components/shared/bottom-sheet';
import { Button } from '@/components/shared/button';
import { Input } from '@/components/shared/input';
import { notificationManager } from '@/components/shared/toast/utils';
import { useRoomMessages } from '@/hooks/useRoomMessages';
import { useRoomStore } from '@/store/roomStore';
import { useUserStore } from '@/store/userStore';

import stylesParent from '../styles.module.css';
import styles from './styles.module.css';

type Props = {
  isTriggerHidden?: boolean;
};

export const ChatPanel = ({ isTriggerHidden = false }: Props) => {
  const { user } = useUserStore();
  const { room } = useRoomStore();
  const { messages, sendMessage } = useRoomMessages(room?.roomId, user);
  const [text, setText] = useState('');

  const handleSendMessage = async () => {
    if (!text.trim()) {
      return;
    }

    try {
      await sendMessage(text);
      setText('');
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Не удалось отправить сообщение';
      notificationManager.add({ title: message, type: 'error' }, { timeout: 1500 });
    }
  };

  const formatTime = (date: Date | null) => {
    if (!date) return '';
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  return (
    <BottomSheet
      id="room-chat"
      classNameWrapperTrigger={isTriggerHidden ? styles.hiddenTrigger : undefined}
      triggerComponent={
        isTriggerHidden ? (
          <span />
        ) : (
          <div className={stylesParent.statisticIcon}>
            <Icon icon="glyphs:comment-1-bold" height={24} width={24} />
          </div>
        )
      }
    >
      <div className={styles.chatPanel}>
        <h3 className={styles.title}>Чат комнаты</h3>

        <div className={styles.messages}>
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(styles.message, {
                [styles.myMessage]: message.senderId === user?.id,
              })}
            >
              <div className={styles.messageHeader}>
                <p
                  className={styles.sender}
                >{`${message.senderName},  ${formatTime(message.createdAt)}`}</p>
              </div>
              <p className={styles.text}>{message.text}</p>
            </div>
          ))}
        </div>

        <div className={styles.inputWrapper}>
          <Input
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Введите сообщение..."
            className={styles.input}
          />
          <Button onClick={handleSendMessage} className={styles.sendButton}>
            <PlayStoreIcon />
          </Button>
        </div>
      </div>
    </BottomSheet>
  );
};
