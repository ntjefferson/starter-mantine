import { HttpError } from 'src/utils/http/errors/HttpError';

class ForbiddenError extends HttpError {
  constructor(message = 'Forbidden', errorDetails = {}) {
    super(message, 403, errorDetails);
  }
}

export { ForbiddenError };
