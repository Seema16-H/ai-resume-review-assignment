import { z } from "zod";

export const createJobSchema = z.object({
  title: z.string().min(2).max(255),
  description: z.string().min(10),
  mandatorySkills: z.array(z.string().min(1)).min(1),
  niceToHaveSkills: z.array(z.string()).default([]),
});

export type CreateJobInput = z.infer<typeof createJobSchema>;
