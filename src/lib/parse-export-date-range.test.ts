import { describe, expect, it } from 'vitest';

import { parseExportDateRange } from './parse-export-date-range';

describe('parseExportDateRange', () => {
  it('должен принимать диапазон, где начало не позже конца', () => {
    const result = parseExportDateRange('2026-12-01', '2026-12-20');

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.period.start.toString()).toBe('2026-12-01');
    expect(result.period.end.toString()).toBe('2026-12-20');
  });

  it('должен отклонять пустую дату и конец раньше начала', () => {
    expect(parseExportDateRange('', '2026-12-20')).toEqual({
      ok: false,
      message: 'Укажите обе даты',
    });
    expect(parseExportDateRange('2026-12-20', '2026-12-01')).toEqual({
      ok: false,
      message: 'Дата начала позже даты окончания',
    });
  });
});
