import { useMemo, useState } from 'react';
import {
  Button,
  Calendar,
  CalendarCell,
  CalendarGrid,
  DateInput,
  DatePicker as AriaDatePicker,
  DateSegment,
  DateValue,
  Dialog,
  FieldError,
  Group,
  Heading,
  Label,
  Popover,
} from 'react-aria-components';
import { CalendarDate } from '@internationalized/date';
import cn from 'classnames';
import { Timestamp } from 'firebase/firestore';

import { convertToDate } from '@/utils/convertToDate';

import styles from './styles.module.css';

type Props = {
  label?: string;
  value: Timestamp | null;
  onChange: (date: DateValue | null) => void;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  className?: string;
};

type CalendarProps = {
  dateValue: CalendarDate | null;
};

const isOutsideVisibleMonth = (date: DateValue, visibleMonth: DateValue) =>
  date.year !== visibleMonth.year || date.month !== visibleMonth.month;

const DatePickerCalendar = ({ dateValue }: CalendarProps) => {
  const [visibleMonth, setVisibleMonth] = useState<DateValue | null>(dateValue);
  const currentMonth = visibleMonth ?? dateValue;

  return (
    <Calendar
      className={styles.calendar}
      onFocusChange={setVisibleMonth}
      isDateUnavailable={(date) =>
        currentMonth ? isOutsideVisibleMonth(date, currentMonth) : false
      }
    >
      <header className={styles.calendarHeader}>
        <Button slot="previous" className={styles.navButton}>
          ←
        </Button>
        <Heading className={styles.calendarHeading} />
        <Button slot="next" className={styles.navButton}>
          →
        </Button>
      </header>

      <CalendarGrid className={styles.calendarGrid}>
        {(date) => (
          <CalendarCell
            date={date}
            className={({ isOutsideMonth }) =>
              cn(styles.calendarCell, {
                [styles.calendarCellOutside]: isOutsideMonth,
              })
            }
          />
        )}
      </CalendarGrid>
    </Calendar>
  );
};

export const DatePicker = ({
  label = 'Дата',
  value,
  onChange,
  required = false,
  disabled = false,
  error,
  className,
}: Props) => {
  const dateValue = useMemo(() => {
    if (!value) return null;
    const date = convertToDate(value);
    return new CalendarDate(date.getFullYear(), date.getMonth() + 1, date.getDate());
  }, [value]);

  const handleClick = (e: {
    currentTarget: { querySelector: (arg0: string) => HTMLButtonElement };
  }) => {
    const button = e.currentTarget.querySelector(
      'button[aria-label="Открыть календарь"]'
    ) as HTMLButtonElement;

    button?.click();
  };
  return (
    <AriaDatePicker
      value={dateValue}
      onChange={onChange}
      isDisabled={disabled}
      isRequired={required}
      className={cn(styles.datePicker, className)}
    >
      {label && <Label className={styles.label}>{label}</Label>}

      <Group
        className={cn(styles.group, {
          [styles.inputError]: !!error,
          [styles.disabled]: disabled,
        })}
        onClickCapture={handleClick}
      >
        <DateInput className={styles.dateInput}>
          {(segment) => (
            <DateSegment key={segment.type} segment={segment} className={styles.dateSegment} />
          )}
        </DateInput>

        <Button id="btnCalendar" className={styles.openButton} aria-label="Открыть календарь">
          📅
        </Button>
      </Group>

      <Popover className={styles.popover}>
        <Dialog className={styles.dialog}>
          <DatePickerCalendar dateValue={dateValue} />
        </Dialog>
      </Popover>

      {error && <FieldError className={styles.error}>{error}</FieldError>}
    </AriaDatePicker>
  );
};
