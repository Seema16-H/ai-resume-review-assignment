import { MockAIProvider } from "../ai/MockAIProvider";

describe("MockAIProvider.generateResumeReview", () => {
  const provider = new MockAIProvider();

  it("returns 100 role fit score when all mandatory skills are present", async () => {
    const result = await provider.generateResumeReview({
      resumeText: "Experienced in Node.js, React and PostgreSQL.",
      jobTitle: "Full-Stack Developer",
      jobDescription: "Build web apps",
      mandatorySkills: ["Node.js", "React", "PostgreSQL"],
      niceToHaveSkills: [],
      promptTemplate: "",
    });

    expect(result.roleFitScore).toBe(100);
    expect(result.missingMandatorySkills).toHaveLength(0);
    expect(result.recommendedAssignmentComplexity).toBe("high");
  });

  it("flags missing mandatory skills and lowers the score", async () => {
    const result = await provider.generateResumeReview({
      resumeText: "Experienced in Java and Spring Boot only.",
      jobTitle: "Full-Stack Developer",
      jobDescription: "Build web apps",
      mandatorySkills: ["Node.js", "React", "PostgreSQL"],
      niceToHaveSkills: [],
      promptTemplate: "",
    });

    expect(result.missingMandatorySkills).toEqual(
      expect.arrayContaining(["Node.js", "React", "PostgreSQL"])
    );
    expect(result.roleFitScore).toBe(0);
    expect(result.recommendedAssignmentComplexity).toBe("low");
  });
});
