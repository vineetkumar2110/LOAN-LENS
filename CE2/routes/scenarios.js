import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  listScenarios,
  getScenarioById,
  createScenario,
  updateScenario,
  deleteScenario,
} from '../controllers/scenarioController.js';

const router = Router();

router.use(requireAuth); // all scenario routes require an authenticated user

router.get('/', listScenarios);
router.get('/:id', getScenarioById);
router.post('/', createScenario);
router.patch('/:id', updateScenario);
router.delete('/:id', deleteScenario);

export default router;
