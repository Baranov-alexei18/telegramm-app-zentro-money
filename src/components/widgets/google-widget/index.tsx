import { Button } from '@/components/shared/button';
import { notificationManager } from '@/components/shared/toast/utils';
import { signInWithGoogle } from '@/services/firebase/signInWithGoogle';

import styles from './styles.module.css';

export const GoogleWidget = () => {
  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Не удалось войти через Google';
      notificationManager.add({ title: message, type: 'error' }, { timeout: 2000 });
    }
  };

  return (
    <Button type="button" onClick={handleGoogleSignIn} className={styles.googleButton}>
      <img
        src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
        alt="Google"
        width="18"
        style={{ marginRight: '8px' }}
      />
      Войти через Google
    </Button>
  );
};
