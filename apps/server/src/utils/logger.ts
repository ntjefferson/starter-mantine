import pino, { type Logger } from 'pino';
import pretty from 'pino-pretty';
import { PinoLogFormatter, lambdaRequestTracker, pinoLambdaDestination } from 'pino-lambda';
import { ENVIRONMENT, LAMBDA_NAME } from 'src/config/constants';
import { APP_NAME } from '@/shared/constants';

let parentLogger: Logger;

/**
 * Create better console logs
 * for dev environment
 */
if (ENVIRONMENT === 'dev') {
  parentLogger = pino(pretty({
    colorize: true,
    colorizeObjects: true
  }));
} else {
  const destination = pinoLambdaDestination({
    formatter: new PinoLogFormatter()
  });
  parentLogger = pino({
    redact: [
      'parameters.body.password'
    ],
    formatters: {
      level: (label) => {
        return { level: label };
      }
    }
  }, destination);
}
const logger = parentLogger.child({
  environment: ENVIRONMENT,
  app: APP_NAME,
  lambda: LAMBDA_NAME
});
const withRequest = lambdaRequestTracker();

export { logger, withRequest };
