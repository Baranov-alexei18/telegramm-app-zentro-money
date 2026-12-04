export const KITTEN_VISIBLE_MS = 3000;

export type ConfettiTone = 'primary' | 'success' | 'warning' | 'indigo' | 'danger';

export type ConfettiShape = 'rect' | 'dot';

export type ConfettiPiece = {
  left: string;
  drift: string;
  rise: string;
  delay: string;
  duration: string;
  spin: string;
  tone: ConfettiTone;
  shape: ConfettiShape;
};

export const CONFETTI_PIECES: ConfettiPiece[] = [
  {
    left: '8%',
    drift: '-22px',
    rise: '-260px',
    delay: '0s',
    duration: '1.15s',
    spin: '160deg',
    tone: 'primary',
    shape: 'rect',
  },
  {
    left: '16%',
    drift: '14px',
    rise: '-320px',
    delay: '0.04s',
    duration: '1.28s',
    spin: '-90deg',
    tone: 'success',
    shape: 'dot',
  },
  {
    left: '24%',
    drift: '-8px',
    rise: '-220px',
    delay: '0.08s',
    duration: '1.05s',
    spin: '80deg',
    tone: 'warning',
    shape: 'rect',
  },
  {
    left: '33%',
    drift: '20px',
    rise: '-340px',
    delay: '0s',
    duration: '1.35s',
    spin: '200deg',
    tone: 'indigo',
    shape: 'rect',
  },
  {
    left: '41%',
    drift: '-16px',
    rise: '-280px',
    delay: '0.1s',
    duration: '1.2s',
    spin: '-140deg',
    tone: 'danger',
    shape: 'dot',
  },
  {
    left: '50%',
    drift: '6px',
    rise: '-360px',
    delay: '0.02s',
    duration: '1.32s',
    spin: '110deg',
    tone: 'primary',
    shape: 'dot',
  },
  {
    left: '58%',
    drift: '-24px',
    rise: '-250px',
    delay: '0.12s',
    duration: '1.1s',
    spin: '-70deg',
    tone: 'success',
    shape: 'rect',
  },
  {
    left: '66%',
    drift: '18px',
    rise: '-330px',
    delay: '0.06s',
    duration: '1.26s',
    spin: '170deg',
    tone: 'warning',
    shape: 'dot',
  },
  {
    left: '74%',
    drift: '-10px',
    rise: '-290px',
    delay: '0s',
    duration: '1.18s',
    spin: '-160deg',
    tone: 'indigo',
    shape: 'rect',
  },
  {
    left: '82%',
    drift: '12px',
    rise: '-240px',
    delay: '0.09s',
    duration: '1.08s',
    spin: '90deg',
    tone: 'danger',
    shape: 'rect',
  },
  {
    left: '90%',
    drift: '-18px',
    rise: '-310px',
    delay: '0.03s',
    duration: '1.3s',
    spin: '-120deg',
    tone: 'primary',
    shape: 'dot',
  },
  {
    left: '46%',
    drift: '28px',
    rise: '-200px',
    delay: '0.14s',
    duration: '1s',
    spin: '40deg',
    tone: 'success',
    shape: 'rect',
  },
];
