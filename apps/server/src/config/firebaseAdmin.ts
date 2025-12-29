import * as admin from 'firebase-admin';
import {
  ENVIRONMENT,
  FIREBASE_CLIENT_EMAIL,
  FIREBASE_PRIVATE_KEY,
  FIREBASE_PROJECT_ID
} from 'src/config/constants';

admin.initializeApp({
  credential: admin.credential.cert({
    clientEmail: FIREBASE_CLIENT_EMAIL,
    // replace `\` and `n` character pairs w/ single `\n` character
    privateKey: FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    projectId: FIREBASE_PROJECT_ID
  })
});

/**
 * Need for authorizer to hit Firebase Auth emulator
 */
if (ENVIRONMENT === 'dev') {
  process.env.FIREBASE_AUTH_EMULATOR_HOST = 'localhost:9099';
}

export { admin };
