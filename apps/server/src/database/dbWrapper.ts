import { type Context } from 'aws-lambda';
import { type LambdaEvent } from 'pino-lambda';
import { LAMBDA_NAME } from 'src/config/constants';
import { createDbConnection, db } from 'src/database/createDbConnection';
import { logger, withRequest } from 'src/utils/logger';

export type DbLambdaHandler<T> = (event: T) => Promise<void>;

export const dbWrapper = <T extends LambdaEvent>(handler: DbLambdaHandler<T>) => {
  return async (event: T, context: Context) => {
    /**
     * Sets request tracing across all instances of pino logger
     */
    withRequest(event, context);

    /**
     * Creates connection to RDS Proxy
     */
    await createDbConnection();

    try {
      await handler(event);
      logger.info({
        context,
        event
      }, `Success: ${LAMBDA_NAME}`);
    } catch (error: unknown) {
      const err = error as Error;
      logger.error({
        context,
        event,
        error
      }, err?.message);
      throw error;
    } finally {
      await db.destroy();
    }
  };
};
