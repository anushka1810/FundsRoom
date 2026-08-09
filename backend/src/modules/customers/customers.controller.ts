import { Request, Response, NextFunction } from 'express';
import { CustomersService } from './customers.service';
import { sendSuccess } from '../../common/utils/response';
import { CustomerStatus } from '@prisma/client';

export class CustomersController {
  private service: CustomersService;

  constructor() {
    this.service = new CustomersService();
  }

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.createCustomer(req.body, req.user!.userId);
      return sendSuccess(res, data, 201);
    } catch (error) {
      next(error);
    }
  };

  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const search = req.query.search as string | undefined;
      const status = req.query.status as CustomerStatus | undefined;

      const data = await this.service.getCustomers(page, limit, search, status);
      return sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.getCustomerById(req.params.id as string);
      return sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.updateCustomer(req.params.id as string, req.body);
      return sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  };

  addNote = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.addNoteToCustomer(
        req.params.id as string,
        req.body.note,
        req.user!.userId
      );
      return sendSuccess(res, data, 201);
    } catch (error) {
      next(error);
    }
  };
}
