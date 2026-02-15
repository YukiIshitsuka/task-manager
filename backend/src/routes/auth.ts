
import { Hono } from 'hono';
import { setCookie, deleteCookie } from 'hono/cookie';
import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { sign } from 'hono/jwt';
import * as bcrypt from 'bcryptjs';

const auth = new Hono<{
    Variables: {
        userId: string
    }
}>();

const JWT_SECRET = process.env.JWT_SECRET || 'secret-key';

auth.post('/register', async (c) => {
    const { username, password } = await c.req.json();

    if (!username || !password) {
        return c.json({ error: 'Username and password are required' }, 400);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    try {
        const [newUser] = await db.insert(users).values({
            username,
            passwordHash: hashedPassword,
        }).returning();

        return c.json({ id: newUser.id, username: newUser.username }, 201);
    } catch (error) {
        console.error('Registration error:', error);
        if (error instanceof Error && (error as any).code === '23505') { // Unique violation code for Postgres
            return c.json({ error: 'Username already exists' }, 409);
        }
        return c.json({ error: 'Registration failed' }, 500);
    }
});

auth.post('/login', async (c) => {
    const { username, password } = await c.req.json();

    const [user] = await db.select().from(users).where(eq(users.username, username));

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        return c.json({ error: 'Invalid credentials' }, 401);
    }
    const payload = {
        id: user.id,
        username: user.username,
        exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7, // 7 days
    };
    const token = await sign(payload, process.env.JWT_SECRET || 'secret-key', 'HS256');

    setCookie(c, 'auth_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'Lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7,
    });

    return c.json({ message: 'Login successful', user: { id: user.id, username: user.username } });
});

// Check Auth
auth.get('/me', (c) => {
    const payload = c.get('jwtPayload');
    if (!payload) {
        return c.json({ user: null }, 401);
    }
    return c.json({ user: { id: payload.id, username: payload.username } });
});

// Logout
auth.post('/logout', (c) => {
    deleteCookie(c, 'auth_token');
    return c.json({ message: 'Logout successful' });
});

export default auth;
