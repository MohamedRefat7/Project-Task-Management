import { Schema, model, Types, type HydratedDocument } from "mongoose";

export const taskStatuses = ["Pending", "In Progress", "Done"] as const;
export const taskPriorities = ["Low", "Medium", "High"] as const;

export type TaskStatus = (typeof taskStatuses)[number];
export type TaskPriority = (typeof taskPriorities)[number];

export interface ITask {
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: Date;
  project: Types.ObjectId;
  createdBy: Types.ObjectId;
  isDeleted: boolean;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type TaskDocument = HydratedDocument<ITask>;

const taskSchema = new Schema<ITask>(
  {
    title: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 2000 },
    status: { type: String, enum: taskStatuses, default: "Pending" },
    priority: { type: String, enum: taskPriorities, default: "Medium" },
    dueDate: Date,
    project: { type: Schema.Types.ObjectId, ref: "Project", required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    isDeleted: { type: Boolean, default: false },
    deletedAt: Date
  },
  { timestamps: true }
);

taskSchema.index({ project: 1, createdAt: -1 });
taskSchema.index({ status: 1, priority: 1 });
taskSchema.index({ isDeleted: 1 });

taskSchema.set("toJSON", {
  transform: (_doc, ret) => {
    const json = ret as unknown as Record<string, unknown>;
    delete json.__v;
    return ret;
  }
});

export const Task = model<ITask>("Task", taskSchema);
