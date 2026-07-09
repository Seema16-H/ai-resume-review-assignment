import { pool } from "../../config/db";
import { NotFoundError, ExternalServiceError } from "../../utils/errors";
import { logAudit } from "../../utils/audit";
import { getAIProvider } from "../../ai";
import { CreateReviewRequestInput } from "./review.schema";

export class ReviewService {
  // AI provider is resolved once per service instance. Controllers never
  // touch this - all AI/OpenAI interaction is isolated to this layer.
  private aiProvider = getAIProvider();

  async triggerReview(input: CreateReviewRequestInput) {
    const candidateRes = await pool.query(`SELECT * FROM candidates WHERE id = $1`, [
      input.candidateId,
    ]);
    if (candidateRes.rows.length === 0) throw new NotFoundError("Candidate", input.candidateId);
    const candidate = candidateRes.rows[0];

    const jobRes = await pool.query(`SELECT * FROM job_descriptions WHERE id = $1`, [
      input.jobDescriptionId,
    ]);
    if (jobRes.rows.length === 0) throw new NotFoundError("Job description", input.jobDescriptionId);
    const job = jobRes.rows[0];

    const promptRes = await pool.query(
      `SELECT * FROM prompts WHERE name = 'resume_review' AND is_active = true
       ORDER BY version DESC LIMIT 1`
    );
    if (promptRes.rows.length === 0) {
      throw new ExternalServiceError("No active resume_review prompt configured");
    }
    const prompt = promptRes.rows[0];

    const requestRes = await pool.query(
      `INSERT INTO review_requests (candidate_id, job_description_id, prompt_id, status)
       VALUES ($1, $2, $3, 'pending')
       RETURNING *`,
      [candidate.id, job.id, prompt.id]
    );
    const reviewRequest = requestRes.rows[0];
    await logAudit("review_requested", "review_request", reviewRequest.id, {
      candidateId: candidate.id,
      jobId: job.id,
    });

    try {
      const aiResult = await this.aiProvider.generateResumeReview({
        resumeText: candidate.resume_text,
        jobTitle: job.title,
        jobDescription: job.description,
        mandatorySkills: job.mandatory_skills,
        niceToHaveSkills: job.nice_to_have_skills,
        promptTemplate: prompt.template,
      });

      const reviewRes = await pool.query(
        `INSERT INTO ai_reviews
          (review_request_id, role_fit_score, missing_mandatory_skills,
           recommended_assignment_complexity, interviewer_notes, raw_ai_response)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [
          reviewRequest.id,
          aiResult.roleFitScore,
          aiResult.missingMandatorySkills,
          aiResult.recommendedAssignmentComplexity,
          aiResult.interviewerNotes,
          aiResult.raw,
        ]
      );

      await pool.query(`UPDATE review_requests SET status = 'completed' WHERE id = $1`, [
        reviewRequest.id,
      ]);
      await logAudit("review_completed", "review_request", reviewRequest.id, {
        roleFitScore: aiResult.roleFitScore,
      });

      return { reviewRequest: { ...reviewRequest, status: "completed" }, review: reviewRes.rows[0] };
    } catch (err) {
      await pool.query(`UPDATE review_requests SET status = 'failed' WHERE id = $1`, [
        reviewRequest.id,
      ]);
      await logAudit("review_failed", "review_request", reviewRequest.id, {
        error: (err as Error).message,
      });
      throw new ExternalServiceError(`AI review generation failed: ${(err as Error).message}`);
    }
  }

  async getResult(reviewRequestId: string) {
    const requestRes = await pool.query(`SELECT * FROM review_requests WHERE id = $1`, [
      reviewRequestId,
    ]);
    if (requestRes.rows.length === 0) throw new NotFoundError("Review request", reviewRequestId);

    const reviewRes = await pool.query(
      `SELECT * FROM ai_reviews WHERE review_request_id = $1 ORDER BY created_at DESC LIMIT 1`,
      [reviewRequestId]
    );

    return { reviewRequest: requestRes.rows[0], review: reviewRes.rows[0] ?? null };
  }

  async listHistory() {
    const { rows } = await pool.query(
      `SELECT rr.id as review_request_id, rr.status, rr.created_at,
              c.full_name as candidate_name, jd.title as job_title,
              ar.role_fit_score, ar.recommended_assignment_complexity
       FROM review_requests rr
       JOIN candidates c ON c.id = rr.candidate_id
       JOIN job_descriptions jd ON jd.id = rr.job_description_id
       LEFT JOIN ai_reviews ar ON ar.review_request_id = rr.id
       ORDER BY rr.created_at DESC`
    );
    return rows;
  }
}
