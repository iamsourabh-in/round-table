import { Router } from 'express';
import { createGroup, getGroups, getGroupById, addMember, removeMember, getTimeline } from '../controllers/group.controller';
import { authenticateJwt } from '../middlewares/auth.middleware';
import { requireGroupMember } from '../middlewares/rbac.middleware';

const router = Router();

router.use(authenticateJwt);

router.post('/', createGroup);
router.get('/', getGroups);
router.get('/:id', requireGroupMember, getGroupById);
router.post('/:id/members', requireGroupMember, addMember);
router.delete('/:id/members/:memberId', requireGroupMember, removeMember);
router.get('/:id/timeline', requireGroupMember, getTimeline);

export default router;
