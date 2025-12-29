import { setConstantValue } from 'src/utils/helpers';

/**
 * Config
 */
export const APP_URL = setConstantValue(process.env.APP_URL, 'http://localhost:3000');
export const API_URL = setConstantValue(process.env.API_URL, 'http://localhost:3001');
export const ENVIRONMENT = setConstantValue(process.env.ENVIRONMENT, 'dev');
export const LAMBDA_NAME = setConstantValue(process.env.AWS_LAMBDA_FUNCTION_NAME, 'lambda-name-notfound').split('-')[2];
export const CLOUDFRONT_URL = setConstantValue('https://dj7hsnjwv2t2n.cloudfront.net');
export const REDIS_URL = setConstantValue(process.env.REDIS_URL, 'redis://localhost:6379');

/**
 * AWS
 */

/** The account id for the AWS account */
export const AWS_ACCOUNT_ID = setConstantValue(process.env.AWS_ACCOUNT_ID, 'random-account-id');

/** The API Gateway ID */
export const AWS_API_GATEWAY_ID = setConstantValue(process.env.AWS_API_GATEWAY_ID, 'random-api-id');

/**
 * Database
 */
export const DB_HOST = setConstantValue(process.env.DB_HOST);
export const DB_PORT = setConstantValue(process.env.DB_PORT);
export const DB_NAME = setConstantValue(process.env.DB_NAME);

/**
 * Secrets Manager
 */
export const SECRETS_MANAGER_DB_SECRET = setConstantValue(process.env.SECRETS_MANAGER_DB_SECRET);

/**
 * S3
 */
export const S3_USER_PROFILE_BUCKET = setConstantValue(process.env.S3_USER_PROFILE_BUCKET ?? 'queshme-profile-prod');
export const S3_USER_HEADER_BUCKET = setConstantValue(process.env.S3_USER_HEADER_BUCKET ?? 'queshme-header-prod');

/**
 * Firebase
 */
export const FIREBASE_CLIENT_EMAIL = setConstantValue(process.env.FIREBASE_CLIENT_EMAIL);
export const FIREBASE_PRIVATE_KEY = setConstantValue(process.env.FIREBASE_PRIVATE_KEY);
export const FIREBASE_PROJECT_ID = setConstantValue(process.env.FIREBASE_PROJECT_ID);

/**
 * Sendgrid
 */
export const SENDGRID_API_KEY = setConstantValue(process.env.SENDGRID_API_KEY);

/**
 * Google reCAPTCHA
 */
export const GOOGLE_RECAPTCHA = setConstantValue(process.env.GOOGLE_RECAPTCHA);
export const GOOGLE_RECAPTCHA_INVISIBLE = setConstantValue(process.env.GOOGLE_RECAPTCHA_INVISIBLE);

/**
 * Nextjs
 */
export const NEXT_TOKEN = setConstantValue(process.env.NEXT_TOKEN);

/**
 * Stripe
 */
export const STRIPE_SECRET_KEY = setConstantValue(process.env.STRIPE_SECRET_KEY);
export const STRIPE_WEBHOOK_KEY = setConstantValue(process.env.STRIPE_WEBHOOK_KEY);
export const STRIPE_WEBHOOK_CONNECTED_KEY = setConstantValue(process.env.STRIPE_WEBHOOK_CONNECTED_KEY);
