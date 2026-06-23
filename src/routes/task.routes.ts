import { Router } from "express";
import { createTask, deleteTask, getTask, listTasks, updateTask } from "../controllers/task.controller";
import { authenticate } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { paginationValidators } from "../validators/common.validators";
import { createTaskValidator, projectTaskParamsValidator, taskListFilterValidator, updateTaskValidator } from "../validators/task.validators";

export const taskRouter = Router({ mergeParams: true });

taskRouter.use(authenticate);
taskRouter.post("/", createTaskValidator, validate, createTask);
taskRouter.get(
  "/",
  [...paginationValidators(["title", "status", "priority", "dueDate", "createdAt", "updatedAt"]), ...taskListFilterValidator],
  validate,
  listTasks
);
taskRouter.get("/:taskId", projectTaskParamsValidator, validate, getTask);
taskRouter.patch("/:taskId", updateTaskValidator, validate, updateTask);
taskRouter.delete("/:taskId", projectTaskParamsValidator, validate, deleteTask);
