import { Router } from 'express';
import { getAgentQueue, editTask, cancelTask } from '../controllers/task.controller';
import { authenticateJwt } from '../middlewares/auth.middleware';
import { requireGroupMember } from '../middlewares/rbac.middleware';

const router = Router();

router.use(authenticateJwt);

router.get('/group/:groupId/agent/:agentId', requireGroupMember, getAgentQueue);
router.patch('/:taskId', editTask);
router.delete('/:taskId', cancelTask);

export default router;
