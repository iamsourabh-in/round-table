import { Schema, model, Document, Types } from 'mongoose';

export type MemberType = 'user' | 'agent';
export type GroupMemberRole = 'admin' | 'member';
export type EditPolicy = 'creator_only' | 'any_member';

export interface IGroupMember {
  type: MemberType;
  refId: Types.ObjectId;
  role: GroupMemberRole;
  addedAt: Date;
}

export interface IGroup extends Document {
  _id: Types.ObjectId;
  name: string;
  description?: string;
  editPolicy: EditPolicy;
  members: IGroupMember[];
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const GroupMemberSchema = new Schema<IGroupMember>({
  type: { type: String, enum: ['user', 'agent'], required: true },
  refId: { type: Schema.Types.ObjectId, required: true },
  role: { type: String, enum: ['admin', 'member'], default: 'member' },
  addedAt: { type: Date, default: Date.now }
});

const GroupSchema = new Schema<IGroup>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String },
    editPolicy: { type: String, enum: ['creator_only', 'any_member'], default: 'any_member' },
    members: [GroupMemberSchema],
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
);

GroupSchema.index({ 'members.refId': 1 });

export const GroupModel = model<IGroup>('Group', GroupSchema);
