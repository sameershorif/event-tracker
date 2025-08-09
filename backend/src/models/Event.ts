import { Schema, model, InferSchemaType, Types } from 'mongoose';

const EventSchema = new Schema({
    name: { type: String, required: true, minlength: 1, maxlength: 100 },
    category: { type: String, enum: ['music','study','sports','clubs','workshops','other'], required: true },
    description: { type: String, maxlength: 1000, default: '' },
    dateTime: { type: Date, required: true },
    locationName: { type: String, required: true },
    latitude: Number,
    longitude: Number,
    creatorId: { type: Types.ObjectId, ref: 'User' },
    attendees: [{ type: Types.ObjectId, ref: 'User', default: [] }]
}, { timestamps: true });

EventSchema.index({ category: 1, dateTime: 1 });

export type EventDoc = InferSchemaType<typeof EventSchema>;
export const Event = model<EventDoc>('Event', EventSchema);