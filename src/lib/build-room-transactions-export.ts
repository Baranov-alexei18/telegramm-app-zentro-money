import { CalendarDate } from '@internationalized/date';

import { GranularityFields } from '@/constants/granularity';
import { CategoryType } from '@/types/category';
import { SyncStatus, TransactionProps } from '@/types/transaction';
import { convertToDate } from '@/utils/convertToDate';

export type RoomExportMember = {
  id: string;
  name: string;
};

export type RoomExportGranularity = GranularityFields | 'custom';

export type RoomTransactionsExportInput = {
  roomId: string;
  roomName: string;
  exportedAt: Date;
  granularity: RoomExportGranularity;
  period: { start: CalendarDate; end: CalendarDate };
  members: RoomExportMember[];
  categories: CategoryType[];
  transactions: TransactionProps[];
};

const toIsoDate = (value: Date) => value.toISOString().slice(0, 10);

const isInsidePeriod = (transaction: TransactionProps, start: Date, end: Date) => {
  const rawDate = transaction.date ?? transaction.createdAt;

  if (!rawDate) return false;

  const date = convertToDate(rawDate);

  if (Number.isNaN(date.getTime())) return false;

  return date >= start && date <= end;
};

export const buildRoomExportFileName = (periodStart: string, periodEnd: string) =>
  `stats-${periodStart}-${periodEnd}.json`;

export const buildRoomTransactionsExport = ({
  roomId,
  roomName,
  exportedAt,
  granularity,
  period,
  members,
  categories,
  transactions,
}: RoomTransactionsExportInput) => {
  const start = period.start.toDate('UTC');
  const end = period.end.toDate('UTC');
  end.setUTCHours(23, 59, 59, 999);
  const authors = new Map(members.map((member) => [member.id, member.name]));

  return {
    room: {
      id: roomId,
      name: roomName,
      exportedAt: exportedAt.toISOString(),
    },
    period: {
      granularity,
      start: period.start.toString(),
      end: period.end.toString(),
    },
    members,
    categories: categories.map((category) => ({
      id: category.id,
      name: category.name,
      type: category.type,
    })),
    transactions: transactions
      .filter((transaction) => isInsidePeriod(transaction, start, end))
      .map((transaction) => ({
        id: transaction.transactionId,
        date: toIsoDate(convertToDate(transaction.date ?? transaction.createdAt!)),
        type: transaction.type,
        amount: Number(transaction.amount),
        category: transaction.category.name,
        categoryId: transaction.category.id,
        description: transaction.description,
        authorId: transaction.userId,
        author: authors.get(transaction.userId) ?? transaction.userId,
        syncStatus: transaction.syncStatus ?? SyncStatus.SYNCED,
      })),
  };
};
