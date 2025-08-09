import express from 'express';
import cors from 'cors';
import { router as healthRouter } from './routes/health';

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/health', healthRouter);

export default app;