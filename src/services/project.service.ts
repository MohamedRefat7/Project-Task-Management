import { Types } from "mongoose";
import { Project, type ProjectStatus } from "../models/project.model";
import { Task } from "../models/task.model";
import type { JwtUser } from "../utils/jwt";
import { HttpError } from "../utils/errors";
import { buildPaginationMeta, parsePagination, type PaginationQuery } from "../types/pagination";

const projectSortFields = ["title", "status", "createdAt", "updatedAt"];

interface ProjectInput {
  title?: string;
  description?: string;
  status?: ProjectStatus;
}

function projectAccessFilter(user: JwtUser) {
  const activeFilter = { isDeleted: false };
  return user.role === "Admin" ? activeFilter : { ...activeFilter, owner: new Types.ObjectId(user.id) };
}

export async function createProject(input: ProjectInput, user: JwtUser) {
  return Project.create({
    title: input.title,
    description: input.description,
    status: input.status,
    owner: user.id
  });
}

export async function listProjects(query: PaginationQuery, user: JwtUser) {
  const pagination = parsePagination(query, projectSortFields);
  const filter = projectAccessFilter(user);
  const [items, total] = await Promise.all([
    Project.find(filter).populate("owner", "name email role").sort(pagination.sort).skip(pagination.skip).limit(pagination.limit),
    Project.countDocuments(filter)
  ]);

  return { items, meta: buildPaginationMeta(total, pagination.page, pagination.limit) };
}

export async function getAccessibleProject(projectId: string, user: JwtUser) {
  const project = await Project.findOne({ _id: projectId, ...projectAccessFilter(user) }).populate("owner", "name email role");
  if (!project) {
    throw new HttpError(404, "Project not found");
  }

  return project;
}

export async function updateProject(projectId: string, input: ProjectInput, user: JwtUser) {
  await getAccessibleProject(projectId, user);

  const project = await Project.findOneAndUpdate(
    { _id: projectId, isDeleted: false },
    {
      title: input.title,
      description: input.description,
      status: input.status
    },
    { new: true, runValidators: true }
  ).populate("owner", "name email role");

  if (!project) {
    throw new HttpError(404, "Project not found");
  }

  return project;
}

export async function deleteProject(projectId: string, user: JwtUser) {
  const project = await getAccessibleProject(projectId, user);
  const deletedAt = new Date();
  await Task.updateMany({ project: project._id, isDeleted: false }, { isDeleted: true, deletedAt });
  project.set({ isDeleted: true, deletedAt });
  await project.save();
}
