import type { Response } from 'express';
import { Event } from '../models/Event';
import type { AuthRequest } from '../middleware/auth';

/** POST /events (auth) — create & stamp creatorId */
export const createEvent = async (req: AuthRequest, res: Response) => {
    try {
        const { name, category, description, dateTime, locationName, latitude, longitude } = (req.body ?? {}) as any;

        if (!name || !category || !dateTime || !locationName) {
            return res.status(400).json({ message: 'name, category, dateTime, locationName are required' });
        }
        if (!req.userId) return res.status(401).json({ message: 'Unauthenticated' });

        const event = await Event.create({
            name,
            category,
            description,
            dateTime,
            locationName,
            latitude,
            longitude,
            creatorId: req.userId,
        });

        return res.status(201).json(event);
    } catch (e: any) {
        return res.status(400).json({ message: e?.message ?? 'Failed to create event' });
    }
};

/** GET /events (public) — supports ?category=&from=&to=&q= */
export const listEvents = async (req: AuthRequest, res: Response) => {
    try {
        const qObj = (req.query ?? {}) as Record<string, string | undefined>;
        const { category, from, to, q } = qObj;

        const filter: Record<string, any> = {};

        if (category) filter.category = category;

        if (from || to) {
            filter.dateTime = {};
            if (from) filter.dateTime.$gte = new Date(from);
            if (to) filter.dateTime.$lte = new Date(to);
        }

        if (q) {
            filter.$or = [
                { name: { $regex: q, $options: 'i' } },
                { description: { $regex: q, $options: 'i' } },
                { locationName: { $regex: q, $options: 'i' } },
            ];
        }

        const events = await Event.find(filter).sort({ dateTime: 1 }).limit(200).exec();
        return res.json(events);
    } catch (e: any) {
        return res.status(400).json({ message: e?.message ?? 'Failed to list events' });
    }
};

/** GET /events/:id (public) */
export const getEvent = async (req: AuthRequest, res: Response) => {
    try {
        const ev = await Event.findById(req.params.id).exec();
        if (!ev) return res.status(404).json({ message: 'Not found' });
        return res.json(ev);
    } catch (e: any) {
        return res.status(400).json({ message: e?.message ?? 'Failed to fetch event' });
    }
};

/** PATCH /events/:id (auth + owner only) */
export const updateEvent = async (req: AuthRequest, res: Response) => {
    try {
        const id = req.params.id as string;
        const ev = await Event.findById(id).exec();
        if (!ev) return res.status(404).json({ message: 'Not found' });

        if (!req.userId || (ev.creatorId as any)?.toString() !== req.userId) {
            return res.status(403).json({ message: 'Forbidden: not the owner' });
        }

        const updated = await Event.findByIdAndUpdate(
            id,
            req.body,
            { new: true, runValidators: true }
        ).exec();

        return res.json(updated);
    } catch (e: any) {
        return res.status(400).json({ message: e?.message ?? 'Failed to update event' });
    }
};

/** DELETE /events/:id (auth + owner only) */
export const deleteEvent = async (req: AuthRequest, res: Response) => {
    try {
        const id = req.params.id as string;
        const ev = await Event.findById(id).exec();
        if (!ev) return res.status(404).json({ message: 'Not found' });

        if (!req.userId || (ev.creatorId as any)?.toString() !== req.userId) {
            return res.status(403).json({ message: 'Forbidden: not the owner' });
        }

        await Event.findByIdAndDelete(id).exec();
        return res.status(204).send();
    } catch (e: any) {
        return res.status(400).json({ message: e?.message ?? 'Failed to delete event' });
    }
};

/** POST /events/:id/attend */
export const attendEvent = async (req: AuthRequest, res: Response) => {
    if (!req.userId) return res.status(401).json({ message: 'Unauthenticated' });

    const event = await Event.findById(req.params.id).exec();
    if (!event) return res.status(404).json({ message: 'Event not found' });

    // Avoid duplicates using ObjectId.equals
    if (event.attendees.some(id => id.equals(req.userId as any))) {
        return res.status(400).json({ message: 'Already attending' });
    }

    event.attendees.push(req.userId as any); // keeps Mongoose array type
    await event.save();

    return res.json({ message: 'Joined event', event });
};

/** POST /events/:id/unattend */
export const unattendEvent = async (req: AuthRequest, res: Response) => {
    if (!req.userId) return res.status(401).json({ message: 'Unauthenticated' });

    const event = await Event.findById(req.params.id).exec();
    if (!event) return res.status(404).json({ message: 'Event not found' });

    // Use Mongoose array 'pull' to remove by id while preserving type
    event.attendees.pull(req.userId as any);
    await event.save();

    return res.json({ message: 'Left event', event });
};

/** GET /me/attending */
export const listMyEvents = async (req: AuthRequest, res: Response) => {
    if (!req.userId) return res.status(401).json({ message: 'Unauthenticated' });

    const events = await Event.find({ attendees: req.userId }).exec();
    return res.json(events);
};