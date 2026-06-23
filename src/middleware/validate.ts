import type { NextFunction, Request, Response } from "express";
import { validationResult } from "express-validator";

export function validate(req: Request, res: Response, next: NextFunction): void {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    res.status(422).json({
      message: "Validation failed",
      errors: result.array()
    });
    return;
  }

  next();
}
