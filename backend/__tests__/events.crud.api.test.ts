import request from 'supertest';
import mongoose, { Types } from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app';
import { Event } from '../src/models/Event';

/// ✅ Mock to satisfy any import style (default or named)
jest.mock('../src/middleware/auth', () => {
    const fake = (req: any, _res: any, next: any) => {
        // simulate authenticated user for tests
        req.userId = '66a6a6a6a6a6a6a6a6a6a6a6';
        next();
    };
    return {
        __esModule: true,
        default: fake,          // covers: import authMiddleware from ...
        authMiddleware: fake,   // covers: import { authMiddleware } from ...
        requireAuth: fake,      // covers: import { requireAuth } from ...
        optionalAuth: fake,     // if used anywhere
    };
});


let mongo: MongoMemoryServer;
const ownerId = new Types.ObjectId('66a6a6a6a6a6a6a6a6a6a6a6');
const otherId = new Types.ObjectId('66b7b7b7b7b7b7b7b7b7b7b7');

beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
});

afterEach(async () => {
    const db = mongoose.connection.db;
    if (!db) return;
    const collections = await db.collections();
    await Promise.all(collections.map(c => c.deleteMany({})));
});

afterAll(async () => {
    await mongoose.connection.close();
    await mongo.stop();
});

it('POST /events creates an event and stamps creatorId', async () => {
    const res = await request(app).post('/events').send({
        name: 'Created',
        category: 'music',
        dateTime: new Date().toISOString(),
        locationName: 'Hall'
    }).expect(201);

    expect(res.body).toHaveProperty('_id');
    expect(res.body).toHaveProperty('creatorId'); // controller stamps it
});

it('PATCH /events/:id allows owner edit, forbids non-owner', async () => {
    // seed event with owner
    const ev = await Event.create({
        name: 'Seed',
        category: 'music',
        dateTime: new Date(),
        locationName: 'L',
        creatorId: ownerId
    });

    // Owner can edit (mock sets req.userId, but we also ensure creatorId matches)
    // If your controller uses req.userId directly, we need it to equal ownerId
    // So force it on the document we’re about to update:
    (ev as any).creatorId = ownerId;
    await ev.save();

    const ok = await request(app)
        .patch(`/events/${ev._id}`)
        .send({ name: 'Edited' })
        .expect(200);
    expect(ok.body.name).toBe('Edited');

    // Now pretend a different user: directly hit controller logic by changing creator
    // (simulate mismatch)
    await Event.findByIdAndUpdate(ev._id, { creatorId: otherId });
    const forbidden = await request(app)
        .patch(`/events/${ev._id}`)
        .send({ name: 'Nope' })
        .expect(403);
    expect(forbidden.body.message).toMatch(/Forbidden/i);
});

it('attend + unattend flow updates attendees', async () => {
    const ev = await Event.create({
        name: 'Attend Me',
        category: 'music',
        dateTime: new Date(),
        locationName: 'A',
        creatorId: ownerId
    });

    await request(app).post(`/events/${ev._id}/attend`).expect(200);
    let afterAttend = await Event.findById(ev._id).lean();
    expect(afterAttend?.attendees?.length).toBe(1);

    await request(app).post(`/events/${ev._id}/unattend`).expect(200);
    const afterUnattend = await Event.findById(ev._id).lean();
    expect(afterUnattend?.attendees?.length).toBe(0);
});

it('GET /me/events returns only events created by the logged-in user', async () => {
    const MOCK_USER_ID = '66a6a6a6a6a6a6a6a6a6a6a6'; // same as in your auth mock

    // One event by the logged-in user
    await Event.create({
        name: 'Mine',
        category: 'music',
        dateTime: new Date(),
        locationName: 'A',
        creatorId: MOCK_USER_ID
    });

    // One event by someone else
    await Event.create({
        name: 'Not Mine',
        category: 'music',
        dateTime: new Date(),
        locationName: 'B',
        creatorId: new mongoose.Types.ObjectId()
    });

    const res = await request(app).get('/me/events').expect(200);
    expect(Array.isArray(res.body)).toBe(true);
    const names = res.body.map((x: any) => x.name);
    expect(names).toContain('Mine');
    expect(names).not.toContain('Not Mine');
});

