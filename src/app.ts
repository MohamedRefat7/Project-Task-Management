import express from "express";
import helmet from "helmet";
import cors from "cors";
import { authRouter } from "./routes/auth.routes";
import { projectRouter } from "./routes/project.routes";
import { userRouter } from "./routes/user.routes";
import { errorHandler, notFoundHandler } from "./middleware/error";
import { requestLogger } from "./middleware/requestLogger";
import { env } from "./config/env";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: env.requestBodyLimit }));
  app.use(express.urlencoded({ extended: true, limit: env.requestBodyLimit }));
  app.use(requestLogger);

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/users", userRouter);
  app.use("/api/projects", projectRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
