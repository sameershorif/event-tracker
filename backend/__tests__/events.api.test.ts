import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app';
import { Event } from '../src/models/Event';

let mongo: MongoMemoryServer;

beforeAll(async () => {
    // Start in-memory Mongo and connect Mongoose to it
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

it('GET /health returns ok', async () => {
    const res = await request(app).get('/health').expect(200);
    // Your endpoint returns { service, status: 'ok', time }
    expect(res.body).toMatchObject({ status: 'ok' });
    expect(typeof res.body.service).toBe('string');
    expect(new Date(res.body.time).toString()).not.toBe('Invalid Date');
});

it('GET /events returns an array and includes seeded event', async () => {
    // Seed one event directly into the DB
    await Event.create({
        name: 'Seeded',
        category: 'music',
        dateTime: new Date(),
        locationName: 'Hall A'
    });

    const res = await request(app).get('/events').expect(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0]).toHaveProperty('name', 'Seeded');
});
