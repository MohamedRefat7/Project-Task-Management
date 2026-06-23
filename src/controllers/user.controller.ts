import type { NextFunction, Request, Response } from "express";
import type { Role } from "../models/user.model";
import type { PaginationQuery } from "../types/pagination";
import * as userService from "../services/user.service";

function param(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value;
}

export async function listUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await userService.listUsers(req.query as PaginationQuery);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await userService.getUserById(req.user!.id);
    res.json({ user });
  } catch (error) {
    next(error);
  }
}

export async function updateUserRole(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await userService.updateUserRole(param(req.params.id), req.body.role as Role);
    res.json({ user });
  } catch (error) {
    next(error);
  }
}

export async function deleteUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await userService.deleteUser(param(req.params.id), req.user!.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
