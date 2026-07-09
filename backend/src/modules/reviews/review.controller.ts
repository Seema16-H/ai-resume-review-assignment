import { Request, Response } from "express";
import { ReviewService } from "./review.service";

const reviewService = new ReviewService();

export class ReviewController {
  static async trigger(req: Request, res: Response) {
    const result = await reviewService.triggerReview(req.body);
    res.status(201).json({ data: result });
  }

  static async getResult(req: Request, res: Response) {
    const result = await reviewService.getResult(req.params.id);
    res.json({ data: result });
  }

  static async history(_req: Request, res: Response) {
    const history = await reviewService.listHistory();
    res.json({ data: history });
  }
}
