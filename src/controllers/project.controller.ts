import type { NextFunction, Request, Response } from "express";
import type { PaginationQuery } from "../types/pagination";
import * as projectService from "../services/project.service";

function param(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value;
}

export async function createProject(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const project = await projectService.createProject(req.body, req.user!);
    res.status(201).json({ project });
  } catch (error) {
    next(error);
  }
}

export async function listProjects(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await projectService.listProjects(req.query as PaginationQuery, req.user!);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getProject(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const project = await projectService.getAccessibleProject(param(req.params.projectId), req.user!);
    res.json({ project });
  } catch (error) {
    next(error);
  }
}

export async function updateProject(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const project = await projectService.updateProject(param(req.params.projectId), req.body, req.user!);
    res.json({ project });
  } catch (error) {
    next(error);
  }
}

export async function deleteProject(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await projectService.deleteProject(param(req.params.projectId), req.user!);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
