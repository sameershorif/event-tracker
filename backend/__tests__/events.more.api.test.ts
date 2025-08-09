import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app';
import { Event } from '../src/models/Event';

// Auth mock matching your routes (sets req.userId)
jest.mock('../src/middleware/auth', () => {
    const fake = (req: any, _res: any, next: any) => {
        req.userId = '66a6a6a6a6a6a6a6a6a6a6a6';
        next();
    };
    return {
        __esModule: true,
        default: fake,
        authMiddleware: fake,
        requireAuth: fake,
        optionalAuth: fake,
    };
});

let mongo: MongoMemoryServer;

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

it('POST /events → 400 when required fields are missing', async () => {
    const res = await request(app).post('/events').send({
        // missing name/dateTime/locationName
        category: 'music'
    }).expect(400);
    expect(res.body.message).toMatch(/required/i);
});

it('GET /events/:id → 404 when not found', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).get(`/events/${fakeId}`).expect(404);
    expect(res.body.message).toMatch(/not found/i);
});

it('GET /events supports category, date range, and q filters', async () => {
    // Seed a few events
    await Event.insertMany([
        { name: 'Guitar Night', category: 'music', dateTime: new Date('2025-01-01'), locationName: 'Hall' },
        { name: 'Math Study',   category: 'study', dateTime: new Date('2025-02-01'), locationName: 'Room 2' },
        { name: 'Club Meet',    category: 'clubs', dateTime: new Date('2025-03-01'), locationName: 'Cafe' },
    ]);

    // category filter
    let res = await request(app).get('/events').query({ category: 'study' }).expect(200);
    expect(res.body.map((e: any) => e.category)).toEqual(['study']);

    // date range filter
    res = await request(app).get('/events').query({ from: '2025-02-01', to: '2025-03-15' }).expect(200);
    expect(res.body.length).toBe(2);

    // q text search (name/location/description)
    res = await request(app).get('/events').query({ q: 'Guitar' }).expect(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].name).toBe('Guitar Night');
});

it('POST /events/:id/attend twice → second call 400 "Already attending"', async () => {
    const ev = await Event.create({
        name: 'Once', category: 'music', dateTime: new Date(), locationName: 'A'
    });

    await request(app).post(`/events/${ev._id}/attend`).expect(200);
    const res2 = await request(app).post(`/events/${ev._id}/attend`).expect(400);
    expect(res2.body.message).toMatch(/already attending/i);
});

it('DELETE /events/:id → 204 for owner, 403 for non-owner', async () => {
    // Owner creates
    const ownerId = new mongoose.Types.ObjectId('66a6a6a6a6a6a6a6a6a6a6a6');
    const ev = await Event.create({
        name: 'KillMe', category: 'music', dateTime: new Date(), locationName: 'A', creatorId: ownerId
    });

    // Owner can delete
    await request(app).delete(`/events/${ev._id}`).expect(204);

    // Recreate same name by someone else
    const otherId = new mongoose.Types.ObjectId('66b7b7b7b7b7b7b7b7b7b7b7');
    const ev2 = await Event.create({
        name: 'KillMe2', category: 'music', dateTime: new Date(), locationName: 'A', creatorId: otherId
    });

    // Our mocked req.userId is ownerId, so deleting otherId's event should 403
    const res = await request(app).delete(`/events/${ev2._id}`).expect(403);
    expect(res.body.message).toMatch(/forbidden/i);
});
