import { Schema, model, Document, Types } from 'mongoose';

export type AgentKind = 'coding' | 'testing' | 'deploy' | string;
export type AgentStatus = 'idle' | 'working' | 'offline';

export interface IAgent extends Document {
  _id: Types.ObjectId;
  name: string;
  kind: AgentKind;
  agentCardUrl: string;
  apiKeyHash?: string;
  description?: string;
  status: AgentStatus;
  createdAt: Date;
  updatedAt: Date;
}

const AgentSchema = new Schema<IAgent>(
  {
    name: { type: String, required: true, trim: true },
    kind: { type: String, required: true, index: true },
    agentCardUrl: { type: String, required: true },
    apiKeyHash: { type: String },
    description: { type: String },
    status: { type: String, enum: ['idle', 'working', 'offline'], default: 'idle' }
  },
  { timestamps: true }
);

export const AgentModel = model<IAgent>('Agent', AgentSchema);
