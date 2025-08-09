import { Router } from 'express';
export const router = Router();

router.get('/', (_req, res) => {
    res.status(200).json({
        status: 'ok',
        service: 'event-tracker-api',
        time: new Date().toISOString()
    });
});