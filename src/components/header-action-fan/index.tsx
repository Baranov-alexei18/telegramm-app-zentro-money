import { useState } from 'react';
import { Icon } from '@iconify/react';
import cn from 'classnames';

import styles from './styles.module.css';

type ActionId = 'statistics' | 'chat' | 'export';

type Props = {
  isStatisticsHidden?: boolean;
  onStatistics?: () => void;
  onChat: () => void;
  onExport: () => void;
};

type FanAction = {
  id: ActionId;
  label: string;
  x: number;
  y: number;
};

const ACTION_ICON: Record<ActionId, string> = {
  statistics: 'glyphs:chart-pie-slice-bold',
  chat: 'glyphs:comment-1-bold',
  export: 'solar:download-bold',
};

const FAN_ACTIONS: FanAction[] = [
  { id: 'export', label: 'Экспорт', x: -58, y: 4 },
  { id: 'chat', label: 'Чат', x: -42, y: 42 },
  { id: 'statistics', label: 'Статистика', x: -2, y: 58 },
];

const FAN_ACTIONS_WITHOUT_STATISTICS: FanAction[] = [
  { id: 'export', label: 'Экспорт', x: -56, y: 8 },
  { id: 'chat', label: 'Чат', x: -8, y: 56 },
];

export const HeaderActionFan = ({
  isStatisticsHidden = false,
  onStatistics,
  onChat,
  onExport,
}: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const actions = isStatisticsHidden ? FAN_ACTIONS_WITHOUT_STATISTICS : FAN_ACTIONS;

  const handlePick = (id: ActionId) => {
    setIsOpen(false);

    if (id === 'statistics') onStatistics?.();
    if (id === 'chat') onChat();
    if (id === 'export') onExport();
  };

  return (
    <div className={styles.root}>
      {actions.map((action, index) => {
        const delay = isOpen ? index * 55 : (actions.length - 1 - index) * 40;

        return (
          <button
            key={action.id}
            type="button"
            aria-label={action.label}
            className={cn(styles.item, { [styles.itemOpen]: isOpen })}
            style={{
              ['--fan-x' as string]: `${action.x}px`,
              ['--fan-y' as string]: `${action.y}px`,
              transitionDelay: `${delay}ms`,
            }}
            onClick={() => handlePick(action.id)}
          >
            <Icon icon={ACTION_ICON[action.id]} width={18} height={18} />
          </button>
        );
      })}

      <button
        type="button"
        className={cn(styles.trigger, { [styles.triggerOpen]: isOpen })}
        aria-label="Открыть действия"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((value) => !value)}
      >
        <span className={cn(styles.bar, { [styles.barTopOpen]: isOpen })} />
        <span className={cn(styles.bar, styles.barMiddle, { [styles.barMiddleOpen]: isOpen })} />
        <span className={cn(styles.bar, { [styles.barBottomOpen]: isOpen })} />
      </button>
    </div>
  );
};
