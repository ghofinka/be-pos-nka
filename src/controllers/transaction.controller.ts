import { Request, Response, NextFunction } from "express";
import { TransactionService } from "../services/transaction.service";

export class TransactionController {
  static async checkout(req: Request, res: Response, next: NextFunction) {
    try {
      const transaction = await TransactionService.checkout(req.body);
      res.status(201).json(transaction);
    } catch (error) {
      next(error);
    }
  }

  static async getHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const history = await TransactionService.getTransactionHistory();
      res.json(history);
    } catch (error) {
      next(error);
    }
  }

  static async getDetail(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const transaction = await TransactionService.getTransactionDetail(id);
      res.json(transaction);
    } catch (error) {
      next(error);
    }
  }
}
