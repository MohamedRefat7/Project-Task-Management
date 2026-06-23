import { Router } from "express";
import { login, logout, refreshToken, register } from "../controllers/auth.controller";
import { loginValidator, refreshTokenValidator, registerValidator } from "../validators/auth.validators";
import { validate } from "../middleware/validate";
import { authRateLimiter } from "../middleware/rateLimit";

export const authRouter = Router();

authRouter.use(authRateLimiter);
authRouter.post("/register", registerValidator, validate, register);
authRouter.post("/login", loginValidator, validate, login);
authRouter.post("/refresh-token", refreshTokenValidator, validate, refreshToken);
authRouter.post("/logout", refreshTokenValidator, validate, logout);
