import { Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import Plan from '../models/Plan';
import User from '../models/User';

// Create a new plan
export const createPlan = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, category, dateTime, maxPeople, longitude, latitude, address, images } = req.body;

    const plan = await Plan.create({
      title,
      description,
      category,
      dateTime,
      maxPeople,
      location: {
        type: 'Point',
        coordinates: [longitude, latitude]
      },
      address,
      images: images || [],
      creator: req.user._id,
      participants: [req.user._id] // Creator is implicitly a participant
    });

    res.status(201).json(plan);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error creating plan' });
  }
};

// Discover nearby plans (excluding skipped or joined plans)
export const discoverNearbyPlans = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { longitude, latitude, distanceInKm = 10 } = req.query;
    
    if (!longitude || !latitude) {
      res.status(400).json({ message: 'Longitude and latitude are required' });
      return;
    }

    const maxDistanceInMeters = Number(distanceInKm) * 1000;

    const plans = await Plan.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [Number(longitude), Number(latitude)]
          },
          $maxDistance: maxDistanceInMeters
        }
      },
      creator: { $ne: req.user._id }, // Don't show my own plans
      participants: { $ne: req.user._id }, // Don't show plans I've already joined
      skippedBy: { $ne: req.user._id } // Don't show skipped plans
    }).populate('creator', 'name age gender profilePhotos');

    res.json(plans);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error discovering plans' });
  }
};

// Request to join a plan
export const requestToJoinPlan = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const plan = await Plan.findById(id);

    if (!plan) {
      res.status(404).json({ message: 'Plan not found' });
      return;
    }

    if (plan.participants.length >= plan.maxPeople) {
      res.status(400).json({ message: 'Plan is full' });
      return;
    }

    if (!plan.joinRequests.includes(req.user._id) && !plan.participants.includes(req.user._id)) {
      plan.joinRequests.push(req.user._id);
      await plan.save();
    }

    res.json({ message: 'Join request sent successfully', plan });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error joining plan' });
  }
};

// Skip a plan
export const skipPlan = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const plan = await Plan.findById(id);

    if (!plan) {
      res.status(404).json({ message: 'Plan not found' });
      return;
    }

    if (!plan.skippedBy.includes(req.user._id)) {
      plan.skippedBy.push(req.user._id);
      await plan.save();
    }

    res.json({ message: 'Plan skipped' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error skipping plan' });
  }
};

// Get plans I created or joined
export const getMyPlans = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const myPlans = await Plan.find({
      $or: [
        { creator: req.user._id },
        { participants: req.user._id }
      ]
    }).populate('participants', 'name profilePhotos').sort({ dateTime: 1 });

    res.json(myPlans);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching your plans' });
  }
};
