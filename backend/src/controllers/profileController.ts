import { Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import User from '../models/User';
import { uploadToCloudinary } from '../utils/cloudinary';

export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, age, gender, bio, interests, location } = req.body;
    
    const user = await User.findById(req.user._id);

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    if (name) user.name = name;
    if (age) user.age = age;
    if (gender) user.gender = gender;
    if (bio) user.bio = bio;
    if (interests) {
      // Assuming interests is sent as a JSON string or an array
      user.interests = Array.isArray(interests) ? interests : JSON.parse(interests);
    }
    if (location) {
      // Expecting { longitude: number, latitude: number }
      const loc = typeof location === 'string' ? JSON.parse(location) : location;
      if (loc.longitude && loc.latitude) {
        user.location = {
          type: 'Point',
          coordinates: [loc.longitude, loc.latitude]
        };
      }
    }

    const updatedUser = await user.save();
    res.json(updatedUser);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating profile' });
  }
};

export const uploadProfilePhoto = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ message: 'No image file provided' });
      return;
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    const imageUrl = await uploadToCloudinary(req.file.buffer, `find_near/users/${user._id}`);
    
    // Add the new photo to the array (limit to 5 photos for example)
    if (user.profilePhotos && user.profilePhotos.length >= 5) {
      res.status(400).json({ message: 'Maximum 5 profile photos allowed' });
      return;
    }

    if (!user.profilePhotos) {
      user.profilePhotos = [];
    }

    user.profilePhotos.push(imageUrl);
    await user.save();

    res.status(200).json({
      message: 'Photo uploaded successfully',
      imageUrl,
      profilePhotos: user.profilePhotos
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error uploading photo' });
  }
};
