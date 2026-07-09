// OpenAIProvider.ts
// Real AI provider. Talks to OpenAI's Chat Completions API and parses a
// structured JSON response. Kept fully isolated behind AIProvider so
// controllers/services never import OpenAI directly.

import { AIProvider, ResumeReviewInput, ResumeReviewOutput } from "./AIProvider";

export class OpenAIProvider implements AIProvider {
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model = "gpt-4o-mini") {
    this.apiKey = apiKey;
    this.model = model;
  }

  async generateResumeReview(input: ResumeReviewInput): Promise<ResumeReviewOutput> {
    const prompt = this.buildPrompt(input);

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          {
            role: "system",
            content:
              "You are a strict technical recruiter assistant. Always respond with valid JSON only, no prose.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.2,
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`OpenAI request failed: ${response.status} ${text}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content ?? "{}";

    let parsed: any;
    try {
      parsed = JSON.parse(content);
    } catch {
      throw new Error("Failed to parse OpenAI response as JSON");
    }

    return {
      roleFitScore: Number(parsed.roleFitScore) || 0,
      missingMandatorySkills: parsed.missingMandatorySkills || [],
      recommendedAssignmentComplexity: parsed.recommendedAssignmentComplexity || "medium",
      interviewerNotes: parsed.interviewerNotes || "",
      raw: data,
    };
  }

  private buildPrompt(input: ResumeReviewInput): string {
    return input.promptTemplate
      .replace("{{resumeText}}", input.resumeText)
      .replace("{{jobTitle}}", input.jobTitle)
      .replace("{{jobDescription}}", input.jobDescription)
      .replace("{{mandatorySkills}}", input.mandatorySkills.join(", "))
      .replace("{{niceToHaveSkills}}", input.niceToHaveSkills.join(", "));
  }
}
