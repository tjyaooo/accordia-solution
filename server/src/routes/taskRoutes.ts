import { Router } from 'express';
import * as controller from '../controllers/taskController';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { taskInputSchema } from '../validators/task';
export const taskRouter = Router();
taskRouter.use(requireAuth);
taskRouter.get('/', controller.listMine);
taskRouter.post('/', validate(taskInputSchema), controller.create);
taskRouter.get('/:id', controller.getOne);
taskRouter.put('/:id', validate(taskInputSchema), controller.update);
taskRouter.delete('/:id', controller.remove);

