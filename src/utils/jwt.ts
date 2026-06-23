import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import type { Role } from "../models/user.model";

export interface JwtUser {
  id: string;
  role: Role;
}

export function signToken(user: JwtUser): string {
  const options: SignOptions = { expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"] };
  return jwt.sign(user, env.jwtSecret, options);
}

export function signRefreshToken(user: JwtUser): string {
  const options: SignOptions = { expiresIn: env.refreshTokenExpiresIn as SignOptions["expiresIn"] };
  return jwt.sign(user, env.refreshTokenSecret, options);
}

export function verifyToken(token: string): JwtUser {
  return jwt.verify(token, env.jwtSecret) as JwtUser;
}

export function verifyRefreshToken(token: string): JwtUser {
  return jwt.verify(token, env.refreshTokenSecret) as JwtUser;
}
