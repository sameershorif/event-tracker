import { Schema, model, Types } from 'mongoose';

// We re-declare the EventSchema here to keep the test self-contained
const EventSchema = new Schema({
    name: { type: String, required: true, minlength: 1, maxlength: 100 },
    category: { type: String, enum: ['music','study','sports','clubs','workshops','other'], required: true },
    description: { type: String, maxlength: 1000, default: '' },
    dateTime: { type: Date, required: true },
    locationName: { type: String, required: true },
    latitude: Number,
    longitude: Number,
    creatorId: { type: Types.ObjectId, ref: 'User' },
    attendees: [{ type: Types.ObjectId, ref: 'User' }]
});
const Event = model('EventForTest', EventSchema);

describe('Event model validation', () => {
    it('rejects an invalid category', async () => {
        const e = new Event({ name: 'Test', category: 'invalid', dateTime: new Date(), locationName: 'A' });
        await expect(e.validate()).rejects.toThrow();
    });

    it('requires name and dateTime', async () => {
        const e = new Event({ category: 'music', locationName: 'A' });
        await expect(e.validate()).rejects.toThrow();
    });

    it('accepts a valid event', async () => {
        const e = new Event({ name: 'Valid', category: 'music', dateTime: new Date(), locationName: 'Hall' });
        await expect(e.validate()).resolves.toBeUndefined();
    });
});
