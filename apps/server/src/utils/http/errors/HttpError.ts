export class HttpError extends Error {
  statusCode: number;
  errorDetails: Record<string, unknown>;

  constructor(message: string, statusCode: number, errorDetails: Record<string, unknown> = {}) {
    super(message);
    this.statusCode = statusCode;
    this.errorDetails = errorDetails;
    this.name = this.constructor.name;
  }
}
