import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { Event } from '../models/Event';

export const meRouter = Router();

// GET /me/events — events created by the logged-in user
meRouter.get('/events', authMiddleware, async (req: any, res) => {
    const events = await Event.find({ creatorId: req.userId })
        .sort({ dateTime: 1 })
        .exec();
    res.json(events);
});
