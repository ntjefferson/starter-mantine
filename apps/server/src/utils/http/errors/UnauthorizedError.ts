import { HttpError } from 'src/utils/http/errors/HttpError';

class UnauthorizedError extends HttpError {
  constructor(message = 'Unauthorized', errorDetails = {}) {
    super(message, 401, errorDetails);
  }
}

export { UnauthorizedError };
