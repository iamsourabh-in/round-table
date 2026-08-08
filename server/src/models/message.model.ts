import { Schema, model, Document, Types } from 'mongoose';

export type SenderType = 'user' | 'agent' | 'system';
export type MessageKind = 'chat' | 'command' | 'status' | 'input_request';

export interface IMessage extends Document {
  _id: Types.ObjectId;
  groupId: Types.ObjectId;
  senderType: SenderType;
  senderId: Types.ObjectId | null;
  kind: MessageKind;
  content: string;
  taskId?: Types.ObjectId;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    groupId: { type: Schema.Types.ObjectId, ref: 'Group', required: true, index: true },
    senderType: { type: String, enum: ['user', 'agent', 'system'], required: true },
    senderId: { type: Schema.Types.ObjectId, default: null },
    kind: { type: String, enum: ['chat', 'command', 'status', 'input_request'], required: true },
    content: { type: String, required: true },
    taskId: { type: Schema.Types.ObjectId, ref: 'Task', index: true },
    metadata: { type: Schema.Types.Mixed }
  },
  { timestamps: true }
);

export const MessageModel = model<IMessage>('Message', MessageSchema);
