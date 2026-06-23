import request from "supertest";
import { createApp } from "../src/app";

const app = createApp();

describe("app", () => {
  it("responds to health checks", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
  });

  it("returns validation errors before hitting controllers", async () => {
    const response = await request(app).post("/api/auth/register").send({
      name: "A",
      email: "not-an-email",
      password: "short"
    });

    expect(response.status).toBe(422);
    expect(response.body.message).toBe("Validation failed");
    expect(response.body.errors.length).toBeGreaterThan(0);
  });

  it("validates refresh-token requests", async () => {
    const response = await request(app).post("/api/auth/refresh-token").send({});

    expect(response.status).toBe(422);
    expect(response.body.message).toBe("Validation failed");
  });

  it("rejects oversized JSON payloads", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: "admin@example.com", password: "x".repeat(120_000) });

    expect(response.status).toBe(413);
  });
});
