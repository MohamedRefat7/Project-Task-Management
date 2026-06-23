import { User, type Role } from "../models/user.model";
import { buildPaginationMeta, parsePagination, type PaginationQuery } from "../types/pagination";
import { HttpError } from "../utils/errors";

const userSortFields = ["name", "email", "role", "createdAt", "updatedAt"];

export async function listUsers(query: PaginationQuery) {
  const pagination = parsePagination(query, userSortFields);
  const [items, total] = await Promise.all([
    User.find({ isDeleted: false }).sort(pagination.sort).skip(pagination.skip).limit(pagination.limit),
    User.countDocuments({ isDeleted: false })
  ]);

  return { items, meta: buildPaginationMeta(total, pagination.page, pagination.limit) };
}

export async function getUserById(id: string) {
  const user = await User.findOne({ _id: id, isDeleted: false });
  if (!user) {
    throw new HttpError(404, "User not found");
  }

  return user;
}

export async function updateUserRole(id: string, role: Role) {
  const user = await User.findOneAndUpdate({ _id: id, isDeleted: false }, { role }, { new: true });
  if (!user) {
    throw new HttpError(404, "User not found");
  }

  return user;
}

export async function deleteUser(id: string, currentUserId: string) {
  if (id === currentUserId) {
    throw new HttpError(400, "Admins cannot delete their own account");
  }

  const deleted = await User.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date() },
    { new: true }
  );
  if (!deleted) {
    throw new HttpError(404, "User not found");
  }
}
