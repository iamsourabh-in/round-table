import express from 'express';
import cors from 'cors';
import { connectDB } from './config/database';
import authRoutes from './routes/auth.routes';
import groupRoutes from './routes/groups.routes';
import agentRoutes from './routes/agents.routes';
import taskRoutes from './routes/tasks.routes';
import { errorHandler } from './middlewares/error.middleware';

const app = express();

connectDB();

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:4200', credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/agents', agentRoutes);
app.use('/api/tasks', taskRoutes);

app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }));

app.use(errorHandler);

export default app;
