import { Schema, model, Document, Types } from 'mongoose';

export type TaskEventType = 'created' | 'edited' | 'canceled' | 'status_changed' | 'dispatched';

export interface ITaskEvent extends Document {
  _id: Types.ObjectId;
  taskId: Types.ObjectId;
  groupId: Types.ObjectId;
  actorId: Types.ObjectId;
  actorType: 'user' | 'agent' | 'system';
  type: TaskEventType;
  payload: Record<string, unknown>;
  at: Date;
}

const TaskEventSchema = new Schema<ITaskEvent>({
  taskId: { type: Schema.Types.ObjectId, ref: 'Task', required: true, index: true },
  groupId: { type: Schema.Types.ObjectId, ref: 'Group', required: true, index: true },
  actorId: { type: Schema.Types.ObjectId, required: true },
  actorType: { type: String, enum: ['user', 'agent', 'system'], required: true },
  type: { type: String, enum: ['created', 'edited', 'canceled', 'status_changed', 'dispatched'], required: true },
  payload: { type: Schema.Types.Mixed, default: {} },
  at: { type: Date, default: Date.now, index: true }
});

export const TaskEventModel = model<ITaskEvent>('TaskEvent', TaskEventSchema);
