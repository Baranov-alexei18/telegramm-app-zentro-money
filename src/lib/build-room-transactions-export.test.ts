import { CalendarDate } from '@internationalized/date';
import { describe, expect, it } from 'vitest';

import { GranularityFields } from '@/constants/granularity';
import { TRANSACTION_TYPE } from '@/constants/transaction-type';
import { SyncStatus, TransactionProps } from '@/types/transaction';

import {
  buildRoomExportFileName,
  buildRoomTransactionsExport,
} from './build-room-transactions-export';

const category = {
  id: 'food',
  type: TRANSACTION_TYPE.EXPENSE,
  name: 'Продукты',
  color: '#fff',
};

const transaction = (id: string, date: Date, syncStatus?: SyncStatus): TransactionProps => ({
  transactionId: id,
  roomId: 'room-1',
  userId: 'user-1',
  type: TRANSACTION_TYPE.EXPENSE,
  amount: 120,
  category,
  description: 'Хлеб',
  date: { seconds: Math.floor(date.getTime() / 1000), nanoseconds: 0 } as TransactionProps['date'],
  syncStatus,
});

describe('buildRoomTransactionsExport', () => {
  const period = {
    start: new CalendarDate(2026, 12, 1),
    end: new CalendarDate(2026, 12, 31),
  };

  it('должен оставлять операции выбранного периода и помечать несинхронизированные', () => {
    const document = buildRoomTransactionsExport({
      roomId: 'room-1',
      roomName: 'Семья',
      exportedAt: new Date('2026-12-04T09:00:00.000Z'),
      granularity: GranularityFields.MONTH,
      period,
      members: [{ id: 'user-1', name: 'Алексей' }],
      categories: [category],
      transactions: [
        transaction('inside', new Date(2026, 11, 4, 12), SyncStatus.PENDING),
        transaction('outside', new Date(2026, 10, 30, 12)),
      ],
    });

    expect(document.period).toEqual({
      granularity: GranularityFields.MONTH,
      start: '2026-12-01',
      end: '2026-12-31',
    });
    expect(document.transactions).toEqual([
      expect.objectContaining({
        id: 'inside',
        date: '2026-12-04',
        author: 'Алексей',
        syncStatus: SyncStatus.PENDING,
      }),
    ]);
  });

  it('должен относить местную полночь 1 января к январю и писать местную дату', () => {
    const januaryPeriod = {
      start: new CalendarDate(2027, 1, 1),
      end: new CalendarDate(2027, 1, 31),
    };
    const januaryTransaction = transaction('jan-1', new Date(2027, 0, 1));

    const januaryDocument = buildRoomTransactionsExport({
      roomId: 'room-1',
      roomName: 'Семья',
      exportedAt: new Date(2027, 0, 2, 9),
      granularity: GranularityFields.MONTH,
      period: januaryPeriod,
      members: [{ id: 'user-1', name: 'Алексей' }],
      categories: [category],
      transactions: [januaryTransaction],
    });

    const decemberDocument = buildRoomTransactionsExport({
      roomId: 'room-1',
      roomName: 'Семья',
      exportedAt: new Date(2027, 0, 2, 9),
      granularity: GranularityFields.MONTH,
      period,
      members: [{ id: 'user-1', name: 'Алексей' }],
      categories: [category],
      transactions: [januaryTransaction],
    });

    expect(januaryDocument.transactions).toEqual([
      expect.objectContaining({
        id: 'jan-1',
        date: '2027-01-01',
      }),
    ]);
    expect(decemberDocument.transactions).toEqual([]);
  });

  it('должен собирать имя файла из дат периода', () => {
    expect(buildRoomExportFileName('2026-12-01', '2026-12-31')).toBe(
      'stats-2026-12-01-2026-12-31.json'
    );
  });
});
