import { Router } from "express";
import { CandidateController } from "./candidate.controller";
import { validateBody } from "../../middleware/validate";
import { createCandidateSchema } from "./candidate.schema";
import { asyncHandler } from "../../utils/asyncHandler";

const router = Router();

router.post("/", validateBody(createCandidateSchema), asyncHandler(CandidateController.create));
router.get("/", asyncHandler(CandidateController.list));
router.get("/:id", asyncHandler(CandidateController.getById));

export default router;
