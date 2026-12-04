import { create } from 'zustand';

import { TRANSACTION_TYPE } from '@/constants/transaction-type';
import { buildTransactionKitten, TransactionKittenReaction } from '@/lib/build-transaction-kitten';
import { useRoomStore } from '@/store/roomStore';
import { CategoryType } from '@/types/category';

export type ShownKitten = TransactionKittenReaction & {
  id: string;
};

type KittenStore = {
  current: ShownKitten | null;
  show: (reaction: TransactionKittenReaction) => void;
  hide: () => void;
};

export const useKittenStore = create<KittenStore>((set) => ({
  current: null,

  show: (reaction) =>
    set({
      current: {
        ...reaction,
        id: crypto.randomUUID(),
      },
    }),

  hide: () => set({ current: null }),
}));

type PresentTransactionKittenInput = {
  roomId: string;
  category: Pick<CategoryType, 'id' | 'name'>;
  type: TRANSACTION_TYPE;
};

export const presentTransactionKitten = ({
  roomId,
  category,
  type,
}: PresentTransactionKittenInput) => {
  const { room, userRooms } = useRoomStore.getState();
  const transactions =
    room?.roomId === roomId
      ? (room.transactions ?? [])
      : (userRooms.find((item) => item.roomId === roomId)?.transactions ?? []);

  useKittenStore.getState().show(
    buildTransactionKitten({
      categoryId: category.id,
      categoryName: category.name,
      type,
      transactions,
      now: new Date(),
    })
  );
};
