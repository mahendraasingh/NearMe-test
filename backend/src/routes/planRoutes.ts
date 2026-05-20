import express from 'express';
import { createPlan, discoverNearbyPlans, requestToJoinPlan, skipPlan, getMyPlans } from '../controllers/planController';
import { protect } from '../middlewares/authMiddleware';

const router = express.Router();

// Apply auth middleware to all plan routes
router.use(protect);

router.post('/', createPlan);
router.get('/discover', discoverNearbyPlans);
router.get('/my-plans', getMyPlans);
router.post('/:id/join', requestToJoinPlan);
router.post('/:id/skip', skipPlan);

export default router;
