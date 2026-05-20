import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  phoneNumber: string;
  name?: string;
  age?: number;
  gender?: 'male' | 'female' | 'other';
  bio?: string;
  interests?: string[];
  profilePhotos?: string[];
  location?: {
    type: string;
    coordinates: number[]; // [longitude, latitude]
  };
  role: 'user' | 'super_admin';
  isBlocked: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema(
  {
    phoneNumber: { type: String, required: true, unique: true },
    name: { type: String },
    age: { type: Number },
    gender: { type: String, enum: ['male', 'female', 'other'] },
    bio: { type: String },
    interests: [{ type: String }],
    profilePhotos: [{ type: String }],
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] },
    },
    role: { type: String, enum: ['user', 'super_admin'], default: 'user' },
    isBlocked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Index for geolocation querying
UserSchema.index({ location: '2dsphere' });

export default mongoose.model<IUser>('User', UserSchema);
