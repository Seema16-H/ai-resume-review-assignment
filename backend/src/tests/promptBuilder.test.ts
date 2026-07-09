import { OpenAIProvider } from "../ai/OpenAIProvider";

// buildPrompt is private, so we test it indirectly through a small
// reflection trick - acceptable for a unit test of internal string building.
describe("OpenAIProvider prompt builder", () => {
  it("substitutes all placeholders correctly", () => {
    const provider = new OpenAIProvider("fake-key");
    const buildPrompt = (provider as any).buildPrompt.bind(provider);

    const prompt = buildPrompt({
      resumeText: "5 years Node.js experience",
      jobTitle: "Full-Stack Developer",
      jobDescription: "Build scalable APIs",
      mandatorySkills: ["Node.js", "React"],
      niceToHaveSkills: ["Docker"],
      promptTemplate:
        "Job: {{jobTitle}} - {{jobDescription}}. Mandatory: {{mandatorySkills}}. Nice: {{niceToHaveSkills}}. Resume: {{resumeText}}",
    });

    expect(prompt).toContain("Full-Stack Developer");
    expect(prompt).toContain("Build scalable APIs");
    expect(prompt).toContain("Node.js, React");
    expect(prompt).toContain("Docker");
    expect(prompt).toContain("5 years Node.js experience");
    expect(prompt).not.toContain("{{");
  });
});
