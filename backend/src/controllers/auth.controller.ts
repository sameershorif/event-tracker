import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { env } from '../config/env';

export const register = async (req: Request, res: Response) => {
    try {
        const { name, email, password } = req.body as { name: string; email: string; password: string };

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'name, email, and password are required' });
        }

        const existing = await User.findOne({ email });
        if (existing) return res.status(400).json({ message: 'Email already in use' });

        const passwordHash = await bcrypt.hash(password, 10);

        const user = await User.create({ name, email, passwordHash });
        res.status(201).json({ message: 'User registered successfully' });
    } catch (err: any) {
        res.status(400).json({ message: err.message });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body as { email: string; password: string };

        const user = await User.findOne({ email });
        if (!user) return res.status(401).json({ message: 'Invalid credentials' });

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

        const token = jwt.sign({ id: user._id }, env.JWT_SECRET, { expiresIn: '1d' });

        res.json({ token });
    } catch (err: any) {
        res.status(400).json({ message: err.message });
    }
};
