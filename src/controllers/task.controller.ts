import type { NextFunction, Request, Response } from "express";
import * as taskService from "../services/task.service";

function param(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value;
}

export async function createTask(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const task = await taskService.createTask(param(req.params.projectId), req.body, req.user!);
    res.status(201).json({ task });
  } catch (error) {
    next(error);
  }
}

export async function listTasks(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await taskService.listProjectTasks(param(req.params.projectId), req.query, req.user!);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getTask(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const task = await taskService.getProjectTask(param(req.params.projectId), param(req.params.taskId), req.user!);
    res.json({ task });
  } catch (error) {
    next(error);
  }
}

export async function updateTask(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const task = await taskService.updateTask(param(req.params.projectId), param(req.params.taskId), req.body, req.user!);
    res.json({ task });
  } catch (error) {
    next(error);
  }
}

export async function deleteTask(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await taskService.deleteTask(param(req.params.projectId), param(req.params.taskId), req.user!);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
