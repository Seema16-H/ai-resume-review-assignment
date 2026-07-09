import { pool } from "../../config/db";
import { NotFoundError } from "../../utils/errors";
import { logAudit } from "../../utils/audit";
import { CreateCandidateInput } from "./candidate.schema";

export interface Candidate {
  id: string;
  full_name: string;
  email: string | null;
  resume_text: string;
  created_at: string;
}

export class CandidateService {
  async create(input: CreateCandidateInput): Promise<Candidate> {
    const { rows } = await pool.query(
      `INSERT INTO candidates (full_name, email, resume_text)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [input.fullName, input.email ?? null, input.resumeText]
    );
    const candidate = rows[0];
    await logAudit("candidate_created", "candidate", candidate.id, { fullName: candidate.full_name });
    return candidate;
  }

  async list(): Promise<Candidate[]> {
    const { rows } = await pool.query(`SELECT * FROM candidates ORDER BY created_at DESC`);
    return rows;
  }

  async getById(id: string): Promise<Candidate> {
    const { rows } = await pool.query(`SELECT * FROM candidates WHERE id = $1`, [id]);
    if (rows.length === 0) throw new NotFoundError("Candidate", id);
    return rows[0];
  }
}
