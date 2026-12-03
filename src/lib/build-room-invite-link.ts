import { ROUTE_PATHS } from '@/constants/route-path';

export const buildRoomInviteLink = (origin: string, roomId: string): string => {
  const base = origin.replace(/\/+$/, '');

  return `${base}${ROUTE_PATHS.join}/${encodeURIComponent(roomId)}`;
};
