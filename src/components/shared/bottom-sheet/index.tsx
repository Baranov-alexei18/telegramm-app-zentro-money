import { PointerEvent as ReactPointerEvent, ReactNode, useEffect } from 'react';
import { createPortal } from 'react-dom';
import cn from 'classnames';
import {
  animate,
  AnimatePresence,
  motion,
  PanInfo,
  useDragControls,
  useMotionValue,
  useTransform,
} from 'framer-motion';

import { useAppStore } from '@/store/appStore';

import styles from './styles.module.css';

const DISMISS_DRAG_DISTANCE = 80;
const DISMISS_DRAG_VELOCITY = 250;

type Props = {
  id: string;
  triggerComponent: ReactNode;
  children: ReactNode;
  classNameWrapperTrigger?: string;
};

export const BottomSheet = ({ id, triggerComponent, children, classNameWrapperTrigger }: Props) => {
  const { bottomSheets, openBottomSheet, closeTopBottomSheet, isTopSheet } = useAppStore();

  const isOpen = bottomSheets.some((s) => s.id === id);
  const top = isTopSheet(id);
  const dragControls = useDragControls();

  const sheetHeight = typeof window !== 'undefined' ? window.innerHeight - 100 : 600;
  const y = useMotionValue(sheetHeight);
  const overlayOpacity = useTransform(y, [0, sheetHeight], [0.5, 0]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const draggedFarEnough = info.offset.y > DISMISS_DRAG_DISTANCE;
    const flickedDown = info.velocity.y > DISMISS_DRAG_VELOCITY;

    if (draggedFarEnough || flickedDown) {
      closeTopBottomSheet();
    } else {
      animate(y, 0, { type: 'spring', stiffness: 300, damping: 30 });
    }
  };

  useEffect(() => {
    if (isOpen) animate(y, 0, { type: 'spring', stiffness: 300, damping: 30 });
  }, [isOpen, y]);

  const handleDragHandlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    dragControls.start(event);
  };

  const sheetLayer = (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className={styles.overlay}
            style={{ opacity: overlayOpacity, zIndex: 100 + bottomSheets.length * 2 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={() => top && closeTopBottomSheet()}
          />

          <motion.div
            className={styles.sheet}
            style={{
              y,
              zIndex: 101 + bottomSheets.length * 2,
            }}
            initial={{ y: sheetHeight }}
            animate={{ y: 0 }}
            exit={{ y: sheetHeight }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: sheetHeight }}
            onDrag={(event, info) => {
              if (info.offset.y < 0) y.set(0);
            }}
            onDragEnd={handleDragEnd}
          >
            <div className={styles.dragHandle} onPointerDown={handleDragHandlePointerDown} />
            <div className={styles.sheetBody}>{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <div
        className={cn(styles.triggerContent, classNameWrapperTrigger)}
        onClick={() => openBottomSheet(id)}
      >
        {triggerComponent}
      </div>

      {createPortal(sheetLayer, document.body)}
    </>
  );
};
