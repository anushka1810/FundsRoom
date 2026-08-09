import { Request, Response, NextFunction } from 'express';
import { ChallansService } from './challans.service';
import { sendSuccess } from '../../common/utils/response';
import { ChallanStatus } from '@prisma/client';

export class ChallansController {
  private service: ChallansService;

  constructor() {
    this.service = new ChallansService();
  }

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.createChallan(req.body, req.user!.userId);
      return sendSuccess(res, data, 201);
    } catch (error) {
      next(error);
    }
  };

  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const status = req.query.status as ChallanStatus | undefined;
      const customerId = req.query.customerId as string | undefined;

      const data = await this.service.getChallans(page, limit, status, customerId);
      return sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.getChallanById(req.params.id as string);
      return sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  };

  confirm = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.confirmChallan(req.params.id as string, req.user!.userId);
      return sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  };

  cancel = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.cancelChallan(req.params.id as string, req.user!.userId);
      return sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  };
}
