import request from "supertest";
import { createApp } from "../app";

const app = createApp();

describe("GET /health", () => {
  it("returns status ok", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });
});

describe("POST /api/jobs - validation", () => {
  it("rejects a job with no mandatory skills", async () => {
    const res = await request(app).post("/api/jobs").send({
      title: "Backend Developer",
      description: "Build APIs for our platform",
      mandatorySkills: [],
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });
});
