// Custom error hierarchy so the error handler can produce clean,
// predictable JSON responses instead of leaking stack traces.

export class AppError extends Error {
  public statusCode: number;
  public code: string;

  constructor(message: string, statusCode = 500, code = "INTERNAL_ERROR") {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class NotFoundError extends AppError {
  constructor(entity: string, id?: string) {
    super(`${entity}${id ? ` with id ${id}` : ""} not found`, 404, "NOT_FOUND");
  }
}

export class ValidationError extends AppError {
  constructor(message: string, public details?: unknown) {
    super(message, 400, "VALIDATION_ERROR");
  }
}

export class ExternalServiceError extends AppError {
  constructor(message: string) {
    super(message, 502, "EXTERNAL_SERVICE_ERROR");
  }
}
