import Stripe, { type Stripe as StripeType } from 'stripe';

import { STRIPE_SECRET_KEY } from './constants';

const stripeConfig: StripeType.StripeConfig = {
  apiVersion: '2025-03-31.basil'
};

/**
 * Run against the stripe-mock service
 */
// if (ENVIRONMENT === 'dev') {
//   stripeConfig.host = 'stripe';
//   stripeConfig.port = '12111';
//   stripeConfig.protocol = 'http';
// }

  const stripe = new Stripe(STRIPE_SECRET_KEY || 'api_key_placeholder', stripeConfig);

export { stripe };
