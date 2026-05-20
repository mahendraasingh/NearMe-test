import express from 'express';
import { getChats, getMessages } from '../controllers/chatController';
import { protect } from '../middlewares/authMiddleware';

const router = express.Router();

router.use(protect);

router.get('/', getChats);
router.get('/:chatId/messages', getMessages);

export default router;
