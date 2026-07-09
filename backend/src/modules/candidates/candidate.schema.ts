import { z } from "zod";

export const createCandidateSchema = z.object({
  fullName: z.string().min(2).max(255),
  email: z.string().email().optional(),
  resumeText: z.string().min(20),
});

export type CreateCandidateInput = z.infer<typeof createCandidateSchema>;
