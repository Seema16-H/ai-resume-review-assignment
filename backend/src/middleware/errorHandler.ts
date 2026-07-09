import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/errors";

// Centralized error handler - every error in the app funnels through here
// and comes out as a clean, structured JSON response. Satisfies the
// "all exceptions should return clean JSON errors" requirement.
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        details: (err as any).details ?? undefined,
      },
    });
  }

  // eslint-disable-next-line no-console
  console.error("Unhandled error:", err);

  return res.status(500).json({
    error: {
      code: "INTERNAL_ERROR",
      message: "Something went wrong. Please try again later.",
    },
  });
}
