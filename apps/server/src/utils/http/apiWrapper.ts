import { type Context } from 'aws-lambda';
import {
  type AnyZodObject,
  ZodError,
  type ZodEffects,
  type ZodSchema
} from 'zod';
import { type FirebaseLambdaAuthorizer, type AuthRequest } from 'src/types';
import { HttpError } from 'src/utils/http/errors/HttpError';
import { logger, withRequest } from 'src/utils/logger';
import { createDbConnection, db } from 'src/database/createDbConnection';
import { LAMBDA_NAME } from 'src/config/constants';

/**
 * Arguments passed into the wrapped handler function
 *
 * @template TPath The path parameter arguments.
 * @template TBody The body parameter passed into the request.
 * @template TQuery The query parameter passed into the request.
 */
type HandlerOptions<TPath, TBody, TQuery> = {
  /** If authorized, will contain JWT info. */
  authorizer: FirebaseLambdaAuthorizer

  /** Parsed path parameters. */
  pathParameters: TPath

  /** Parsed body parameters. */
  bodyParameters: TBody

  /** Parsed query parameters. */
  queryParameters: TQuery

  /** Headers for the request */
  rawEvent: AuthRequest
};

/**
 * Wrapper for lambda handler functions.
 *
 * @template TPath The path parameter arguments.
 * @template TBody The body parameter passed into the request.
 * @template TQuery The query parameter passed into the request.
 */
type ApiLambdaHandler<TResult, TPath, TBody, TQuery> = (
  args: HandlerOptions<TPath, TBody, TQuery>
) => Promise<TResult>;

/**
 * The request parameters as defined by zod types.
 */
type RequestProperties<TPath, TBody, TQuery> = {
  pathParametersZod?: ZodSchema<TPath>
  bodyParametersZod?: ZodSchema<TBody>
  queryParametersZod?: ZodSchema<TQuery>
};

/**
 * Options used to deterimine how
 * the API wrapper should function.
 */
type ApiWrapperOptions = {
  /** Indicates if the request needs a DB connection. */
  needsDatabase?: boolean

  /** Hide error logs if there is sensitive information. */
  hideErrorLogs?: boolean

  /** Allows for a custom response */
  customResponse?: boolean
};

/**
 * The main wrapper for all API handler functions.
 *
 * @param handler function to wrap
 * @param requestProperties the parameters sent with the request
 * @param wrapperOptions additional options for the wrapper
 */
export const apiWrapper = <TResult, TPath, TBody, TQuery>(
  handler: ApiLambdaHandler<TResult, TPath, TBody, TQuery>,
  {
    pathParametersZod,
    bodyParametersZod,
    queryParametersZod
  }: RequestProperties<TPath, TBody, TQuery> = {},
  {
    needsDatabase = true,
    hideErrorLogs = false,
    customResponse = false
  }: ApiWrapperOptions = {}
) => {
  return async (
    event: AuthRequest,
    context: Context
  ) => {
    /** DB Connection variable to close */
    let dbConnected = false;

    /** @ts-expect-error don't want personal info */
    delete event?.requestContext?.identity;

    try {
      /**
       * Sets request tracing across all instances of pino logger
       */
      withRequest(event, context);

      /**
       * Destructure arguments
       */
      const {
        requestContext: { authorizer },
        pathParameters,
        queryStringParameters,
        body
      } = event;
      const parsedBody = JSON.parse(body ?? '{}');

      /**
       * Do ZOD check on path, body and query params
       */
      let parsedPathParams;
      let parsedQueryParams;
      let parsedBodyParams;

      if (pathParametersZod != null) {
        parsedPathParams = pathParametersZod.parse(pathParameters ?? {});
      }
      if (bodyParametersZod != null) {
        parsedBodyParams = bodyParametersZod.parse(parsedBody);
      }
      if (queryParametersZod != null) {
        parsedQueryParams = queryParametersZod.parse(queryStringParameters ?? {});
      }

      /**
       * Creates a database connection
       */
      if (needsDatabase) {
        dbConnected = await createDbConnection();
      }

      const result = await handler({
        authorizer,
        pathParameters: parsedPathParams,
        bodyParameters: parsedBodyParams,
        queryParameters: (parsedQueryParams ?? {}),
        rawEvent: event
      } as unknown as HandlerOptions<TPath, TBody, TQuery>);

      logger.info({
        statusCode: 200,
        parameters: (!hideErrorLogs)
          ? {
            body: event.body,
            path: event.pathParameters,
            query: event.queryStringParameters
          }
          : {},
        context,
        event: event.requestContext,
        sessionId: event?.headers?.['x-session-Id']
      }, `Success: ${LAMBDA_NAME}`);

      if (customResponse) {
        return result;
      }

      return {
        statusCode: 200,
        body: JSON.stringify(result),
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': '*'
        }
      };
    } catch (err) {
      /** Stops logging, useful for sensitive requests */
      if (hideErrorLogs) logger.level = 'silent';

      /**
       * Catch ZOD validation errors
       */
      if (err instanceof ZodError) {
        logger.error({
          statusCode: 400,
          parameters: {
            body: event.body,
            path: event.pathParameters,
            query: event.queryStringParameters
          },
          context,
          event: event.requestContext,
          issues: err.issues,
          sessionId: event?.headers?.['X-Session-Id']
        }, 'Zod validation error.');
        return {
          statusCode: 400,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': '*'
          },
          body: JSON.stringify({
            errorCode: context?.awsRequestId.split('-')[0],
            message: 'Bad request, check details for more info.',
            details: err.issues
          })
        };
      }

      /**
       * Catch HttpErrors that are manually defined.
       */
      if (err instanceof HttpError) {
        logger.error({
          statusCode: err.statusCode,
          parameters: {
            body: event.body,
            path: event.pathParameters,
            query: event.queryStringParameters
          },
          context,
          event: event.requestContext,
          sessionId: event?.headers?.['X-Session-Id']
        }, err.message);
        return {
          statusCode: err.statusCode,
          headers: {
            'Access-Control-Allow-Origin': '*'
          },
          body: JSON.stringify({
            errorCode: context?.awsRequestId.split('-')[0],
            message: err.message,
            ...err.errorDetails
          })
        };
      }

      /**
       * Catch errors that are unexpected.
       */
      let message;
      let stack;
      if (err instanceof Error) {
        message = err.message;
        stack = err.stack;
      }

      logger.error({
        error: { message, stack },
        statusCode: 500,
        parameters: {
          body: event.body,
          path: event.pathParameters,
          query: event.queryStringParameters
        },
        context,
        event: event.requestContext,
        sessionId: event?.headers?.['X-Session-Id']
      }, message);

      return {
        statusCode: 500,
        body: JSON.stringify({
          errorCode: context?.awsRequestId.split('-')[0],
          message: 'Internal server error'
        }),
        headers: {
          'Access-Control-Allow-Origin': '*'
        }
      };
    } finally {
      /** Destroy DB connection if there is one */
      if (dbConnected) {
        await db.destroy();
      }
    }
  };
};
