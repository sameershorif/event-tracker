import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

// ✔️ Auth mock that does NOT set req.userId → triggers 401 branch
jest.mock('../src/middleware/auth', () => {
    const fake = (_req:any,_res:any,next:any) => { next(); };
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

it('POST /events → 401 when unauthenticated', async () => {
    await request(app).post('/events').send({
        name: 'X', category: 'music', dateTime: new Date().toISOString(), locationName: 'Hall'
    }).expect(401);
});
