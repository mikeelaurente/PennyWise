import { Router } from 'express';
import * as SavingsHandler from './savings.controller.js';
import { isAuthenticated } from '../../middlewares/authorization.middleware.js';

const router = Router();

router.use(isAuthenticated);

router.post('/', SavingsHandler.createSavingsGoalHandler);
router.get('/', SavingsHandler.getAllSavingsGoalsHandler);
router.get('/:id', SavingsHandler.getSavingsGoalHandler);
router.patch('/:id', SavingsHandler.updateSavingsGoalHandler);
router.post('/:id/transactions', SavingsHandler.createSavingsTransactionHandler);

export default router;
