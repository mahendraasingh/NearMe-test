import { Request, Response } from 'express';
import User from '../models/User';
import { generateToken } from '../services/jwtService';

// Note: For now, since Firebase OTP is handled on the client (Web/JS), 
// the client will send the phone number (and Firebase uid/token later for full verification).
// We'll mock the Firebase verification for now and trust the provided phone number.

export const loginOrRegister = async (req: Request, res: Response): Promise<void> => {
  try {
    const { phoneNumber, name, firebaseToken } = req.body;

    if (!phoneNumber) {
      res.status(400).json({ message: 'Phone number is required' });
      return;
    }

    // TODO: Verify firebaseToken using firebase-admin here in the future
    
    let user = await User.findOne({ phoneNumber });

    if (!user) {
      // Register new user
      user = await User.create({
        phoneNumber,
        name: name || '',
        // The first user created could be assigned as super_admin for testing, 
        // but typically you'd manually set this in DB. Let's make it 'user' by default.
        role: 'user'
      });
    } else if (user.isBlocked) {
      res.status(403).json({ message: 'Your account has been blocked by the admin' });
      return;
    }

    const token = generateToken((user._id as any).toString(), user.role);

    res.status(200).json({
      _id: user._id,
      phoneNumber: user.phoneNumber,
      name: user.name,
      role: user.role,
      token,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during authentication' });
  }
};

export const getMyProfile = async (req: any, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user._id);
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching profile' });
  }
};
