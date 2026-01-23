import express from 'express';
import cors from 'cors';
import { Client } from 'pg';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

dotenv.config();

const app = express();
app.use(cors({
    origin: process.env.CLIENT_URL || '*', // Allow specific domain in prod, all in dev
    credentials: true
}));
app.use(express.json());

// Request Logger
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// Database Client (Pooled for serverless is ideal, but using single client for now)
const getClient = () => {
    return new Client({
        connectionString: process.env.DATABASE_URL
    });
};

const SECRET_KEY = process.env.JWT_SECRET!;

// Middleware to verify JWT
const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.sendStatus(401);

    jwt.verify(token, SECRET_KEY, (err: any, user: any) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

// --- AUTH ROUTES ---

// POST /api/auth/signup
app.post('/api/auth/signup', async (req, res) => {
    const { email, password } = req.body;
    const client = getClient();
    try {
        await client.connect();

        // Check if exists
        const checkRes = await client.query('SELECT * FROM users WHERE email = $1', [email]);
        if (checkRes.rows.length > 0) {
            return res.status(400).json({ error: 'User already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const result = await client.query(
            'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email',
            [email, hashedPassword]
        );

        const user = result.rows[0];
        const token = jwt.sign({ id: user.id, email: user.email }, SECRET_KEY);
        res.json({ token, user });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    } finally {
        await client.end();
    }
});

// POST /api/auth/signin
app.post('/api/auth/signin', async (req, res) => {
    const { email, password } = req.body;
    const client = getClient();
    try {
        await client.connect();
        const result = await client.query('SELECT * FROM users WHERE email = $1', [email]);

        if (result.rows.length === 0) return res.status(400).json({ error: 'User not found' });

        const user = result.rows[0];
        const validPassword = await bcrypt.compare(password, user.password_hash);
        if (!validPassword) return res.status(400).json({ error: 'Invalid password' });

        const token = jwt.sign({ id: user.id, email: user.email }, SECRET_KEY);
        res.json({ token, user: { id: user.id, email: user.email } });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    } finally {
        await client.end();
    }
});

// --- HABIT ROUTES ---

// GET /api/habits
app.get('/api/habits', authenticateToken, async (req: any, res) => {
    const client = getClient();
    try {
        await client.connect();
        const result = await client.query('SELECT * FROM habits WHERE user_id = $1 ORDER BY created_at ASC', [req.user.id]);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch habits' });
    } finally {
        await client.end();
    }
});

// POST /api/habits
app.post('/api/habits', authenticateToken, async (req: any, res) => {
    const { name } = req.body;
    const client = getClient();
    try {
        await client.connect();
        const result = await client.query(
            'INSERT INTO habits (user_id, name) VALUES ($1, $2) RETURNING *',
            [req.user.id, name]
        );
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create habit' });
    } finally {
        await client.end();
    }
});

// --- LOG ROUTES ---

// GET /api/logs
app.get('/api/logs', authenticateToken, async (req: any, res) => {
    const client = getClient();
    try {
        await client.connect();
        // Return logs as a flat list, frontend will index them
        const result = await client.query(`
            SELECT hl.* FROM habit_logs hl
            JOIN habits h ON hl.habit_id = h.id
            WHERE h.user_id = $1
        `, [req.user.id]);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch logs' });
    } finally {
        await client.end();
    }
});

// POST /api/logs (Toggle)
app.post('/api/logs', authenticateToken, async (req: any, res) => {
    const { habitId, date, status } = req.body;
    const client = getClient();
    try {
        await client.connect();

        // Verify habit belongs to user
        const habitCheck = await client.query('SELECT * FROM habits WHERE id = $1 AND user_id = $2', [habitId, req.user.id]);
        if (habitCheck.rows.length === 0) return res.sendStatus(403);

        if (status === null) {
            // Delete log if status cleared
            await client.query('DELETE FROM habit_logs WHERE habit_id = $1 AND date = $2', [habitId, date]);
            res.json({ success: true, status: null });
        } else {
            // Upsert
            const result = await client.query(`
                INSERT INTO habit_logs (habit_id, date, status)
                VALUES ($1, $2, $3)
                ON CONFLICT (habit_id, date)
                DO UPDATE SET status = $3
                RETURNING *
            `, [habitId, date, status]);
            res.json(result.rows[0]);
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to update log' });
    } finally {
        await client.end();
    }
});


// --- TIME TRACKER ROUTES ---

// Initialize Time Tracker Table
const initTimeTrackerDB = async () => {
    const client = getClient();
    try {
        await client.connect();
        // Initialize table if not exists (Safe for production)
        await client.query(`
            CREATE TABLE IF NOT EXISTS pomodoro_sessions (
                id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
                user_id UUID REFERENCES users(id) ON DELETE CASCADE,
                start_time TIMESTAMP WITH TIME ZONE NOT NULL,
                end_time TIMESTAMP WITH TIME ZONE NOT NULL,
                duration INTEGER NOT NULL,
                label VARCHAR(50) NOT NULL,
                completed BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
        `);
    } catch (error) {
        console.error('Failed to init Time Tracker DB', error);
    } finally {
        await client.end();
    }
};
initTimeTrackerDB();

app.get('/api/sessions', authenticateToken, async (req: any, res) => {
    const client = getClient();
    try {
        await client.connect();
        const result = await client.query(`
            SELECT 
                id, 
                user_id as "userId", 
                start_time as "startTime", 
                end_time as "endTime", 
                duration, 
                label, 
                completed, 
                created_at as "createdAt"
            FROM pomodoro_sessions 
            WHERE user_id = $1 
            ORDER BY end_time DESC 
            LIMIT 50
        `, [req.user.id]);
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch sessions' });
    } finally {
        await client.end();
    }
});

app.post('/api/sessions', authenticateToken, async (req: any, res) => {
    const { startTime, endTime, duration, label, completed } = req.body;

    // Validation
    if (!duration || typeof duration !== 'number' || duration <= 0) {
        return res.status(400).json({ error: 'Invalid duration' });
    }
    if (!['FOCUS', 'SHORT_BREAK', 'LONG_BREAK'].includes(label)) {
        return res.status(400).json({ error: 'Invalid label' });
    }

    const client = getClient();
    try {
        await client.connect();
        const result = await client.query(`
            INSERT INTO pomodoro_sessions (user_id, start_time, end_time, duration, label, completed)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING 
                id, 
                user_id as "userId", 
                start_time as "startTime", 
                end_time as "endTime", 
                duration, 
                label, 
                completed, 
                created_at as "createdAt"
        `, [req.user.id, startTime, endTime, duration, label, completed]);
        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed' });
    } finally {
        await client.end();
    }
});

// Local dev server
if (process.env.NODE_ENV !== 'production') {
    const PORT = 3001;
    app.listen(PORT, () => {
        console.log(`Backend running on http://localhost:${PORT}`);
    });
}

export default app;
