import { Router } from 'express';
import { calculateEmi, compareOffers, simulateLoanPrepayment } from '../controllers/calcController.js';

// Public routes: calculators work without an account.
// If a handler throws (e.g. validation fails), Express passes it to errorHandler.
const router = Router();

router.post('/emi', calculateEmi);
router.post('/compare', compareOffers);
router.post('/prepayment', simulateLoanPrepayment);

export default router;
