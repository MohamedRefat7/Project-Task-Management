import { body, param, query } from "express-validator";
import { taskPriorities, taskStatuses } from "../models/task.model";

export const taskIdParamValidator = [param("taskId").isMongoId().withMessage("taskId must be a valid MongoDB ObjectId")];
export const projectTaskParamsValidator = [
  param("projectId").isMongoId().withMessage("projectId must be a valid MongoDB ObjectId"),
  param("taskId").isMongoId().withMessage("taskId must be a valid MongoDB ObjectId")
];

export const createTaskValidator = [
  param("projectId").isMongoId().withMessage("projectId must be a valid MongoDB ObjectId"),
  body("title").isString().trim().isLength({ min: 2, max: 120 }),
  body("description").optional().isString().trim().isLength({ max: 2000 }),
  body("status").optional().isIn(taskStatuses),
  body("priority").optional().isIn(taskPriorities),
  body("dueDate").optional().isISO8601().toDate()
];

export const updateTaskValidator = [
  ...projectTaskParamsValidator,
  body("title").optional().isString().trim().isLength({ min: 2, max: 120 }),
  body("description").optional().isString().trim().isLength({ max: 2000 }),
  body("status").optional().isIn(taskStatuses),
  body("priority").optional().isIn(taskPriorities),
  body("dueDate").optional({ nullable: true }).isISO8601().toDate()
];

export const taskListFilterValidator = [
  param("projectId").isMongoId().withMessage("projectId must be a valid MongoDB ObjectId"),
  query("status").optional().isIn(taskStatuses),
  query("priority").optional().isIn(taskPriorities),
];
