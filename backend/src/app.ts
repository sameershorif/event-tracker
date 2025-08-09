import express from 'express';
import cors from 'cors';
import { router as healthRouter } from './routes/health';
import { eventsRouter } from './routes/events.routes';
import { authRouter } from './routes/auth.routes';

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/health', healthRouter);
app.use('/events', eventsRouter);
app.use('/auth', authRouter);

export default app;