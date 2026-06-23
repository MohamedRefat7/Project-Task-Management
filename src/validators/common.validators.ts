import { query } from "express-validator";

export function paginationValidators(allowedSortFields: string[]) {
  return [
    query("page").optional().isInt({ min: 1 }).withMessage("page must be a positive integer"),
    query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("limit must be between 1 and 100"),
    query("sortBy").optional().isIn(allowedSortFields).withMessage(`sortBy must be one of: ${allowedSortFields.join(", ")}`),
    query("sortOrder").optional().isIn(["asc", "desc"]).withMessage("sortOrder must be asc or desc")
  ];
}
