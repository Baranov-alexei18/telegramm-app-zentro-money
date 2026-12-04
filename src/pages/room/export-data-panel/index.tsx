import { useState } from 'react';
import { today } from '@internationalized/date';

import { recalcPeriod } from '@/components/period-picker/utils';
import { Button } from '@/components/shared/button';
import { Input } from '@/components/shared/input';
import { Tabs } from '@/components/shared/tabs';
import { notificationManager } from '@/components/shared/toast/utils';
import { GranularityFields } from '@/constants/granularity';
import { RoomExportGranularity } from '@/lib/build-room-transactions-export';
import { parseExportDateRange } from '@/lib/parse-export-date-range';
import { formatPeriod } from '@/utils/format-period';

import styles from './styles.module.css';

type Props = {
  onExport: (
    granularity: RoomExportGranularity,
    period: { start: ReturnType<typeof today>; end: ReturnType<typeof today> }
  ) => void;
};

const CUSTOM_PERIOD = 'custom';

const PERIOD_TABS = [
  { key: GranularityFields.WEEK, label: 'Неделя' },
  { key: GranularityFields.MONTH, label: 'Месяц' },
  { key: GranularityFields.YEAR, label: 'Год' },
  { key: CUSTOM_PERIOD, label: 'Свой' },
];

const currentMonth = recalcPeriod(today('UTC'), GranularityFields.MONTH);

export const ExportDataPanel = ({ onExport }: Props) => {
  const [selection, setSelection] = useState<string>(GranularityFields.MONTH);
  const [startDate, setStartDate] = useState(currentMonth.start.toString());
  const [endDate, setEndDate] = useState(currentMonth.end.toString());
  const isCustom = selection === CUSTOM_PERIOD;
  const presetPeriod = isCustom ? null : recalcPeriod(today('UTC'), selection as GranularityFields);

  const handleExport = () => {
    if (isCustom) {
      const parsed = parseExportDateRange(startDate, endDate);

      if (!parsed.ok) {
        notificationManager.add({ title: parsed.message, type: 'error' }, { timeout: 1500 });
        return;
      }

      onExport(CUSTOM_PERIOD, parsed.period);
      return;
    }

    if (!presetPeriod) return;

    onExport(selection as GranularityFields, presetPeriod);
  };

  return (
    <section className={styles.panel}>
      <h3 className={styles.title}>Экспорт данных</h3>
      <p className={styles.hint}>За какой период и в каком виде выгрузить операции.</p>

      <p className={styles.label}>Период</p>
      <Tabs
        tabs={PERIOD_TABS}
        selected={selection}
        onChange={setSelection}
        ariaLabel="Период выгрузки"
      />
      {isCustom ? (
        <div className={styles.dates}>
          <Input
            label="Дата начала"
            type="date"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
          />
          <Input
            label="Дата окончания"
            type="date"
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
          />
        </div>
      ) : (
        <p className={styles.range}>
          {presetPeriod ? formatPeriod(presetPeriod.start, selection as GranularityFields) : ''}
        </p>
      )}

      <p className={styles.label}>Вид</p>
      <Tabs
        tabs={[{ key: 'json', label: 'JSON' }]}
        selected="json"
        onChange={() => undefined}
        ariaLabel="Вид файла"
      />

      <Button type="button" className={styles.submit} onClick={handleExport}>
        Выгрузить
      </Button>
    </section>
  );
};
