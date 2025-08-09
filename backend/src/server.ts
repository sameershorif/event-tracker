import app from './app';
import { env } from './config/env';
import { connectDB } from './config/db';

const start = async () => {
    await connectDB();
    app.listen(env.PORT, () => {
        console.log(`API running on http://localhost:${env.PORT}`);
    });
};

start();