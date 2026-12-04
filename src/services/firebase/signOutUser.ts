import { signOut } from 'firebase/auth';

import { auth } from './config';

export const signOutUser = async () => {
  await signOut(auth);
};
