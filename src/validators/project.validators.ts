import { body, param } from "express-validator";
import { projectStatuses } from "../models/project.model";

export const projectIdParamValidator = [param("projectId").isMongoId().withMessage("projectId must be a valid MongoDB ObjectId")];

export const createProjectValidator = [
  body("title").isString().trim().isLength({ min: 2, max: 120 }),
  body("description").optional().isString().trim().isLength({ max: 2000 }),
  body("status").optional().isIn(projectStatuses)
];

export const updateProjectValidator = [
  ...projectIdParamValidator,
  body("title").optional().isString().trim().isLength({ min: 2, max: 120 }),
  body("description").optional().isString().trim().isLength({ max: 2000 }),
  body("status").optional().isIn(projectStatuses)
];
