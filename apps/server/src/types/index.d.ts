import type { APIGatewayEventLambdaAuthorizerContext, APIGatewayProxyWithLambdaAuthorizerEvent } from 'aws-lambda';

/**
 * This is the format that the JWT authorization for HTTP API Gateways decodes it.
 */
export type FirebaseLambdaAuthorizer = {
  uid: string
  email: string
  claims: {
    email: string
  }
};

export type AuthRequest = APIGatewayProxyWithLambdaAuthorizerEvent<APIGatewayEventLambdaAuthorizerContext<FirebaseLambdaAuthorizer>>;
