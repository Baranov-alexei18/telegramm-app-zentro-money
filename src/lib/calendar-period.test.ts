import { CalendarDate } from '@internationalized/date';
import { describe, expect, it } from 'vitest';

import { formatLocalIsoDate, isDateInCalendarPeriod, toLocalCalendarDate } from './calendar-period';

const januaryPeriod = {
  start: new CalendarDate(2027, 1, 1),
  end: new CalendarDate(2027, 1, 31),
};

const decemberPeriod = {
  start: new CalendarDate(2026, 12, 1),
  end: new CalendarDate(2026, 12, 31),
};

describe('toLocalCalendarDate', () => {
  it('должен возвращать местный календарный день для полуночи 1 января', () => {
    expect(toLocalCalendarDate(new Date(2027, 0, 1))?.toString()).toBe('2027-01-01');
  });

  it('должен возвращать null для невалидной даты', () => {
    expect(toLocalCalendarDate(new Date(NaN))).toBeNull();
  });
});

describe('isDateInCalendarPeriod', () => {
  it('должен включать местную полночь 1 января в январь', () => {
    expect(isDateInCalendarPeriod(new Date(2027, 0, 1), januaryPeriod)).toBe(true);
  });

  it('должен исключать местную полночь 1 января из декабря', () => {
    expect(isDateInCalendarPeriod(new Date(2027, 0, 1), decemberPeriod)).toBe(false);
  });

  it('должен включать границы периода', () => {
    expect(isDateInCalendarPeriod(new Date(2027, 0, 1, 0, 0, 0), januaryPeriod)).toBe(true);
    expect(isDateInCalendarPeriod(new Date(2027, 0, 31, 23, 59, 59), januaryPeriod)).toBe(true);
  });

  it('должен исключать дни соседних месяцев', () => {
    expect(isDateInCalendarPeriod(new Date(2026, 11, 31, 23, 59, 59), januaryPeriod)).toBe(false);
    expect(isDateInCalendarPeriod(new Date(2027, 1, 1), januaryPeriod)).toBe(false);
  });

  it('должен возвращать false для невалидной даты', () => {
    expect(isDateInCalendarPeriod(new Date(NaN), januaryPeriod)).toBe(false);
  });
});

describe('formatLocalIsoDate', () => {
  it('должен форматировать местную полночь 1 января как 2027-01-01', () => {
    expect(formatLocalIsoDate(new Date(2027, 0, 1))).toBe('2027-01-01');
  });

  it('должен возвращать пустую строку для невалидной даты', () => {
    expect(formatLocalIsoDate(new Date(NaN))).toBe('');
  });
});
