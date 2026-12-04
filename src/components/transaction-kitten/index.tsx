import { CSSProperties, lazy, Suspense, useEffect } from 'react';
import cn from 'classnames';

import { useKittenStore } from '@/store/kittenStore';

import { CONFETTI_PIECES, KITTEN_VISIBLE_MS } from './confetti-pieces';

import styles from './styles.module.css';

const CatPlayer = lazy(() =>
  import('./cat-player').then((module) => ({ default: module.CatPlayer }))
);

export const TransactionKitten = () => {
  const current = useKittenStore((state) => state.current);
  const hide = useKittenStore((state) => state.hide);

  useEffect(() => {
    if (!current) {
      return;
    }

    const timeoutId = window.setTimeout(hide, KITTEN_VISIBLE_MS);

    return () => window.clearTimeout(timeoutId);
  }, [current, hide]);

  if (!current) {
    return null;
  }

  return (
    <div
      key={current.id}
      className={styles.overlay}
      role="status"
      aria-live="polite"
      onClick={hide}
    >
      <div className={styles.scrim} />
      <div className={styles.confetti} aria-hidden="true">
        {CONFETTI_PIECES.map((piece) => (
          <span
            key={`${piece.left}-${piece.delay}`}
            className={cn(styles.piece, styles[piece.tone], styles[piece.shape])}
            style={
              {
                left: piece.left,
                animationDelay: piece.delay,
                animationDuration: piece.duration,
                '--drift': piece.drift,
                '--rise': piece.rise,
                '--spin': piece.spin,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className={styles.card}>
        <Suspense fallback={null}>
          <CatPlayer mood={current.mood} />
        </Suspense>
        <p className={styles.category}>{current.categoryName}</p>
        <p className={styles.joke}>{current.joke}</p>
        <p className={cn(styles.dayLine, current.mood === 'plus' ? styles.plus : styles.minus)}>
          {current.dayLine}
        </p>
      </div>
    </div>
  );
};
