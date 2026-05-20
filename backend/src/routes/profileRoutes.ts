import express from 'express';
import multer from 'multer';
import { updateProfile, uploadProfilePhoto } from '../controllers/profileController';
import { protect } from '../middlewares/authMiddleware';

const router = express.Router();

// Configure multer to use memory storage
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// Apply auth middleware to all profile routes
router.use(protect);

router.put('/', updateProfile);
router.post('/upload-photo', upload.single('photo'), uploadProfilePhoto);

export default router;
