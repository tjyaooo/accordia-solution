import { Router } from 'express';
import { listAll } from '../controllers/taskController';
import { requireAuth, requireRole } from '../middleware/auth';
export const adminRouter = Router();
adminRouter.get('/tasks', requireAuth, requireRole('admin'), listAll);

