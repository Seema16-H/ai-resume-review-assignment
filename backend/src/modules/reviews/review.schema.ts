import { z } from "zod";

export const createReviewRequestSchema = z.object({
  candidateId: z.string().uuid(),
  jobDescriptionId: z.string().uuid(),
});

export type CreateReviewRequestInput = z.infer<typeof createReviewRequestSchema>;
