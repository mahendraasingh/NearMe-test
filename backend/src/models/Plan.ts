import mongoose, { Schema, Document } from 'mongoose';

export interface IPlan extends Document {
  title: string;
  description: string;
  category: string;
  dateTime: Date;
  maxPeople: number;
  location: {
    type: string;
    coordinates: number[]; // [longitude, latitude]
  };
  address?: string;
  images: string[];
  creator: mongoose.Types.ObjectId;
  participants: mongoose.Types.ObjectId[];
  joinRequests: mongoose.Types.ObjectId[];
  skippedBy: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const PlanSchema: Schema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    dateTime: { type: Date, required: true },
    maxPeople: { type: Number, required: true },
    location: {
      type: { type: String, enum: ['Point'], required: true },
      coordinates: { type: [Number], required: true },
    },
    address: { type: String },
    images: [{ type: String }],
    creator: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    participants: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    joinRequests: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    skippedBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

// Geospatial index for discovering nearby plans
PlanSchema.index({ location: '2dsphere' });

export default mongoose.model<IPlan>('Plan', PlanSchema);
