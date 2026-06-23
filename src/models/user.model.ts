import { Schema, model, type HydratedDocument } from "mongoose";

export const roles = ["Admin", "Member"] as const;
export type Role = (typeof roles)[number];

export interface IUser {
  name: string;
  email: string;
  password: string;
  role: Role;
  isDeleted: boolean;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type UserDocument = HydratedDocument<IUser>;

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: roles, default: "Member" },
    isDeleted: { type: Boolean, default: false },
    deletedAt: Date
  },
  { timestamps: true }
);

userSchema.index({ email: 1 }, { unique: true, partialFilterExpression: { isDeleted: false } });
userSchema.index({ isDeleted: 1 });

userSchema.set("toJSON", {
  transform: (_doc, ret) => {
    const json = ret as unknown as Record<string, unknown>;
    delete json.password;
    delete json.__v;
    return ret;
  }
});

export const User = model<IUser>("User", userSchema);
