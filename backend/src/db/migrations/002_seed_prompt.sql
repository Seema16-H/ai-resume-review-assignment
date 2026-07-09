-- 002_seed_prompt.sql
-- Default versioned prompt template used by the AI provider.
-- Placeholders {{resumeText}}, {{jobTitle}}, {{jobDescription}},
-- {{mandatorySkills}}, {{niceToHaveSkills}} are substituted at call time.

INSERT INTO prompts (name, version, template, is_active)
VALUES (
  'resume_review',
  1,
  'You are reviewing a candidate resume against a job description.

Job Title: {{jobTitle}}
Job Description: {{jobDescription}}
Mandatory Skills: {{mandatorySkills}}
Nice to have Skills: {{niceToHaveSkills}}

Resume:
{{resumeText}}

Respond ONLY with valid JSON in this exact shape:
{
  "roleFitScore": <integer 0-100>,
  "missingMandatorySkills": [<strings>],
  "recommendedAssignmentComplexity": "low" | "medium" | "high",
  "interviewerNotes": "<short paragraph>"
}',
  true
)
ON CONFLICT (name, version) DO NOTHING;
