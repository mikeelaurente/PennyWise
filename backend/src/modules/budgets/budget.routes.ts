import { Router } from 'express';
import * as BudgetHandler from './budget.controller.js';
import { isAuthenticated } from '../../middlewares/authorization.middleware.js';

const router = Router();
router.use(isAuthenticated);
router.post('/', BudgetHandler.createBudgetHandler);
router.get('/', BudgetHandler.getAllBudgetsHandler);
router.get('/:id', BudgetHandler.getBudgetHandler);
router.patch('/:id', BudgetHandler.updateBudgetHandler);

export default router;
