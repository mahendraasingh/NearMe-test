import express from 'express';
import { getAllUsers, toggleBlockUser, changeUserRole, getAnalytics } from '../controllers/adminController';
import { protect } from '../middlewares/authMiddleware';
import { superAdminOnly } from '../middlewares/roleMiddleware';

const router = express.Router();

// Apply auth and admin middleware to all routes in this file
router.use(protect);
router.use(superAdminOnly);

// Admin routes
router.get('/users', getAllUsers);
router.put('/users/:id/block', toggleBlockUser);
router.put('/users/:id/role', changeUserRole);
router.get('/analytics', getAnalytics);

export default router;
