import { CalendarDate } from '@internationalized/date';

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

const toCalendarDate = (value: string) => {
  const match = DATE_PATTERN.exec(value);

  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  try {
    const date = new CalendarDate(year, month, day);

    if (date.year !== year || date.month !== month || date.day !== day) return null;

    return date;
  } catch {
    return null;
  }
};

export const parseExportDateRange = (startValue: string, endValue: string) => {
  const start = toCalendarDate(startValue);
  const end = toCalendarDate(endValue);

  if (!start || !end) {
    return { ok: false as const, message: 'Укажите обе даты' };
  }

  if (start.compare(end) > 0) {
    return { ok: false as const, message: 'Дата начала позже даты окончания' };
  }

  return { ok: true as const, period: { start, end } };
};
