import { Request, Response, NextFunction } from 'express';
import { ProductsService } from './products.service';
import { sendSuccess } from '../../common/utils/response';

export class ProductsController {
  private service: ProductsService;

  constructor() {
    this.service = new ProductsService();
  }

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.createProduct(req.body);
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
      const lowStockOnly = req.query.lowStockOnly === 'true';

      const data = await this.service.getProducts(page, limit, search, lowStockOnly);
      return sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.getProductById(req.params.id as string);
      return sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.updateProduct(req.params.id as string, req.body);
      return sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  };

  createStockMovement = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { quantity, movementType, reason } = req.body;
      const data = await this.service.createStockMovement(
        req.params.id as string,
        quantity,
        movementType,
        reason,
        req.user!.userId
      );
      return sendSuccess(res, data.updatedProduct, 201);
    } catch (error) {
      next(error);
    }
  };

  listStockMovements = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      
      const data = await this.service.getStockMovements(req.params.id as string, page, limit);
      return sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  };
}
