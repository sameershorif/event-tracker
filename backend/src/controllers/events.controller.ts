import { Request, Response } from 'express';
import { Event } from '../models/Event';

export const createEvent = async (req: Request, res: Response) => {
    try {
        const { name, category, description, dateTime, locationName, latitude, longitude } = req.body;
        if (!name || !category || !dateTime || !locationName) {
            return res.status(400).json({ message: 'name, category, dateTime, locationName are required' });
        }
        const event = await Event.create({
            name, category, description, dateTime, locationName, latitude, longitude,
            // creatorId: req.user?.id (Step 6)
        });
        res.status(201).json(event);
    } catch (e:any) {
        res.status(400).json({ message: e.message });
    }
};

export const listEvents = async (req: Request, res: Response) => {
    const { category, from, to, q } = req.query as { category?: string; from?: string; to?: string; q?: string; };
    const filter: any = {};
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
    const events = await Event.find(filter).sort({ dateTime: 1 }).limit(200);
    res.json(events);
};

export const getEvent = async (req: Request, res: Response) => {
    const ev = await Event.findById(req.params.id);
    if (!ev) return res.status(404).json({ message: 'Not found' });
    res.json(ev);
};

export const updateEvent = async (req: Request, res: Response) => {
    const { id } = req.params;
    const updated = await Event.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ message: 'Not found' });
    res.json(updated);
};

export const deleteEvent = async (req: Request, res: Response) => {
    const { id } = req.params;
    const deleted = await Event.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Not found' });
    res.status(204).send();
};