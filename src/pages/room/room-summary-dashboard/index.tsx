import { Icon } from '@iconify/react';

import { RoomIdentity } from '@/components/room-identity';
import { BottomSheet } from '@/components/shared/bottom-sheet';
import { useRoomAccess } from '@/hooks/useRoomAccess';
import { MembersPanel } from '@/pages/room/members-panel';
import { RoomType } from '@/types/room';
import { UserWithRoleRoom } from '@/types/user';

import { RoomStyleSheet } from './room-style-sheet';

import styles from './styles.module.css';

type Props = {
  room: RoomType;
  members: UserWithRoleRoom[];
};

export const RoomSummaryDashboard = ({ room, members }: Props) => {
  const { canUpdateRoom } = useRoomAccess();
  const canEdit = canUpdateRoom();

  return (
    <section className={styles.card}>
      <div className={styles.body}>
        <RoomIdentity
          className={styles.identity}
          room={room}
          title={
            <div className={styles.titleRow}>
              <h1 className={styles.roomName} title={room.name}>
                {room.name}
              </h1>
              {canEdit ? (
                <BottomSheet
                  id="room-style"
                  classNameWrapperTrigger={styles.editTrigger}
                  triggerComponent={
                    <button
                      type="button"
                      className={styles.editButton}
                      aria-label="Изменить стиль комнаты"
                    >
                      <Icon icon="solar:pen-bold" width={16} height={16} />
                    </button>
                  }
                >
                  <RoomStyleSheet room={room} />
                </BottomSheet>
              ) : null}
            </div>
          }
        />
        <MembersPanel members={members} />
      </div>
    </section>
  );
};
