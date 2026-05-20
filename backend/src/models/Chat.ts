import mongoose, { Schema, Document } from 'mongoose';

export interface IChat extends Document {
  planId: mongoose.Types.ObjectId; // Each plan can have a group chat
  participants: mongoose.Types.ObjectId[];
  lastMessage?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ChatSchema: Schema = new Schema(
  {
    planId: { type: Schema.Types.ObjectId, ref: 'Plan' },
    participants: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    lastMessage: { type: Schema.Types.ObjectId, ref: 'Message' },
  },
  { timestamps: true }
);

export default mongoose.model<IChat>('Chat', ChatSchema);
