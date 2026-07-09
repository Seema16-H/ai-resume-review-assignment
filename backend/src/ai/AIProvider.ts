// AIProvider.ts
// Replaceable AI provider interface. Any provider (OpenAI, Anthropic, Mock, etc.)
// must implement this contract so the rest of the app never depends on a
// specific vendor SDK directly (isolation requirement from the assignment).

export interface ResumeReviewInput {
  resumeText: string;
  jobTitle: string;
  jobDescription: string;
  mandatorySkills: string[];
  niceToHaveSkills: string[];
  promptTemplate: string;
}

export interface ResumeReviewOutput {
  roleFitScore: number; // 0-100
  missingMandatorySkills: string[];
  recommendedAssignmentComplexity: "low" | "medium" | "high";
  interviewerNotes: string;
  raw: unknown; // raw response stored for audit/debugging
}

export interface AIProvider {
  generateResumeReview(input: ResumeReviewInput): Promise<ResumeReviewOutput>;
}
