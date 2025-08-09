import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

// ✔️ Auth mock that SETS req.userId so controllers can reach the 404 branch
jest.mock('../src/middleware/auth', () => {
    const fake = (req:any,_res:any,next:any) => { req.userId = '66a6a6a6a6a6a6a6a6a6a6a6'; next(); };
    return { __esModule: true, default: fake, authMiddleware: fake, requireAuth: fake, optionalAuth: fake };
});

import app from '../src/app';

let mongo: MongoMemoryServer;

beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
});

afterAll(async () => {
    await mongoose.connection.close();
    await mongo.stop();
});

it('PATCH /events/:id → 404 when event does not exist (valid ObjectId)', async () => {
    const id = new mongoose.Types.ObjectId().toString();
    await request(app).patch(`/events/${id}`).send({ name: 'Edit' }).expect(404);
});

it('POST /events/:id/attend → 404 when event does not exist (valid ObjectId)', async () => {
    const id = new mongoose.Types.ObjectId().toString();
    await request(app).post(`/events/${id}/attend`).expect(404);
});
