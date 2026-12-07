import { ChangeEvent, useEffect, useState } from 'react';

import { RoomCoverPicker } from '@/components/room-cover-picker';
import { RoomIconColorPicker } from '@/components/room-icon-color-picker';
import { RoomIconPicker } from '@/components/room-icon-picker';
import { RoomKindPicker } from '@/components/room-kind-picker';
import { Input } from '@/components/shared/input';
import { notificationManager } from '@/components/shared/toast/utils';
import { RoomKind } from '@/constants/room-kind';
import { canSwitchRoomKind, ROOM_KIND_SWITCH_BLOCKED_MESSAGE } from '@/lib/can-switch-room-kind';
import { resolveRoomCoverGradient } from '@/lib/resolve-room-cover-gradient';
import { resolveRoomIcon } from '@/lib/resolve-room-icon';
import { resolveRoomIconColor } from '@/lib/resolve-room-icon-color';
import { resolveRoomKind } from '@/lib/resolve-room-kind';
import { useRoomStore } from '@/store/roomStore';
import { RoomType } from '@/types/room';

import styles from './styles.module.css';

type Props = {
  room: RoomType;
};

type StyleTextFieldProps = {
  label: string;
  value: string;
  placeholder?: string;
  minLength?: number;
  onSave: (value: string) => Promise<void>;
};

const notifySaved = (title: string) => {
  notificationManager.add({ title, type: 'ok' }, { timeout: 1000 });
};

const StyleTextField = ({
  label,
  value,
  placeholder,
  minLength = 0,
  onSave,
}: StyleTextFieldProps) => {
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState<string | undefined>();
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setDraft(event.target.value);
    setError(undefined);
  };

  const handleBlur = async () => {
    const nextValue = draft.trim();

    if (minLength > 0 && nextValue.length < minLength) {
      setError(`Минимум ${minLength} символа`);
      return;
    }

    if (nextValue === value.trim()) {
      setDraft(nextValue);
      setError(undefined);
      return;
    }

    setIsSaving(true);
    try {
      await onSave(nextValue);
      setError(undefined);
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : 'Не удалось сохранить';
      setError(message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className={styles.field}>
      <p className={styles.sectionTitle}>{label}</p>
      <Input
        value={draft}
        placeholder={placeholder}
        onChange={handleChange}
        onBlur={handleBlur}
        disabled={isSaving}
        aria-label={label}
      />
      {error ? <p className={styles.fieldError}>{error}</p> : null}
    </div>
  );
};

export const RoomStyleSheet = ({ room }: Props) => {
  const { updateRoomMeta } = useRoomStore();
  const kind = resolveRoomKind(room);
  const cover = resolveRoomCoverGradient(room);
  const icon = resolveRoomIcon(room);
  const iconColor = resolveRoomIconColor(room);
  const membersCount = Object.keys(room.members ?? {}).length;
  const canSelectSingle = canSwitchRoomKind(kind, RoomKind.SINGLE_PERSON, membersCount);

  const handleSaveName = async (name: string) => {
    await updateRoomMeta({ name });
    notifySaved('Сохранено');
  };

  const handleSaveDescription = async (description: string) => {
    await updateRoomMeta({ description });
    notifySaved('Сохранено');
  };

  const handleKindChange = async (nextKind: RoomKind) => {
    if (nextKind === kind) {
      return;
    }

    if (!canSelectSingle && nextKind === RoomKind.SINGLE_PERSON) {
      notificationManager.add(
        { title: ROOM_KIND_SWITCH_BLOCKED_MESSAGE, type: 'error' },
        { timeout: 2000 }
      );
      return;
    }

    await updateRoomMeta({ kind: nextKind });
    notifySaved('Тип комнаты обновлён');
  };

  const handleCoverChange = async (coverGradientId: string) => {
    await updateRoomMeta({ coverGradientId });
    notifySaved('Обложка обновлена');
  };

  const handleIconChange = async (iconId: string) => {
    await updateRoomMeta({ iconId });
    notifySaved('Иконка обновлена');
  };

  const handleIconColorChange = async (iconColorId: string) => {
    await updateRoomMeta({ iconColorId });
    notifySaved('Цвет иконки обновлён');
  };

  return (
    <div className={styles.sheet}>
      <h3 className={styles.title}>Стиль комнаты</h3>

      <StyleTextField label="Название" value={room.name} minLength={3} onSave={handleSaveName} />
      <StyleTextField
        label="Описание"
        value={room.description ?? ''}
        placeholder="Описание"
        onSave={handleSaveDescription}
      />

      <RoomKindPicker
        value={kind}
        onChange={handleKindChange}
        canSelectSingle={canSelectSingle}
        singleBlockedHint={ROOM_KIND_SWITCH_BLOCKED_MESSAGE}
        showLabel={true}
      />

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Иконка</h3>
        <RoomIconPicker value={icon.id} onChange={handleIconChange} />
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Цвет иконки</h3>
        <RoomIconColorPicker
          value={iconColor.id}
          coverCss={cover.css}
          onChange={handleIconColorChange}
        />
      </div>

      <RoomCoverPicker value={cover.id} onChange={handleCoverChange} showLabel={true} />
    </div>
  );
};
