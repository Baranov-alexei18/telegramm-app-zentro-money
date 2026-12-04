import { Fragment, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import cn from 'classnames';

import { AppLoader } from '@/components/app-loader';
import { BackButton } from '@/components/back-button';
import { Header } from '@/components/header';
import { HeaderActionFan } from '@/components/header-action-fan';
import { BottomSheet } from '@/components/shared/bottom-sheet';
import { notificationManager } from '@/components/shared/toast/utils';
import { RoomKind } from '@/constants/room-kind';
import { ROUTE_PATHS } from '@/constants/route-path';
import { TRANSACTION_TYPE } from '@/constants/transaction-type';
import { useDownloadRoomExport } from '@/hooks/useDownloadRoomExport';
import { useRoomAccess } from '@/hooks/useRoomAccess';
import { hasPersistedRoomKind, resolveRoomKind } from '@/lib/resolve-room-kind';
import { useAppStore } from '@/store/appStore';
import { useRoomStore } from '@/store/roomStore';
import { useUserStore } from '@/store/userStore';

import { CardInfo } from './card-info';
import { ChatPanel } from './chat-panel';
import { ExportDataPanel } from './export-data-panel';
import { NotificationPanel } from './notification-panel';
import { RoomBlurredFallback } from './room-blurred-fallback';
import { RoomSummaryDashboard } from './room-summary-dashboard';
import { TransactionCard } from './transaction-card';
import { filterMembersByRoom, getLastTransactions } from './utils';

import styles from './styles.module.css';

export const RoomPage = () => {
  const { user } = useUserStore();
  const { canViewNotifications } = useRoomAccess();
  const navigate = useNavigate();
  const openBottomSheet = useAppStore((state) => state.openBottomSheet);
  const closeTopBottomSheet = useAppStore((state) => state.closeTopBottomSheet);
  const { downloadPeriod } = useDownloadRoomExport();
  const { room, userRooms, loadedTransactionsRoomId, loadedMembersRoomId, members } =
    useRoomStore();

  const { id } = useParams<{ id: string }>();

  const isRoomHydrated = Boolean(
    id && room?.roomId === id && loadedTransactionsRoomId === id && loadedMembersRoomId === id
  );

  const [settledRoomId, setSettledRoomId] = useState<string | null>(() =>
    isRoomHydrated ? (id ?? null) : null
  );

  useEffect(() => {
    let isCancelled = false;

    const loadRoomData = async () => {
      if (!user?.id || !id) {
        setSettledRoomId(id ?? null);
        return;
      }

      const storeState = useRoomStore.getState();
      const alreadyHydrated =
        storeState.room?.roomId === id &&
        storeState.loadedTransactionsRoomId === id &&
        storeState.loadedMembersRoomId === id;

      if (alreadyHydrated) {
        if (storeState.room && !hasPersistedRoomKind(storeState.room.kind)) {
          await storeState.ensureRoomKind(storeState.room);
        }
        setSettledRoomId(id);
        return;
      }

      try {
        let targetRoom =
          (storeState.room?.roomId === id ? storeState.room : null) ??
          storeState.userRooms.find((item) => item.roomId === id) ??
          null;

        if (!targetRoom) {
          const fetchedRooms = await storeState.fetchUserRooms(user.id);
          targetRoom = fetchedRooms.find((item) => item.roomId === id) ?? null;
        }

        if (isCancelled) return;

        if (!targetRoom?.roomId) {
          return;
        }

        targetRoom = await storeState.ensureRoomKind(targetRoom);
        storeState.setRoom(targetRoom);

        await Promise.all([
          storeState.fetchTransactions(targetRoom.roomId),
          storeState.fetchMembers(targetRoom),
        ]);
        await storeState.hydrateTransactionsFromQueue();
      } catch {
        if (!isCancelled) {
          notificationManager.add(
            { title: 'Ошибка при загрузке данных комнаты', type: 'error' },
            { timeout: 1500 }
          );
        }
      } finally {
        if (!isCancelled) {
          setSettledRoomId(id);
        }
      }
    };

    loadRoomData();

    return () => {
      isCancelled = true;
    };
  }, [id, user?.id]);

  const isInitialLoading = Boolean(user?.id && id && !isRoomHydrated && settledRoomId !== id);
  const activeRoom = room?.roomId === id ? room : null;
  const previewRoom = activeRoom ?? userRooms.find((item) => item.roomId === id) ?? null;
  const lastTransactions = getLastTransactions(activeRoom?.transactions);
  const statisticsHref = id
    ? `${ROUTE_PATHS.room}/${id}${ROUTE_PATHS.statistics}`
    : ROUTE_PATHS.rooms;

  return (
    <Fragment>
      <Header className={styles.headerWrapper}>
        <BackButton />

        <h2 className={styles.title}>Комната</h2>

        <div className={styles.headerIconWrapper}>
          <HeaderActionFan
            onStatistics={() => navigate(statisticsHref)}
            onChat={() => openBottomSheet('room-chat')}
            onExport={() => openBottomSheet('room-export')}
          />
          <ChatPanel isTriggerHidden={true} />
          <BottomSheet
            id="room-export"
            classNameWrapperTrigger={styles.hiddenTrigger}
            triggerComponent={<span />}
          >
            <ExportDataPanel
              onExport={(granularity, period) => {
                void downloadPeriod(granularity, period);
                closeTopBottomSheet();
              }}
            />
          </BottomSheet>
        </div>
      </Header>

      <div className={styles.bodyStage} aria-busy={isInitialLoading}>
        <div
          className={cn(styles.wrapper, {
            [styles.wrapperBlurred]: isInitialLoading,
          })}
        >
          {activeRoom ? (
            <>
              <RoomSummaryDashboard
                room={activeRoom}
                members={filterMembersByRoom(members, activeRoom.members)}
              />

              {canViewNotifications() &&
                resolveRoomKind(activeRoom) === RoomKind.SHARED_EXPENSES && (
                  <NotificationPanel notifications={activeRoom.notifications} />
                )}

              <div className={styles.financeGrid}>
                <CardInfo type={TRANSACTION_TYPE.INCOME} />
                <CardInfo type={TRANSACTION_TYPE.EXPENSE} />
              </div>

              <div className={styles.transactionsBlock}>
                <h3 className={styles.subTitle}>Последние операции</h3>
                {lastTransactions.length ? (
                  <ul className={styles.transactionsList}>
                    {lastTransactions.map((t) => (
                      <TransactionCard key={t.transactionId} transaction={t} />
                    ))}
                  </ul>
                ) : (
                  <p className={styles.empty}>Транзакций пока нет</p>
                )}
              </div>
            </>
          ) : isInitialLoading ? (
            <RoomBlurredFallback previewRoom={previewRoom} />
          ) : (
            <p className={styles.empty}>Комната не найдена</p>
          )}
        </div>

        {isInitialLoading && <AppLoader overlay={true} />}
      </div>
    </Fragment>
  );
};
