import { Schema, model, Document, Types } from 'mongoose';

export type TaskStatus =
  | 'queued'
  | 'submitted'
  | 'working'
  | 'input_required'
  | 'completed'
  | 'failed'
  | 'canceled'
  | 'rejected';

export interface ITaskEdit {
  editedBy: Types.ObjectId;
  prevInstruction: string;
  newInstruction: string;
  at: Date;
}

export interface ITask extends Document {
  _id: Types.ObjectId;
  groupId: Types.ObjectId;
  targetAgentId: Types.ObjectId;
  createdBy: Types.ObjectId;
  createdByType: 'user' | 'agent';
  instruction: string;
  status: TaskStatus;
  position: number;
  a2aTaskId?: string;
  editHistory: ITaskEdit[];
  resultSummary?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TaskEditSchema = new Schema<ITaskEdit>({
  editedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  prevInstruction: { type: String, required: true },
  newInstruction: { type: String, required: true },
  at: { type: Date, default: Date.now }
});

const TaskSchema = new Schema<ITask>(
  {
    groupId: { type: Schema.Types.ObjectId, ref: 'Group', required: true, index: true },
    targetAgentId: { type: Schema.Types.ObjectId, ref: 'Agent', required: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, required: true },
    createdByType: { type: String, enum: ['user', 'agent'], required: true },
    instruction: { type: String, required: true },
    status: {
      type: String,
      enum: ['queued', 'submitted', 'working', 'input_required', 'completed', 'failed', 'canceled', 'rejected'],
      default: 'queued',
      index: true
    },
    position: { type: Number, required: true },
    a2aTaskId: { type: String },
    editHistory: [TaskEditSchema],
    resultSummary: { type: String }
  },
  { timestamps: true }
);

TaskSchema.index({ groupId: 1, targetAgentId: 1, status: 1, position: 1 });

export const TaskModel = model<ITask>('Task', TaskSchema);
