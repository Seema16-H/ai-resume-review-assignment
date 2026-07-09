import { Request, Response, NextFunction } from "express";
import { ZodSchema } from "zod";
import { ValidationError } from "../utils/errors";

// Generic validation middleware - pass any zod schema and it validates
// req.body, attaching a clean typed result or throwing a ValidationError.
export function validateBody(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return next(new ValidationError("Invalid request body", result.error.flatten()));
    }
    req.body = result.data;
    next();
  };
}
