import cn from 'classnames';

import { KittenMood, KittenPose } from '@/lib/build-transaction-kitten';

import styles from './styles.module.css';

type Props = {
  pose: KittenPose;
  mood: KittenMood;
};

export const KittenArt = ({ pose, mood }: Props) => {
  const mouth = mood === 'plus' ? 'M70 90 Q80 100 90 90' : 'M70 96 Q80 88 90 96';
  const tail = mood === 'plus' ? 'M0 0 C30 -6 42 -42 26 -62' : 'M0 6 C30 22 44 48 26 58';
  const eyeRy = mood === 'plus' ? 11 : 4;

  return (
    <div className={styles.bob}>
      <svg
        className={cn(styles.art, mood === 'minus' ? styles.minusMood : styles.plusMood)}
        viewBox="0 0 160 168"
        aria-hidden="true"
      >
        {pose === 'housing' ? (
          <polyline
            className={styles.accentStroke}
            points="22,64 80,16 138,64"
            fill="none"
            strokeWidth="5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ) : null}
        <g transform="translate(112 108)">
          <g className={styles.tail}>
            <path
              className={styles.inkStroke}
              d={tail}
              fill="none"
              strokeWidth="9"
              strokeLinecap="round"
            />
          </g>
        </g>
        <ellipse className={styles.body} cx="80" cy="118" rx="38" ry="28" strokeWidth="3" />
        <ellipse className={styles.paper} cx="64" cy="138" rx="13" ry="8" strokeWidth="3" />
        <ellipse className={styles.paper} cx="98" cy="138" rx="13" ry="8" strokeWidth="3" />
        <circle className={styles.paper} cx="80" cy="74" r="36" strokeWidth="3" />
        <polygon
          className={styles.paper}
          points="50,58 60,20 86,52"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <polygon
          className={styles.paper}
          points="74,52 102,18 114,60"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <polygon className={styles.accentFill} points="58,50 66,30 80,48" />
        <polygon className={styles.accentFill} points="82,48 98,30 106,54" />
        <g className={styles.eyes}>
          <ellipse className={styles.eye} cx="66" cy="72" rx="9" ry={eyeRy} strokeWidth="2" />
          <ellipse className={styles.eye} cx="94" cy="72" rx="9" ry={eyeRy} strokeWidth="2" />
          {mood === 'plus' ? (
            <>
              <circle className={styles.pupil} cx="68" cy="74" r="4" />
              <circle className={styles.pupil} cx="96" cy="74" r="4" />
              <circle className={styles.paperFill} cx="70" cy="72" r="1.5" />
              <circle className={styles.paperFill} cx="98" cy="72" r="1.5" />
            </>
          ) : null}
        </g>
        <circle className={styles.cheek} cx="56" cy="88" r="6" />
        <circle className={styles.cheek} cx="104" cy="88" r="6" />
        <ellipse className={styles.accentFill} cx="80" cy="86" rx="4.5" ry="3.2" />
        <path
          className={styles.inkStroke}
          d={mouth}
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          className={styles.mutedStroke}
          d="M48 84 H28 M50 90 H26 M50 96 H30"
          fill="none"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          className={styles.mutedStroke}
          d="M112 84 H132 M110 90 H134 M110 96 H130"
          fill="none"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          className={styles.accentStroke}
          d="M58 104 Q80 112 102 104"
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle
          className={cn(styles.accentFill, styles.bell)}
          cx="80"
          cy="112"
          r="4"
          strokeWidth="2"
        />
        {pose === 'food' ? (
          <g className={styles.bowl}>
            <path
              className={styles.accentStroke}
              d="M112 142 H144"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path className={styles.bowlCup} d="M116 142 V150 H140 V142" strokeWidth="3" />
            <ellipse
              className={styles.accentStroke}
              cx="128"
              cy="150"
              rx="16"
              ry="6"
              fill="none"
              strokeWidth="3"
            />
          </g>
        ) : null}
      </svg>
    </div>
  );
};
