import { Router } from 'express';
import { createEvent, listEvents, getEvent, updateEvent, deleteEvent } from '../controllers/events.controller';

export const eventsRouter = Router();

eventsRouter.get('/', listEvents);
eventsRouter.get('/:id', getEvent);
eventsRouter.post('/', createEvent);       // add auth middleware in Step 6
eventsRouter.patch('/:id', updateEvent);   // auth + owner check in Step 6
eventsRouter.delete('/:id', deleteEvent);  // auth + owner check in Step 6
