import { TaskModel, ITask } from '../models/task.model';
import { TaskEventModel } from '../models/taskEvent.model';
import { a2aGatewayService } from './a2aGateway.service';
import { Server } from 'socket.io';

interface QueueSession {
  queue: ITask[];
  processing: boolean;
  activeTaskId?: string;
}

export class TaskQueueService {
  private sessions = new Map<string, QueueSession>();
  private io?: Server;

  public setSocketServer(io: Server) {
    this.io = io;
  }

  private getSessionKey(groupId: string, agentId: string): string {
    return `${groupId}:${agentId}`;
  }

  public async enqueue(task: ITask): Promise<ITask> {
    const key = this.getSessionKey(task.groupId.toString(), task.targetAgentId.toString());
    let session = this.sessions.get(key);
    if (!session) {
      session = { queue: [], processing: false };
      this.sessions.set(key, session);
    }

    session.queue.push(task);

    this.io?.to(`group:${task.groupId}`).emit('task:queued', {
      taskId: task._id,
      groupId: task.groupId,
      targetAgentId: task.targetAgentId,
      position: task.position,
      instruction: task.instruction,
      createdByType: task.createdByType
    });

    if (!session.processing) {
      this.processNext(task.groupId.toString(), task.targetAgentId.toString());
    }

    return task;
  }

  public async processNext(groupId: string, agentId: string): Promise<void> {
    const key = this.getSessionKey(groupId, agentId);
    const session = this.sessions.get(key);
    if (!session || session.queue.length === 0 || session.processing) {
      return;
    }

    const currentTask = session.queue[0];
    session.processing = true;
    session.activeTaskId = currentTask._id.toString();

    currentTask.status = 'submitted';
    await currentTask.save();

    await TaskEventModel.create({
      taskId: currentTask._id,
      groupId: currentTask.groupId,
      actorId: currentTask.createdBy,
      actorType: currentTask.createdByType,
      type: 'dispatched',
      payload: { instruction: currentTask.instruction }
    });

    this.io?.to(`group:${groupId}`).emit('task:dispatched', { taskId: currentTask._id });

    try {
      currentTask.status = 'working';
      await currentTask.save();
      this.io?.to(`group:${groupId}`).emit('task:status_changed', { taskId: currentTask._id, status: 'working' });

      await a2aGatewayService.dispatchTask(currentTask, (status, output) => {
        this.io?.to(`group:${groupId}`).emit('task:status_changed', { taskId: currentTask._id, status, output });
      });

      currentTask.status = 'completed';
      await currentTask.save();
    } catch (err: any) {
      currentTask.status = 'failed';
      currentTask.resultSummary = err.message || 'Execution error';
      await currentTask.save();
    } finally {
      session.queue.shift();
      session.processing = false;
      session.activeTaskId = undefined;
      this.processNext(groupId, agentId);
    }
  }

  public async editQueued(taskId: string, userId: string, newInstruction: string): Promise<ITask> {
    const task = await TaskModel.findById(taskId);
    if (!task) throw new Error('Task not found');
    if (task.status !== 'queued') {
      throw new Error(`Cannot edit task in status '${task.status}'. Only 'queued' tasks are editable.`);
    }

    const prevInstruction = task.instruction;
    task.instruction = newInstruction;
    task.editHistory.push({
      editedBy: userId as any,
      prevInstruction,
      newInstruction,
      at: new Date()
    });

    await task.save();

    await TaskEventModel.create({
      taskId: task._id,
      groupId: task.groupId,
      actorId: userId as any,
      actorType: 'user',
      type: 'edited',
      payload: { prevInstruction, newInstruction }
    });

    const key = this.getSessionKey(task.groupId.toString(), task.targetAgentId.toString());
    const session = this.sessions.get(key);
    if (session) {
      const item = session.queue.find(t => t._id.toString() === taskId);
      if (item) item.instruction = newInstruction;
    }

    this.io?.to(`group:${task.groupId}`).emit('task:edited', {
      taskId: task._id,
      newInstruction,
      editedBy: userId
    });

    return task;
  }

  public async cancelQueued(taskId: string, userId: string): Promise<ITask> {
    const task = await TaskModel.findById(taskId);
    if (!task) throw new Error('Task not found');
    if (task.status !== 'queued' && task.status !== 'working') {
      throw new Error(`Cannot cancel task in status '${task.status}'`);
    }

    task.status = 'canceled';
    await task.save();

    await TaskEventModel.create({
      taskId: task._id,
      groupId: task.groupId,
      actorId: userId as any,
      actorType: 'user',
      type: 'canceled',
      payload: {}
    });

    const key = this.getSessionKey(task.groupId.toString(), task.targetAgentId.toString());
    const session = this.sessions.get(key);
    if (session) {
      session.queue = session.queue.filter(t => t._id.toString() !== taskId);
    }

    this.io?.to(`group:${task.groupId}`).emit('task:canceled', { taskId: task._id, canceledBy: userId });
    return task;
  }
}

export const taskQueueService = new TaskQueueService();
