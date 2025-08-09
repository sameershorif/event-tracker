import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app';
import { Event } from '../src/models/Event';

jest.mock('../src/middleware/auth', () => {
    const fake = (req:any,_res:any,next:any)=>{ req.userId = '66a6a6a6a6a6a6a6a6a6a6a6'; next(); };
    return { __esModule:true, default:fake, authMiddleware:fake, requireAuth:fake, optionalAuth:fake };
});

let mongo: MongoMemoryServer;
beforeAll(async () => { mongo = await MongoMemoryServer.create(); await mongoose.connect(mongo.getUri()); });
afterEach(async () => {
    const db = mongoose.connection.db; if (!db) return;
    const cols = await db.collections(); await Promise.all(cols.map(c=>c.deleteMany({})));
});
afterAll(async () => { await mongoose.connection.close(); await mongo.stop(); });

it('GET /events supports only-from and only-to', async () => {
    await Event.insertMany([
        { name:'Jan', category:'music', dateTime:new Date('2025-01-10'), locationName:'A' },
        { name:'Mar', category:'music', dateTime:new Date('2025-03-10'), locationName:'B' }
    ]);

    let res = await request(app).get('/events').query({ from:'2025-02-01' }).expect(200);
    expect(res.body.map((e:any)=>e.name)).toEqual(['Mar']);

    res = await request(app).get('/events').query({ to:'2025-02-28' }).expect(200);
    expect(res.body.map((e:any)=>e.name)).toEqual(['Jan']);
});

it('GET /events/:id → 400 for invalid ObjectId', async () => {
    const res = await request(app).get('/events/not-an-id').expect(400);
    expect(res.body.message.toLowerCase()).toContain('failed');
});

it('PATCH /events/:id → 400 for invalid ObjectId', async () => {
    const res = await request(app).patch('/events/not-an-id').send({ name:'X' }).expect(400);
    expect(res.body.message.toLowerCase()).toContain('failed');
});

it('DELETE /events/:id → 400 for invalid ObjectId', async () => {
    const res = await request(app).delete('/events/not-an-id').expect(400);
    expect(res.body.message.toLowerCase()).toContain('failed');
});

it('POST /events/:id/unattend → 404 when event missing', async () => {
    const fake = new mongoose.Types.ObjectId().toString();
    const res = await request(app).post(`/events/${fake}/unattend`).expect(404);
    expect(res.body.message.toLowerCase()).toContain('not found');
});
