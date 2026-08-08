import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { TaskModel } from '../models/task.model';
import { taskQueueService } from '../services/taskQueue.service';
import { Types } from 'mongoose';

export const getAgentQueue = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { groupId, agentId } = req.params;
    const tasks = await TaskModel.find({
      groupId: new Types.ObjectId(groupId),
      targetAgentId: new Types.ObjectId(agentId),
      status: { $in: ['queued', 'submitted', 'working'] }
    }).sort({ position: 1 });
    return res.json(tasks);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

export const editTask = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { taskId } = req.params;
    const { newInstruction } = req.body;
    const userId = req.user?.id;
    if (!newInstruction) return res.status(400).json({ error: 'newInstruction is required' });

    const updated = await taskQueueService.editQueued(taskId, userId!, newInstruction);
    return res.json(updated);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};

export const cancelTask = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { taskId } = req.params;
    const userId = req.user?.id;
    const canceled = await taskQueueService.cancelQueued(taskId, userId!);
    return res.json(canceled);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};
