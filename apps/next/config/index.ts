/**
 * The base URL for the app.
 */
export const APP_URL: string = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

/**
 * The API request URL.
 */
export const API_URL: string = process.env.NEXT_PUBLIC_API_URL ?? '';

/**
 * Cloudront URL
 */
export const CLOUDFRONT_URL: string = process.env.NEXT_PUBLIC_CLOUDFRONT_URL ?? '';

/**
 * Firebase configuration.
 */
export const FIREBASE_CONFIG = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? '',
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? '',
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? '',
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? '',
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '',
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? '',
}

export const FIREBASE_EMULATOR_HOST = process.env.NEXT_PUBLIC_FIREBASE_EMULATOR_HOST ?? '';
export const FIREBASE_EMULATOR_PORT = process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_PORT ?? '';

/**
 * Stripe publishable key.
 */
export const NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? '';

/**
 * Recaptcha
 */
export const GOOGLE_RECAPTCHA = process.env.NEXT_PUBLIC_GOOGLE_RECAPTCHA ?? process.env.EXPO_PUBLIC_GOOGLE_RECAPTCHA ?? '';
export const GOOGLE_RECAPTCHA_INVISIBLE = process.env.NEXT_PUBLIC_GOOGLE_RECAPTCHA_INVISIBLE ?? '';
