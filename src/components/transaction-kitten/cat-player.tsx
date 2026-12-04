import { LottieSvg } from 'lottie-react';

import happyCat from '@/assets/cats/happy.json';
import neutralCat from '@/assets/cats/neutral.json';
import sadCat from '@/assets/cats/sad.json';
import sleepyCat from '@/assets/cats/sleepy.json';
import { KittenMood } from '@/lib/build-transaction-kitten';

import styles from './styles.module.css';

const CAT_ANIMATION: Record<KittenMood | 'sad' | 'neutral', object> = {
  plus: happyCat,
  minus: sleepyCat,
  sad: sadCat,
  neutral: neutralCat,
};

type Props = {
  mood: KittenMood;
};

export const CatPlayer = ({ mood }: Props) => (
  <LottieSvg
    src={CAT_ANIMATION[mood] ?? CAT_ANIMATION.neutral}
    loop={true}
    autoplay={true}
    className={styles.lottie}
  />
);
