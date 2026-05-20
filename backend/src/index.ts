import express, { Request, Response } from 'express';
// Backend Server
import cors from 'cors';
import dotenv from 'dotenv';
import http from 'http';
import { Server } from 'socket.io';
import connectDB from './config/database';
import authRoutes from './routes/authRoutes';
import adminRoutes from './routes/adminRoutes';
import profileRoutes from './routes/profileRoutes';
import planRoutes from './routes/planRoutes';
import chatRoutes from './routes/chatRoutes';
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();
const server = http.createServer(app);

// Configure Socket.io
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/chats', chatRoutes);

// Basic Route
app.get('/', (req: Request, res: Response) => {
    res.send('Find Near Social Meetup API is running');
});

// Socket.io connection handling
import Message from './models/Message';
import Chat from './models/Chat';

io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on('join_chat', (chatId) => {
        socket.join(chatId);
        console.log(`User joined chat: ${chatId}`);
    });

    socket.on('send_message', async (data) => {
        try {
            const { chatId, senderId, content } = data;
            
            // Save message to DB
            const newMessage = await Message.create({
                chatId,
                senderId,
                content
            });

            await Chat.findByIdAndUpdate(chatId, { lastMessage: newMessage._id });

            // Broadcast to others in the room
            io.to(chatId).emit('receive_message', newMessage);
        } catch (error) {
            console.error('Socket message error:', error);
        }
    });

    socket.on('disconnect', () => {
        console.log(`User disconnected: ${socket.id}`);
    });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
