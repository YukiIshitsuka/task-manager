
import { Hono } from 'hono';
import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { like } from 'drizzle-orm';

const app = new Hono<{
    Variables: {
        userId: string
    }
}>();

// List Users (Search)
app.get('/', async (c) => {
    const { q } = c.req.query();

    let query = db.select({
        id: users.id,
        username: users.username
    }).from(users).$dynamic();

    if (q) {
        query = query.where(like(users.username, `%${q}%`));
    }

    const result = await query.limit(20);
    return c.json(result);
});

export default app;
