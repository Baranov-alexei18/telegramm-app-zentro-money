import { describe, expect, it } from 'vitest';

import { TRANSACTION_TYPE } from '@/constants/transaction-type';

import { buildTransactionKitten, KittenTransaction } from './build-transaction-kitten';

const now = new Date(2026, 11, 3, 15, 0, 0);

const at = (date: Date, type: TRANSACTION_TYPE, amount: number): KittenTransaction => ({
  type,
  amount,
  date: { seconds: Math.floor(date.getTime() / 1000) },
});

describe('buildTransactionKitten', () => {
  it('должен брать позу и шутку базовой категории', () => {
    const reaction = buildTransactionKitten({
      categoryId: 'food',
      categoryName: 'Еда',
      type: TRANSACTION_TYPE.EXPENSE,
      transactions: [at(now, TRANSACTION_TYPE.EXPENSE, 640)],
      now,
    });

    expect(reaction.pose).toBe('food');
    expect(reaction.joke).toBe('Миска пополнена. Ну, почти.');
    expect(reaction.categoryName).toBe('Еда');
  });

  it('должен ставить крышу для категории жилья', () => {
    const reaction = buildTransactionKitten({
      categoryId: 'housing',
      categoryName: 'Жильё',
      type: TRANSACTION_TYPE.EXPENSE,
      transactions: [at(now, TRANSACTION_TYPE.EXPENSE, 100)],
      now,
    });

    expect(reaction.pose).toBe('housing');
    expect(reaction.joke).toBe('Крыша на месте. Кошелёк полегче.');
  });

  it('должен давать нейтральную фразу своей категории', () => {
    const expense = buildTransactionKitten({
      categoryId: 'repair',
      categoryName: 'Ремонт',
      type: TRANSACTION_TYPE.EXPENSE,
      transactions: [at(now, TRANSACTION_TYPE.EXPENSE, 100)],
      now,
    });
    const income = buildTransactionKitten({
      categoryId: 'bonus-custom',
      categoryName: 'Фриланс',
      type: TRANSACTION_TYPE.INCOME,
      transactions: [at(now, TRANSACTION_TYPE.INCOME, 100)],
      now,
    });

    expect(expense.pose).toBe('plain');
    expect(expense.joke).toBe('Записали. Честно и вовремя.');
    expect(income.joke).toBe('Доход записан. Честно и вовремя.');
  });

  it('должен считать плюс дня только по сегодняшним суммам комнаты', () => {
    const yesterday = new Date(2026, 11, 2, 12, 0, 0);
    const reaction = buildTransactionKitten({
      categoryId: 'salary',
      categoryName: 'Зарплата',
      type: TRANSACTION_TYPE.INCOME,
      transactions: [
        at(yesterday, TRANSACTION_TYPE.EXPENSE, 9000),
        at(now, TRANSACTION_TYPE.INCOME, 4800),
        at(now, TRANSACTION_TYPE.EXPENSE, 3600),
      ],
      now,
    });

    expect(reaction.mood).toBe('plus');
    expect(reaction.dayLine).toBe('День ещё в плюсе на 1 200');
  });

  it('должен говорить, что расход увёл день в минус', () => {
    const reaction = buildTransactionKitten({
      categoryId: 'housing',
      categoryName: 'Жильё',
      type: TRANSACTION_TYPE.EXPENSE,
      transactions: [
        at(now, TRANSACTION_TYPE.INCOME, 4800),
        at(now, TRANSACTION_TYPE.EXPENSE, 8200),
      ],
      now,
    });

    expect(reaction.mood).toBe('minus');
    expect(reaction.dayLine).toBe('Этот расход увёл день в минус на 3 400');
  });

  it('должен оставлять минус без обвинения расхода, если записан доход', () => {
    const reaction = buildTransactionKitten({
      categoryId: 'salary',
      categoryName: 'Зарплата',
      type: TRANSACTION_TYPE.INCOME,
      transactions: [at(now, TRANSACTION_TYPE.INCOME, 100), at(now, TRANSACTION_TYPE.EXPENSE, 500)],
      now,
    });

    expect(reaction.dayLine).toBe('День в минусе на 400');
  });

  it('должен сообщать нулевой день', () => {
    const reaction = buildTransactionKitten({
      categoryId: 'other',
      categoryName: 'Прочее',
      type: TRANSACTION_TYPE.EXPENSE,
      transactions: [at(now, TRANSACTION_TYPE.INCOME, 100), at(now, TRANSACTION_TYPE.EXPENSE, 100)],
      now,
    });

    expect(reaction.mood).toBe('plus');
    expect(reaction.dayLine).toBe('Сегодня в нуле');
  });
});
