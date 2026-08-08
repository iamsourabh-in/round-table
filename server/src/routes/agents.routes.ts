import { Router } from 'express';
import { createAgent, getAgents } from '../controllers/agent.controller';
import { authenticateJwt } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticateJwt);

router.post('/', createAgent);
router.get('/', getAgents);

export default router;
