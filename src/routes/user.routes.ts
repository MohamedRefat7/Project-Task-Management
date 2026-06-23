import { Router } from "express";
import { deleteUser, getMe, listUsers, updateUserRole } from "../controllers/user.controller";
import { authenticate, authorize } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { paginationValidators } from "../validators/common.validators";
import { mongoIdParamValidator, updateRoleValidator } from "../validators/user.validators";

export const userRouter = Router();

userRouter.use(authenticate);
userRouter.get("/me", getMe);
userRouter.get("/", authorize("Admin"), paginationValidators(["name", "email", "role", "createdAt", "updatedAt"]), validate, listUsers);
userRouter.patch("/:id/role", authorize("Admin"), updateRoleValidator, validate, updateUserRole);
userRouter.delete("/:id", authorize("Admin"), mongoIdParamValidator, validate, deleteUser);
