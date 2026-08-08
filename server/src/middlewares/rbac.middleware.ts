import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth.middleware';
import { GroupModel } from '../models/group.model';
import { Types } from 'mongoose';

export const requireGroupMember = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const groupId = req.params.groupId || req.params.id || req.body.groupId;
  if (!groupId || !Types.ObjectId.isValid(groupId)) {
    return res.status(400).json({ error: 'Invalid group ID format' });
  }

  const userId = req.user?.id;
  const group = await GroupModel.findById(groupId);
  if (!group) {
    return res.status(404).json({ error: 'Group not found' });
  }

  const isMember = group.members.some(
    m => m.type === 'user' && m.refId.toString() === userId
  );

  if (!isMember && req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: You are not a member of this group' });
  }

  return next();
};
