import express from "express";
import cors from "cors";
import helmet from "helmet";
import jobRoutes from "./modules/jobs/job.routes";
import candidateRoutes from "./modules/candidates/candidate.routes";
import reviewRoutes from "./modules/reviews/review.routes";
import { errorHandler } from "./middleware/errorHandler";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: "2mb" }));

  app.get("/health", (_req, res) => res.json({ status: "ok" }));

  app.use("/api/jobs", jobRoutes);
  app.use("/api/candidates", candidateRoutes);
  app.use("/api/reviews", reviewRoutes);

  // 404 handler for unknown routes
  app.use((req, res) => {
    res.status(404).json({ error: { code: "NOT_FOUND", message: `Route ${req.originalUrl} not found` } });
  });

  // Centralized error handler must be registered last
  app.use(errorHandler);

  return app;
}
