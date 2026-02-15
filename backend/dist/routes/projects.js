import { Hono } from 'hono';
import { db } from '../db/index.js';
import { projects } from '../db/schema.js';
import { eq } from 'drizzle-orm';
const app = new Hono();
// List Projects for a Team
app.get('/:teamId/projects', async (c) => {
    const teamId = c.req.param('teamId');
    // TODO: Validate user is member of team
    const teamProjects = await db.select().from(projects)
        .where(eq(projects.teamId, teamId));
    return c.json(teamProjects);
});
// Create Project in a Team
app.post('/:teamId/projects', async (c) => {
    const teamId = c.req.param('teamId');
    const { name, description } = await c.req.json();
    if (!name)
        return c.json({ error: 'Name is required' }, 400);
    const [newProject] = await db.insert(projects)
        .values({
        name,
        description,
        teamId,
    })
        .returning();
    return c.json(newProject);
});
export default app;
//# sourceMappingURL=projects.js.map