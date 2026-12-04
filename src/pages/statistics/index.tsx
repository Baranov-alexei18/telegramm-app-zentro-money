import { Fragment, useState } from 'react';

import { BackButton } from '@/components/back-button';
import { Header } from '@/components/header';
import { HeaderActionFan } from '@/components/header-action-fan';
import { PeriodDateNavigator } from '@/components/period-date-navigator';
import { PeriodPicker } from '@/components/period-picker';
import { Tabs } from '@/components/shared/tabs';
import { TABS_TYPES, TRANSACTION_TYPE } from '@/constants/transaction-type';
import { useDownloadRoomExport } from '@/hooks/useDownloadRoomExport';
import { useLoadRoom } from '@/hooks/useLoadRoom';
import { ChatPanel } from '@/pages/room/chat-panel';
import { useAppStore } from '@/store/appStore';
import { useGranularityStore } from '@/store/granularityStore';

import { StatisticView } from './statisctic-view';

import styles from './styles.module.css';

export const StatisticsPage = () => {
  useLoadRoom();

  const [viewType, setViewType] = useState<TRANSACTION_TYPE>(TRANSACTION_TYPE.EXPENSE);
  const { period, type } = useGranularityStore();
  const openBottomSheet = useAppStore((state) => state.openBottomSheet);
  const { downloadPeriod } = useDownloadRoomExport();

  return (
    <Fragment>
      <Header className={styles.headerWrapper}>
        <BackButton />
        <h2 className={styles.title}>Статистика</h2>
        <div className={styles.headerTools}>
          <PeriodPicker />
          <HeaderActionFan
            isStatisticsHidden={true}
            onChat={() => openBottomSheet('room-chat')}
            onExport={() => {
              void downloadPeriod(type, period);
            }}
          />
        </div>
        <ChatPanel isTriggerHidden={true} />
      </Header>

      <div className={styles.wrapper}>
        <PeriodDateNavigator />

        <Tabs
          tabs={TABS_TYPES}
          selected={viewType}
          onChange={(tab) => setViewType(tab as TRANSACTION_TYPE)}
          ariaLabel="Переключатель доходов/расходов"
        />

        <StatisticView viewType={viewType} />
      </div>
    </Fragment>
  );
};
