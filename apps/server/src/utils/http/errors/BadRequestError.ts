import { HttpError } from 'src/utils/http/errors/HttpError';

class BadRequestError extends HttpError {
  constructor(message = 'Bad Request', errorDetails = {}) {
    super(message, 400, errorDetails);
  }
}

export { BadRequestError };
