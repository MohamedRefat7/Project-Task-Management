import { body, param } from "express-validator";

export const mongoIdParamValidator = [param("id").isMongoId().withMessage("id must be a valid MongoDB ObjectId")];

export const updateRoleValidator = [
  ...mongoIdParamValidator,
  body("role").isIn(["Admin", "Member"]).withMessage("role must be Admin or Member")
];
