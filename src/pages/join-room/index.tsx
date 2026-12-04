import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';

import { AppLoader } from '@/components/app-loader';
import { LinkButton } from '@/components/shared/link-button';
import { ROUTE_PATHS } from '@/constants/route-path';
import { clearPendingRoomInvite, savePendingRoomInvite } from '@/lib/pending-room-invite';
import { useRoomStore } from '@/store/roomStore';
import { useUserStore } from '@/store/userStore';

import styles from './styles.module.css';

export const JoinRoomPage = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const user = useUserStore((state) => state.user);
  const joinRoomByInvite = useRoomStore((state) => state.joinRoomByInvite);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!roomId) {
      setError('Такой комнаты не существует');
      return;
    }

    savePendingRoomInvite(roomId);

    if (!user?.id) {
      navigate(ROUTE_PATHS.auth, { replace: true });
      return;
    }

    let isCancelled = false;

    joinRoomByInvite(roomId)
      .then((room) => {
        if (isCancelled) {
          return;
        }

        clearPendingRoomInvite();
        navigate(`${ROUTE_PATHS.room}/${room.roomId}`, { replace: true });
      })
      .catch((joinError: unknown) => {
        if (isCancelled) {
          return;
        }

        const message =
          joinError instanceof Error ? joinError.message : 'Не удалось войти в комнату';
        setError(message);
      });

    return () => {
      isCancelled = true;
    };
  }, [joinRoomByInvite, navigate, roomId, user?.id]);

  if (!error) {
    return <AppLoader overlay={false} />;
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <h1 className={styles.title}>Не удалось войти в комнату</h1>
        <p className={styles.text}>{error}</p>
        <LinkButton href={user?.id ? ROUTE_PATHS.rooms : ROUTE_PATHS.auth}>
          {user?.id ? 'К комнатам' : 'Войти'}
        </LinkButton>
      </div>
    </div>
  );
};
