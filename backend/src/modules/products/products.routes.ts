import { Router } from 'express';
import { ProductsController } from './products.controller';
import { validate } from '../../common/middlewares/validate.middleware';
import { authMiddleware } from '../../common/middlewares/auth.middleware';
import { requireRole } from '../../common/middlewares/role.middleware';
import { createProductSchema, updateProductSchema, stockMovementSchema } from './products.dto';

const router = Router();
const controller = new ProductsController();

// GET routes are accessible by all roles, but require auth
router.use(authMiddleware);

router.get('/', controller.list);
router.get('/:id', controller.getById);
router.get('/:id/stock-movements', controller.listStockMovements);

// The remaining routes are Admin, Warehouse only
router.post('/', requireRole('ADMIN', 'WAREHOUSE'), validate(createProductSchema), controller.create);
router.put('/:id', requireRole('ADMIN', 'WAREHOUSE'), validate(updateProductSchema), controller.update);
router.post('/:id/stock-movement', requireRole('ADMIN', 'WAREHOUSE'), validate(stockMovementSchema), controller.createStockMovement);

export default router;
