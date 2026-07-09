import { Router } from "express";
import { JobController } from "./job.controller";
import { validateBody } from "../../middleware/validate";
import { createJobSchema } from "./job.schema";
import { asyncHandler } from "../../utils/asyncHandler";

const router = Router();

router.post("/", validateBody(createJobSchema), asyncHandler(JobController.create));
router.get("/", asyncHandler(JobController.list));
router.get("/:id", asyncHandler(JobController.getById));

export default router;
