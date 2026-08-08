import { Schema, model, Document, Types } from 'mongoose';

export type UserRole = 'admin' | 'user';

export interface IUser extends Document {
  _id: Types.ObjectId;
  displayName: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  avatarUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    displayName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['admin', 'user'], default: 'user' },
    avatarUrl: { type: String },
  },
  { timestamps: true }
);

export const UserModel = model<IUser>('User', UserSchema);
