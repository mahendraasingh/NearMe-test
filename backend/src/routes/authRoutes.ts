import express from 'express';
import { loginOrRegister, getMyProfile } from '../controllers/authController';
import { protect } from '../middlewares/authMiddleware';

const router = express.Router();

// Public route (Firebase OTP mock logic)
router.post('/login', loginOrRegister);

// Protected route
router.get('/profile', protect, getMyProfile);

export default router;
