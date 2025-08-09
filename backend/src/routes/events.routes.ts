import { Router } from 'express';
import {
    createEvent,
    listEvents,
    getEvent,
    updateEvent,
    deleteEvent,
    attendEvent,
    unattendEvent,
    listMyEvents
} from '../controllers/events.controller';
import { authMiddleware } from '../middleware/auth';

export const eventsRouter = Router();

// Public routes
eventsRouter.get('/', listEvents);
eventsRouter.get('/:id', getEvent);

// Protected CRUD routes
eventsRouter.post('/', authMiddleware, createEvent);
eventsRouter.patch('/:id', authMiddleware, updateEvent);
eventsRouter.delete('/:id', authMiddleware, deleteEvent);

// RSVP routes (must be after /:id to avoid route conflicts with /me/attending)
eventsRouter.post('/:id/attend', authMiddleware, attendEvent);
eventsRouter.post('/:id/unattend', authMiddleware, unattendEvent);
eventsRouter.get('/me/attending', authMiddleware, listMyEvents);
