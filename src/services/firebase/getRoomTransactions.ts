import { collection, getDocs } from 'firebase/firestore';

import { COLLECTION_ROOM, SUB_COLLECTION_TRANSACTIONS } from '@/constants/db';
import { TransactionProps } from '@/types/transaction';

import { db } from './config';

export const getRoomTransactions = async (roomId: string): Promise<TransactionProps[]> => {
  const transactionsSnap = await getDocs(
    collection(db, COLLECTION_ROOM, roomId, SUB_COLLECTION_TRANSACTIONS)
  );

  return transactionsSnap.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  })) as unknown as TransactionProps[];
};
