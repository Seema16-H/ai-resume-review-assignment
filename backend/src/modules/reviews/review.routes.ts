import { Router } from "express";
import { ReviewController } from "./review.controller";
import { validateBody } from "../../middleware/validate";
import { createReviewRequestSchema } from "./review.schema";
import { asyncHandler } from "../../utils/asyncHandler";

const router = Router();

router.post("/", validateBody(createReviewRequestSchema), asyncHandler(ReviewController.trigger));
router.get("/history", asyncHandler(ReviewController.history));
router.get("/:id", asyncHandler(ReviewController.getResult));

export default router;
