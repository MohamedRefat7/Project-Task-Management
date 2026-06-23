import { User, type Role } from "../models/user.model";
import { RefreshToken } from "../models/refresh-token.model";
import { comparePassword, hashPassword } from "../utils/password";
import { signRefreshToken, signToken, verifyRefreshToken } from "../utils/jwt";
import { HttpError } from "../utils/errors";
import { hashToken } from "../utils/token";
import { env } from "../config/env";

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role?: Role;
}

interface LoginInput {
  email: string;
  password: string;
}

interface RefreshInput {
  refreshToken: string;
}

function getRefreshExpiryDate(): Date {
  const match = /^(\d+)([smhd])$/.exec(env.refreshTokenExpiresIn);
  const value = Number(match?.[1] ?? 7);
  const unit = (match?.[2] ?? "d") as "s" | "m" | "h" | "d";
  const multipliers = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };

  return new Date(Date.now() + value * multipliers[unit]);
}

async function issueTokens(user: { id: string; role: Role }) {
  const accessToken = signToken({ id: user.id, role: user.role });
  const refreshToken = signRefreshToken({ id: user.id, role: user.role });

  await RefreshToken.create({
    user: user.id,
    tokenHash: hashToken(refreshToken),
    expiresAt: getRefreshExpiryDate()
  });

  return {
    token: accessToken,
    accessToken,
    refreshToken
  };
}

export async function registerUser(input: RegisterInput) {
  const existing = await User.exists({ email: input.email, isDeleted: false });
  if (existing) {
    throw new HttpError(409, "Email is already registered");
  }

  const userCount = await User.countDocuments({ isDeleted: false });
  const role: Role = userCount === 0 ? "Admin" : input.role === "Admin" ? "Member" : input.role ?? "Member";

  const user = await User.create({
    name: input.name,
    email: input.email,
    password: await hashPassword(input.password),
    role
  });

  return { user, ...(await issueTokens({ id: user.id, role: user.role })) };
}

export async function loginUser(input: LoginInput) {
  const user = await User.findOne({ email: input.email, isDeleted: false }).select("+password");
  if (!user || !(await comparePassword(input.password, user.password))) {
    throw new HttpError(401, "Invalid email or password");
  }

  return { user, ...(await issueTokens({ id: user.id, role: user.role })) };
}

export async function refreshAccessToken(input: RefreshInput) {
  let payload;
  try {
    payload = verifyRefreshToken(input.refreshToken);
  } catch {
    throw new HttpError(401, "Invalid or expired refresh token");
  }
  const tokenHash = hashToken(input.refreshToken);

  const storedToken = await RefreshToken.findOne({
    tokenHash,
    user: payload.id,
    revokedAt: { $exists: false },
    expiresAt: { $gt: new Date() }
  });

  if (!storedToken) {
    throw new HttpError(401, "Invalid or expired refresh token");
  }

  const user = await User.findOne({ _id: payload.id, isDeleted: false });
  if (!user) {
    throw new HttpError(401, "Invalid refresh token user");
  }

  storedToken.set({ revokedAt: new Date() });
  await storedToken.save();

  return { user, ...(await issueTokens({ id: user.id, role: user.role })) };
}

export async function logout(input: RefreshInput) {
  await RefreshToken.findOneAndUpdate({ tokenHash: hashToken(input.refreshToken), revokedAt: { $exists: false } }, { revokedAt: new Date() });
}
