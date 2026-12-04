import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

import { auth } from './config';

export const signInWithGoogle = async () => {
  const provider = new GoogleAuthProvider();

  try {
    await signInWithPopup(auth, provider);
  } catch (error: unknown) {
    const code = error && typeof error === 'object' && 'code' in error ? String(error.code) : '';

    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      throw new Error('Вход через Google отменён');
    }

    throw new Error('Не удалось войти через Google');
  }
};
