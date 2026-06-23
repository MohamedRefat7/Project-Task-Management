import type { ErrorRequestHandler, RequestHandler } from "express";
import { HttpError } from "../utils/errors";
import { env } from "../config/env";
import { logger } from "../utils/logger";

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new HttpError(404, `Route ${req.method} ${req.originalUrl} not found`));
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const statusCode = err instanceof HttpError ? err.statusCode : Number(err.status ?? err.statusCode ?? 500);

  if (statusCode >= 500) {
    logger.error("unhandled request error", {
      message: err.message,
      stack: err.stack
    });
  }

  res.status(statusCode).json({
    message: err.message || "Internal server error",
    ...(env.nodeEnv === "development" && statusCode === 500 ? { stack: err.stack } : {})
  });
};
