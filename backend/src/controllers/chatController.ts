import { Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import Chat from '../models/Chat';
import Message from '../models/Message';

export const getChats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const chats = await Chat.find({ participants: req.user._id })
      .populate('planId', 'title')
      .populate('lastMessage')
      .populate('participants', 'name profilePhotos')
      .sort({ updatedAt: -1 });

    res.json(chats);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching chats' });
  }
};

export const getMessages = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { chatId } = req.params;
    
    // Check if chat exists and user is participant
    const chat = await Chat.findOne({ _id: chatId, participants: req.user._id });
    if (!chat) {
      res.status(404).json({ message: 'Chat not found or unauthorized' });
      return;
    }

    const messages = await Message.find({ chatId })
      .populate('senderId', 'name profilePhotos')
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching messages' });
  }
};
