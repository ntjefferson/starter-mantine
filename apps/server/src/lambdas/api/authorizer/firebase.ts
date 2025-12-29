import { type APIGatewayAuthorizerResult, type APIGatewayTokenAuthorizerEvent } from 'aws-lambda';
import { type FirebaseError } from 'firebase-admin';
import { AWS_ACCOUNT_ID, AWS_API_GATEWAY_ID, ENVIRONMENT } from 'src/config/constants';
import { admin } from 'src/config/firebaseAdmin';

/**
 * Handles common firebase auth responses with
 * a user friendly token.
 */
const handleFirebaseErrors = (err: FirebaseError): string => {
  let errorMessage: string;
  switch (err.code) {
  case 'auth/id-token-expired':
    errorMessage = 'Expired token.';
    break;
  case 'auth/invalid-id-token':
  case 'auth/argument-error':
    errorMessage = 'Invalid token.';
    break;
  default:
    errorMessage = 'Internal server error.';
    break;
  }

  return errorMessage;
};

export const handler = async (event: APIGatewayTokenAuthorizerEvent): Promise<APIGatewayAuthorizerResult> => {
  let responseId = '';
  let effect: 'Allow' | 'Deny' = 'Deny';
  let contextResponse = {};
  const { authorizationToken } = event;

  /**
   * Need for authorizer to hit Firebase Auth emulator
   */
  if (ENVIRONMENT === 'dev') {
    process.env.FIREBASE_AUTH_EMULATOR_HOST = 'localhost:9099';
  }

  try {
    const response = await admin.auth().verifyIdToken(authorizationToken);

    /**
     * Checks if there is a valid uid returned.
     */
    if (response.user_id != null) {
      responseId = response.user_id;
      effect = 'Allow';
      contextResponse = {
        uid: responseId,
        email: response.email
      };
    } else {
      contextResponse = { errorMessage: 'Invalid response from authentication server.' };
    }

    /** @ts-expect-error expected error response */
  } catch (err: FirebaseError) {
    contextResponse = {
      errorMessage: handleFirebaseErrors(err)
    };
    console.error('Auth error.', err.errorInfo);
  }

  const results = {
    principalId: responseId,
    policyDocument: {
      Version: '2012-10-17',
      Statement: [
        {
          Action: 'execute-api:Invoke',
          Effect: effect,
          Resource: `arn:aws:execute-api:us-east-1:${AWS_ACCOUNT_ID}:${AWS_API_GATEWAY_ID}/${ENVIRONMENT}/*/*`
        }
      ]
    },
    context: {
      ...contextResponse
    }
  };
  return results;
};
