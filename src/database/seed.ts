import { connectDatabase, disconnectDatabase } from "../config/database";
import { Project } from "../models/project.model";
import { Task } from "../models/task.model";
import { User } from "../models/user.model";
import { hashPassword } from "../utils/password";

async function seed(): Promise<void> {
  await connectDatabase();

  const admin = await User.findOneAndUpdate(
    { email: "moahmedrefat@gmail.com", isDeleted: false },
    {
      name: "Mohamed Refat",
      email: "moahmedrefat@gmail.com",
      password: await hashPassword("123456789mr"),
      role: "Admin",
      isDeleted: false,
      deletedAt: undefined
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const member = await User.findOneAndUpdate(
    { email: "Mohamed@gmail.com", isDeleted: false },
    {
      name: "Mohamed",
      email: "Mohamed@gmail.com",
      password: await hashPassword("Password123!"),
      role: "Member",
      isDeleted: false,
      deletedAt: undefined
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const project = await Project.findOneAndUpdate(
    { title: "Launch API", owner: member._id, isDeleted: false },
    {
      title: "Launch API",
      description: "Seed project for local testing",
      status: "Active",
      owner: member._id,
      isDeleted: false,
      deletedAt: undefined
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await Task.findOneAndUpdate(
    { title: "Create Postman collection", project: project._id, isDeleted: false },
    {
      title: "Create Postman collection",
      description: "Document the main API flows",
      status: "Pending",
      priority: "High",
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      project: project._id,
      createdBy: admin._id,
      isDeleted: false,
      deletedAt: undefined
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await disconnectDatabase();
  console.log("Seed data created");
}

seed().catch(async (error) => {
  console.error("Seed failed", error);
  await disconnectDatabase();
  process.exit(1);
});
