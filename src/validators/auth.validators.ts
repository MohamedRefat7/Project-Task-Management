import { body } from "express-validator";

export const registerValidator = [
  body("name").isString().trim().isLength({ min: 2, max: 80 }),
  body("email").isEmail().normalizeEmail(),
  body("password").isString().isLength({ min: 8 }).withMessage("password must be at least 8 characters"),
  body("role").optional().isIn(["Admin", "Member"])
];

export const loginValidator = [
  body("email").isEmail().normalizeEmail(),
  body("password").isString().notEmpty()
];

export const refreshTokenValidator = [
  body("refreshToken").isString().notEmpty().withMessage("refreshToken is required")
];
