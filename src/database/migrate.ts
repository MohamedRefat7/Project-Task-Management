import { connectDatabase, disconnectDatabase } from "../config/database";
import { Project } from "../models/project.model";
import { RefreshToken } from "../models/refresh-token.model";
import { Task } from "../models/task.model";
import { User } from "../models/user.model";

async function migrate(): Promise<void> {
  await connectDatabase();

  await Promise.all([User.syncIndexes(), Project.syncIndexes(), Task.syncIndexes(), RefreshToken.syncIndexes()]);

  await disconnectDatabase();
  console.log("Database indexes synchronized");
}

migrate().catch(async (error) => {
  console.error("Migration failed", error);
  await disconnectDatabase();
  process.exit(1);
});
