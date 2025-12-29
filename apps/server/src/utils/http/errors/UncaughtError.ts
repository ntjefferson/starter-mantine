import { HttpError } from 'src/utils/http/errors/HttpError';

export class UncaughtError extends HttpError {
  error: string;

  constructor(error: string = 'Internal server error') {
    super('Internal server error', 500);
    this.error = error;
  }
}
