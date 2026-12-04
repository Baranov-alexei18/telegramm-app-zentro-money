import { CalendarDate } from '@internationalized/date';

import { notificationManager } from '@/components/shared/toast/utils';
import {
  buildRoomExportFileName,
  buildRoomTransactionsExport,
  RoomExportGranularity,
} from '@/lib/build-room-transactions-export';
import { downloadJsonFile } from '@/lib/download-json-file';
import { useRoomStore } from '@/store/roomStore';
import { getUsername } from '@/utils/getUsername';

export const useDownloadRoomExport = () => {
  const { room, members, fetchMembers } = useRoomStore();

  const downloadPeriod = async (
    granularity: RoomExportGranularity,
    period: { start: CalendarDate; end: CalendarDate }
  ) => {
    if (!room) {
      notificationManager.add(
        { title: 'Комната ещё не загружена', type: 'error' },
        { timeout: 1500 }
      );
      return;
    }

    if (members.length === 0) {
      await fetchMembers(room);
    }

    const knownMembers = useRoomStore.getState().members;
    const fileName = buildRoomExportFileName(period.start.toString(), period.end.toString());
    const exportDocument = buildRoomTransactionsExport({
      roomId: room.roomId,
      roomName: room.name,
      exportedAt: new Date(),
      granularity,
      period,
      members: knownMembers.map((member) => ({
        id: member.id,
        name: getUsername(member) || member.id,
      })),
      categories: room.categories,
      transactions: room.transactions ?? [],
    });

    downloadJsonFile(fileName, exportDocument);
    notificationManager.add({ title: 'JSON сохранён в загрузки', type: 'ok' }, { timeout: 1500 });
  };

  return { downloadPeriod };
};
