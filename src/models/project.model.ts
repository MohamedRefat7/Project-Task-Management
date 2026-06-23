import { Schema, model, Types, type HydratedDocument } from "mongoose";

export const projectStatuses = ["Active", "Completed", "Archived"] as const;
export type ProjectStatus = (typeof projectStatuses)[number];

export interface IProject {
  title: string;
  description?: string;
  status: ProjectStatus;
  owner: Types.ObjectId;
  isDeleted: boolean;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type ProjectDocument = HydratedDocument<IProject>;

const projectSchema = new Schema<IProject>(
  {
    title: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 2000 },
    status: { type: String, enum: projectStatuses, default: "Active" },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    isDeleted: { type: Boolean, default: false },
    deletedAt: Date
  },
  { timestamps: true }
);

projectSchema.index({ owner: 1, createdAt: -1 });
projectSchema.index({ status: 1 });
projectSchema.index({ isDeleted: 1 });

projectSchema.set("toJSON", {
  transform: (_doc, ret) => {
    const json = ret as unknown as Record<string, unknown>;
    delete json.__v;
    return ret;
  }
});

export const Project = model<IProject>("Project", projectSchema);
