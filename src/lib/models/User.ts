import mongoose, { Schema, models } from 'mongoose';

export interface IUser {
  _id: string;
  name: string;
  email: string;
  image?: string;
  emailVerified?: Date;
  tier: 'free' | 'pro';
  subscriptionExpiry?: Date;
  dailyQuizCount: number;
  lastQuizDate?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    image: { type: String },
    emailVerified: { type: Date },
    tier: { type: String, enum: ['free', 'pro'], default: 'free' },
    subscriptionExpiry: { type: Date },
    dailyQuizCount: { type: Number, default: 0 },
    lastQuizDate: { type: String },
  },
  { timestamps: true }
);

const User = models.User || mongoose.model<IUser>('User', UserSchema);
export default User;
