import { CalendarDate } from '@internationalized/date';

export type CalendarPeriodType = {
  start: CalendarDate;
  end: CalendarDate;
};

export const toLocalCalendarDate = (date: Date): CalendarDate | null => {
  if (Number.isNaN(date.getTime())) return null;

  return new CalendarDate(date.getFullYear(), date.getMonth() + 1, date.getDate());
};

export const isDateInCalendarPeriod = (date: Date, period: CalendarPeriodType): boolean => {
  const calendarDate = toLocalCalendarDate(date);

  if (!calendarDate) return false;

  return calendarDate.compare(period.start) >= 0 && calendarDate.compare(period.end) <= 0;
};

export const formatLocalIsoDate = (date: Date): string => {
  const calendarDate = toLocalCalendarDate(date);

  if (!calendarDate) return '';

  return calendarDate.toString();
};
