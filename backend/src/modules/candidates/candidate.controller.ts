import { Request, Response } from "express";
import { CandidateService } from "./candidate.service";

const candidateService = new CandidateService();

export class CandidateController {
  static async create(req: Request, res: Response) {
    const candidate = await candidateService.create(req.body);
    res.status(201).json({ data: candidate });
  }

  static async list(_req: Request, res: Response) {
    const candidates = await candidateService.list();
    res.json({ data: candidates });
  }

  static async getById(req: Request, res: Response) {
    const candidate = await candidateService.getById(req.params.id);
    res.json({ data: candidate });
  }
}
