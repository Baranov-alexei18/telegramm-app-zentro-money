import { ROUTE_PATHS } from '@/constants/route-path';

const STORAGE_KEY = 'zentro-pending-room-invite';

export const savePendingRoomInvite = (roomId: string) => {
  sessionStorage.setItem(STORAGE_KEY, roomId);
};

export const readPendingRoomInvite = (): string | null => {
  const roomId = sessionStorage.getItem(STORAGE_KEY);

  if (!roomId) {
    return null;
  }

  return roomId;
};

export const clearPendingRoomInvite = () => {
  sessionStorage.removeItem(STORAGE_KEY);
};

export const getPostAuthPath = (): string => {
  const roomId = readPendingRoomInvite();

  if (!roomId) {
    return ROUTE_PATHS.main;
  }

  return `${ROUTE_PATHS.join}/${encodeURIComponent(roomId)}`;
};
