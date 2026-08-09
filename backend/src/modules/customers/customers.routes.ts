import { Router } from 'express';
import { CustomersController } from './customers.controller';
import { validate } from '../../common/middlewares/validate.middleware';
import { authMiddleware } from '../../common/middlewares/auth.middleware';
import { requireRole } from '../../common/middlewares/role.middleware';
import { createCustomerSchema, updateCustomerSchema, addNoteSchema } from './customers.dto';

const router = Router();
const controller = new CustomersController();

router.use(authMiddleware);
router.use(requireRole('ADMIN', 'SALES'));

router.post('/', validate(createCustomerSchema), controller.create);
router.get('/', controller.list);
router.get('/:id', controller.getById);
router.put('/:id', validate(updateCustomerSchema), controller.update);
router.post('/:id/notes', validate(addNoteSchema), controller.addNote);

export default router;
