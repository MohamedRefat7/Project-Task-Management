import { Router } from "express";
import { createProject, deleteProject, getProject, listProjects, updateProject } from "../controllers/project.controller";
import { authenticate } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { paginationValidators } from "../validators/common.validators";
import { createProjectValidator, projectIdParamValidator, updateProjectValidator } from "../validators/project.validators";
import { taskRouter } from "./task.routes";

export const projectRouter = Router();

projectRouter.use(authenticate);
projectRouter.post("/", createProjectValidator, validate, createProject);
projectRouter.get("/", paginationValidators(["title", "status", "createdAt", "updatedAt"]), validate, listProjects);
projectRouter.get("/:projectId", projectIdParamValidator, validate, getProject);
projectRouter.patch("/:projectId", updateProjectValidator, validate, updateProject);
projectRouter.delete("/:projectId", projectIdParamValidator, validate, deleteProject);
projectRouter.use("/:projectId/tasks", taskRouter);
