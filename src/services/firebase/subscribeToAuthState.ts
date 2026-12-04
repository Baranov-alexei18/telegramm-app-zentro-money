import { onAuthStateChanged } from 'firebase/auth';

import { auth } from './config';

export type AuthSessionUser = {
  id: string;
  displayName: string | null;
  email: string | null;
};

export const subscribeToAuthState = (
  onChange: (user: AuthSessionUser | null) => void | Promise<void>
) => {
  return onAuthStateChanged(auth, (firebaseUser) => {
    if (!firebaseUser) {
      return onChange(null);
    }

    return onChange({
      id: firebaseUser.uid,
      displayName: firebaseUser.displayName,
      email: firebaseUser.email,
    });
  });
};
