import { Request, Response } from "express";
import { JobService } from "./job.service";

const jobService = new JobService();

export class JobController {
  static async create(req: Request, res: Response) {
    const job = await jobService.create(req.body);
    res.status(201).json({ data: job });
  }

  static async list(_req: Request, res: Response) {
    const jobs = await jobService.list();
    res.json({ data: jobs });
  }

  static async getById(req: Request, res: Response) {
    const job = await jobService.getById(req.params.id);
    res.json({ data: job });
  }
}
