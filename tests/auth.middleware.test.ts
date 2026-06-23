import express from "express";
import request from "supertest";
import { authenticate, authorize } from "../src/middleware/auth";
import { errorHandler } from "../src/middleware/error";
import { signToken } from "../src/utils/jwt";

function makeProtectedApp() {
  const app = express();
  app.get("/admin", authenticate, authorize("Admin"), (_req, res) => res.json({ ok: true }));
  app.use(errorHandler);
  return app;
}

describe("auth middleware", () => {
  it("rejects missing bearer tokens", async () => {
    const response = await request(makeProtectedApp()).get("/admin");

    expect(response.status).toBe(401);
  });

  it("enforces role-based access control", async () => {
    const token = signToken({ id: "507f1f77bcf86cd799439011", role: "Member" });
    const response = await request(makeProtectedApp()).get("/admin").set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(403);
  });

  it("allows matching roles", async () => {
    const token = signToken({ id: "507f1f77bcf86cd799439011", role: "Admin" });
    const response = await request(makeProtectedApp()).get("/admin").set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ ok: true });
  });
});
