import { Router } from 'express';
import { ChallansController } from './challans.controller';
import { validate } from '../../common/middlewares/validate.middleware';
import { authMiddleware } from '../../common/middlewares/auth.middleware';
import { requireRole } from '../../common/middlewares/role.middleware';
import { createChallanSchema } from './challans.dto';

const router = Router();
const controller = new ChallansController();

router.use(authMiddleware);

router.get('/', controller.list);
router.get('/:id', controller.getById);

router.post('/', requireRole('ADMIN', 'SALES'), validate(createChallanSchema), controller.create);
router.patch('/:id/confirm', requireRole('ADMIN', 'SALES'), controller.confirm);
router.patch('/:id/cancel', requireRole('ADMIN', 'SALES'), controller.cancel);

export default router;
