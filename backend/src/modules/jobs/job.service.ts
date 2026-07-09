import { pool } from "../../config/db";
import { NotFoundError } from "../../utils/errors";
import { logAudit } from "../../utils/audit";
import { CreateJobInput } from "./job.schema";

export interface JobDescription {
  id: string;
  title: string;
  description: string;
  mandatory_skills: string[];
  nice_to_have_skills: string[];
  created_at: string;
  updated_at: string;
}

export class JobService {
  async create(input: CreateJobInput): Promise<JobDescription> {
    const { rows } = await pool.query(
      `INSERT INTO job_descriptions (title, description, mandatory_skills, nice_to_have_skills)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [input.title, input.description, input.mandatorySkills, input.niceToHaveSkills]
    );

    const job = rows[0];
    await logAudit("job_created", "job_description", job.id, { title: job.title });
    return job;
  }

  async list(): Promise<JobDescription[]> {
    const { rows } = await pool.query(
      `SELECT * FROM job_descriptions ORDER BY created_at DESC`
    );
    return rows;
  }

  async getById(id: string): Promise<JobDescription> {
    const { rows } = await pool.query(`SELECT * FROM job_descriptions WHERE id = $1`, [id]);
    if (rows.length === 0) throw new NotFoundError("Job description", id);
    return rows[0];
  }
}
