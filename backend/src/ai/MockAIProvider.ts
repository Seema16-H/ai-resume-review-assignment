// MockProvider.ts
// Deterministic mock so the app is fully testable and demoable without a
// real OpenAI key. Logic: simple keyword matching against mandatory skills
// so the output is reproducible and easy to reason about in tests.

import { AIProvider, ResumeReviewInput, ResumeReviewOutput } from "./AIProvider";

export class MockAIProvider implements AIProvider {
  async generateResumeReview(input: ResumeReviewInput): Promise<ResumeReviewOutput> {
    const resumeLower = input.resumeText.toLowerCase();

    const missingMandatorySkills = input.mandatorySkills.filter(
      (skill) => !resumeLower.includes(skill.toLowerCase())
    );

    const matchedCount = input.mandatorySkills.length - missingMandatorySkills.length;
    const totalMandatory = Math.max(input.mandatorySkills.length, 1);
    const roleFitScore = Math.round((matchedCount / totalMandatory) * 100);

    let recommendedAssignmentComplexity: "low" | "medium" | "high" = "medium";
    if (roleFitScore >= 80) recommendedAssignmentComplexity = "high";
    else if (roleFitScore < 40) recommendedAssignmentComplexity = "low";

    const interviewerNotes =
      missingMandatorySkills.length === 0
        ? `Candidate covers all mandatory skills for ${input.jobTitle}. Proceed with a standard-depth technical round.`
        : `Candidate is missing: ${missingMandatorySkills.join(", ")}. Probe these areas directly in the interview.`;

    return {
      roleFitScore,
      missingMandatorySkills,
      recommendedAssignmentComplexity,
      interviewerNotes,
      raw: {
        provider: "mock",
        note: "Deterministic mock response - no external API call made.",
        matchedCount,
        totalMandatory,
      },
    };
  }
}
