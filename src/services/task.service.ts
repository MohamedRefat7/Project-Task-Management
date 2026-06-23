import { Types } from "mongoose";
import { Project } from "../models/project.model";
import { Task, type TaskPriority, type TaskStatus } from "../models/task.model";
import type { JwtUser } from "../utils/jwt";
import { HttpError } from "../utils/errors";
import { buildPaginationMeta, parsePagination, type PaginationQuery } from "../types/pagination";

const taskSortFields = ["title", "status", "priority", "dueDate", "createdAt", "updatedAt"];

interface TaskInput {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: Date | null;
}

interface TaskListQuery extends PaginationQuery {
  status?: string;
  priority?: string;
}

async function ensureProjectAccess(projectId: string, user: JwtUser) {
  const filter =
    user.role === "Admin"
      ? { _id: projectId, isDeleted: false }
      : { _id: projectId, owner: new Types.ObjectId(user.id), isDeleted: false };
  const project = await Project.findOne(filter);
  if (!project) {
    throw new HttpError(404, "Project not found");
  }

  return project;
}

export async function createTask(projectId: string, input: TaskInput, user: JwtUser) {
  await ensureProjectAccess(projectId, user);

  return Task.create({
    title: input.title,
    description: input.description,
    status: input.status,
    priority: input.priority,
    dueDate: input.dueDate ?? undefined,
    project: projectId,
    createdBy: user.id
  });
}

export async function listProjectTasks(projectId: string, query: TaskListQuery, user: JwtUser) {
  await ensureProjectAccess(projectId, user);

  const pagination = parsePagination(query, taskSortFields);
  const filter: Record<string, unknown> = { project: new Types.ObjectId(projectId), isDeleted: false };

  if (query.status) {
    filter.status = query.status;
  }

  if (query.priority) {
    filter.priority = query.priority;
  }

  const [items, total] = await Promise.all([
    Task.find(filter)
      .populate("project", "title status")
      .populate("createdBy", "name email role")
      .sort(pagination.sort)
      .skip(pagination.skip)
      .limit(pagination.limit),
    Task.countDocuments(filter)
  ]);

  return { items, meta: buildPaginationMeta(total, pagination.page, pagination.limit) };
}

export async function getProjectTask(projectId: string, taskId: string, user: JwtUser) {
  await ensureProjectAccess(projectId, user);

  const task = await Task.findOne({ _id: taskId, project: projectId, isDeleted: false })
    .populate("project", "title status")
    .populate("createdBy", "name email role");

  if (!task) {
    throw new HttpError(404, "Task not found");
  }

  return task;
}

export async function updateTask(projectId: string, taskId: string, input: TaskInput, user: JwtUser) {
  await getProjectTask(projectId, taskId, user);

  const task = await Task.findOneAndUpdate(
    { _id: taskId, project: projectId, isDeleted: false },
    {
      title: input.title,
      description: input.description,
      status: input.status,
      priority: input.priority,
      dueDate: input.dueDate
    },
    { new: true, runValidators: true }
  )
    .populate("project", "title status")
    .populate("createdBy", "name email role");

  if (!task) {
    throw new HttpError(404, "Task not found");
  }

  return task;
}

export async function deleteTask(projectId: string, taskId: string, user: JwtUser) {
  const task = await getProjectTask(projectId, taskId, user);
  task.set({ isDeleted: true, deletedAt: new Date() });
  await task.save();
}
