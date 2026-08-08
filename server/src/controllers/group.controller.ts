import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { GroupModel } from '../models/group.model';
import { MessageModel } from '../models/message.model';
import { Types } from 'mongoose';

export const createGroup = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, description, editPolicy } = req.body;
    const userId = req.user?.id;
    if (!name) return res.status(400).json({ error: 'Group name is required' });

    const group = await GroupModel.create({
      name,
      description,
      editPolicy: editPolicy || 'any_member',
      createdBy: new Types.ObjectId(userId),
      members: [{ type: 'user', refId: new Types.ObjectId(userId), role: 'admin', addedAt: new Date() }]
    });

    return res.status(201).json(group);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

export const getGroups = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const groups = await GroupModel.find({
      $or: [
        { 'members.refId': new Types.ObjectId(userId) },
        { createdBy: new Types.ObjectId(userId) }
      ]
    });
    return res.json(groups);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

export const getGroupById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const group = await GroupModel.findById(req.params.id);
    if (!group) return res.status(404).json({ error: 'Group not found' });
    return res.json(group);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

export const addMember = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { type, refId, role } = req.body;
    const group = await GroupModel.findById(req.params.id);
    if (!group) return res.status(404).json({ error: 'Group not found' });

    group.members.push({ type, refId: new Types.ObjectId(refId), role: role || 'member', addedAt: new Date() });
    await group.save();

    return res.json(group);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

export const removeMember = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { memberId } = req.params;
    const group = await GroupModel.findById(req.params.id);
    if (!group) return res.status(404).json({ error: 'Group not found' });

    group.members = group.members.filter(m => m.refId.toString() !== memberId);
    await group.save();

    return res.json(group);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

export const getTimeline = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const messages = await MessageModel.find({ groupId: new Types.ObjectId(id) })
      .sort({ createdAt: 1 })
      .limit(100);
    return res.json(messages);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};
