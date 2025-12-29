import { FIREBASE_CONFIG, FIREBASE_EMULATOR_HOST, FIREBASE_EMULATOR_PORT } from '@/config';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';

const isEmulator = FIREBASE_EMULATOR_HOST && FIREBASE_EMULATOR_PORT;

// Initialize Firebase for SSR
const app = !getApps().length ? initializeApp(FIREBASE_CONFIG) : getApp();

// Initialize Firebase services
const auth = getAuth(app);

/**
 * Run emulation in client side
 * and if the variables are defined.
 */
if (isEmulator && typeof window !== 'undefined') {
  const host = `http://${FIREBASE_EMULATOR_HOST}:${FIREBASE_EMULATOR_PORT}`;
  connectAuthEmulator(auth, host);
}

// Expose the instances we'll need
export { auth };
