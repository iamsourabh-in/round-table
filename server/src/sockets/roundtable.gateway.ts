import { Server } from 'socket.io';
import { socketAuthMiddleware, AuthenticatedSocket } from './socketAuth.middleware';
import { MessageModel } from '../models/message.model';
import { TaskModel } from '../models/task.model';
import { taskQueueService } from '../services/taskQueue.service';
import { Types } from 'mongoose';

export const registerSocketHandlers = (io: Server) => {
  io.use(socketAuthMiddleware);
  taskQueueService.setSocketServer(io);

  io.on('connection', (socket: AuthenticatedSocket) => {
    const userId = socket.data.user.id;
    console.log(`[Socket] User connected: ${socket.data.user.email} (${socket.id})`);

    socket.on('group:join', ({ groupId }: { groupId: string }) => {
      socket.join(`group:${groupId}`);
      console.log(`[Socket] User ${userId} joined room group:${groupId}`);
    });

    socket.on('group:leave', ({ groupId }: { groupId: string }) => {
      socket.leave(`group:${groupId}`);
    });

    socket.on('message:post', async ({ groupId, content, targetAgentId }, callback) => {
      try {
        const msg = await MessageModel.create({
          groupId,
          senderType: 'user',
          senderId: userId,
          kind: targetAgentId ? 'command' : 'chat',
          content
        });

        io.to(`group:${groupId}`).emit('message:posted', { message: msg });

        if (targetAgentId) {
          const count = await TaskModel.countDocuments({ groupId, targetAgentId, status: 'queued' });
          const task = await TaskModel.create({
            groupId: new Types.ObjectId(groupId),
            targetAgentId: new Types.ObjectId(targetAgentId),
            createdBy: new Types.ObjectId(userId),
            createdByType: 'user',
            instruction: content,
            status: 'queued',
            position: count + 1,
            editHistory: []
          });

          await taskQueueService.enqueue(task);
        }

        if (callback) callback({ status: 'ok', messageId: msg._id.toString() });
      } catch (err: any) {
        if (callback) callback({ status: 'error', error: err.message });
      }
    });

    socket.on('task:edit', async ({ taskId, newInstruction }, callback) => {
      try {
        await taskQueueService.editQueued(taskId, userId, newInstruction);
        if (callback) callback({ status: 'ok' });
      } catch (err: any) {
        if (callback) callback({ status: 'error', error: err.message });
      }
    });

    socket.on('task:cancel', async ({ taskId }, callback) => {
      try {
        await taskQueueService.cancelQueued(taskId, userId);
        if (callback) callback({ status: 'ok' });
      } catch (err: any) {
        if (callback) callback({ status: 'error', error: err.message });
      }
    });

    socket.on('disconnect', () => {
      console.log(`[Socket] User disconnected: ${socket.data.user.email}`);
    });
  });
};
