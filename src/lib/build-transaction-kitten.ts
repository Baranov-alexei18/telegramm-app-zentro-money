import { TRANSACTION_TYPE } from '@/constants/transaction-type';
import { formatSmartNumber } from '@/utils/formatSmartNumber';

export type KittenPose = 'food' | 'housing' | 'plain';

export type KittenMood = 'plus' | 'minus';

export type KittenTransaction = {
  type: TRANSACTION_TYPE;
  amount: number | string;
  date?: { seconds: number } | null;
};

export type TransactionKittenInput = {
  categoryId: string;
  categoryName: string;
  type: TRANSACTION_TYPE;
  transactions: KittenTransaction[];
  now: Date;
};

export type TransactionKittenReaction = {
  pose: KittenPose;
  mood: KittenMood;
  categoryName: string;
  joke: string;
  dayLine: string;
};

const FALLBACK_JOKE: Record<TRANSACTION_TYPE, string> = {
  [TRANSACTION_TYPE.EXPENSE]: 'Записали. Честно и вовремя.',
  [TRANSACTION_TYPE.INCOME]: 'Доход записан. Честно и вовремя.',
};

const CATEGORY_JOKE: Record<string, string> = {
  salary: 'Зарплата пришла. Можно мурчать.',
  investments: 'Деньги работают. Кот тоже.',
  gifts: 'Подарок. Это можно оставить.',
  primary: 'Премия. Усы сами вверх.',
  food: 'Миска пополнена. Ну, почти.',
  transport: 'Доехали. Хвост на месте.',
  entertainment: 'Повеселились. Кот одобряет.',
  shopping: 'Пакет есть. Стыда нет.',
  health: 'Здоровье важнее миски.',
  education: 'Умнее на одну запись.',
  housing: 'Крыша на месте. Кошелёк полегче.',
  utilities: 'Свет горит. Счёт тоже.',
  subscriptions: 'Ещё одна подписка. Мур, ладно.',
  travel: 'Билет есть. Чемодан потом.',
  sports: 'Потратились на спорт. Хвост в тонусе.',
  pets: 'Своим можно.',
  gifts_expense: 'Подарок ушёл. Доброта осталась.',
  other: 'Прочее записали. Честно.',
};

const CATEGORY_POSE: Record<string, KittenPose> = {
  food: 'food',
  housing: 'housing',
};

const isSameLocalDay = (left: Date, right: Date) =>
  left.getFullYear() === right.getFullYear() &&
  left.getMonth() === right.getMonth() &&
  left.getDate() === right.getDate();

const formatAmount = (value: number) => {
  const smart = formatSmartNumber(Math.abs(value));
  const [whole, fraction] = smart.split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  return fraction ? `${grouped}.${fraction}` : grouped;
};

const sumDayBalance = (transactions: KittenTransaction[], now: Date) =>
  transactions.reduce((balance, transaction) => {
    if (!transaction.date || !Number.isFinite(transaction.date.seconds)) {
      return balance;
    }

    const date = new Date(transaction.date.seconds * 1000);
    if (!isSameLocalDay(date, now)) {
      return balance;
    }

    const amount = Number(transaction.amount);
    if (!Number.isFinite(amount)) {
      return balance;
    }

    return transaction.type === TRANSACTION_TYPE.INCOME ? balance + amount : balance - amount;
  }, 0);

const buildDayLine = (balance: number, type: TRANSACTION_TYPE) => {
  if (balance > 0) {
    return `День ещё в плюсе на ${formatAmount(balance)}`;
  }

  if (balance < 0 && type === TRANSACTION_TYPE.EXPENSE) {
    return `Этот расход увёл день в минус на ${formatAmount(balance)}`;
  }

  if (balance < 0) {
    return `День в минусе на ${formatAmount(balance)}`;
  }

  return 'Сегодня в нуле';
};

export const buildTransactionKitten = ({
  categoryId,
  categoryName,
  type,
  transactions,
  now,
}: TransactionKittenInput): TransactionKittenReaction => {
  const balance = sumDayBalance(transactions, now);

  return {
    pose: CATEGORY_POSE[categoryId] ?? 'plain',
    mood: balance < 0 ? 'minus' : 'plus',
    categoryName,
    joke: CATEGORY_JOKE[categoryId] ?? FALLBACK_JOKE[type],
    dayLine: buildDayLine(balance, type),
  };
};
