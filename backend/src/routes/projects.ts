
import { Hono } from 'hono';
import { db } from '../db/index.js';
import { projects, tasks, teamMembers, projectMembers } from '../db/schema.js';
import { eq, and } from 'drizzle-orm';

const app = new Hono<{
    Variables: {
        jwtPayload: {
            id: string;
            username: string;
        }
    }
}>();

// Get Project by ID
app.get('/:id', async (c) => {
    const id = c.req.param('id');
    const user = c.get('jwtPayload');

    const [project] = await db.select().from(projects).where(eq(projects.id, id));

    if (!project) {
        return c.json({ error: 'Project not found' }, 404);
    }

    // Verify team membership for access
    const [member] = await db.select().from(teamMembers)
        .where(and(eq(teamMembers.teamId, project.teamId), eq(teamMembers.userId, user.id)));

    if (!member) {
        return c.json({ error: 'Access denied' }, 403);
    }

    return c.json(project);
});

// Update Project
app.put('/:id', async (c) => {
    const id = c.req.param('id');
    const user = c.get('jwtPayload');
    const { name, description, status, memberIds } = await c.req.json();

    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    if (!project) return c.json({ error: 'Project not found' }, 404);

    const [member] = await db.select().from(teamMembers)
        .where(and(eq(teamMembers.teamId, project.teamId), eq(teamMembers.userId, user.id)));

    if (!member) return c.json({ error: 'Access denied' }, 403);

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;

    if (Object.keys(updateData).length > 0) {
        await db.update(projects).set(updateData).where(eq(projects.id, id));
    }

    if (memberIds && Array.isArray(memberIds)) {
        await db.delete(projectMembers).where(eq(projectMembers.projectId, id));
        const uniqueMembers = [...new Set(memberIds as string[])];
        if (uniqueMembers.length > 0) {
            await db.insert(projectMembers).values(
                uniqueMembers.map(uid => ({
                    projectId: id,
                    userId: uid,
                    role: 'member'
                }))
            );
        }
    }

    return c.json({ success: true });
});

// Get Tasks for a Project
app.get('/:id/tasks', async (c) => {
    const id = c.req.param('id');
    const user = c.get('jwtPayload');

    const [project] = await db.select().from(projects).where(eq(projects.id, id));

    if (!project) {
        return c.json({ error: 'Project not found' }, 404);
    }

    // Verify team membership
    const [member] = await db.select().from(teamMembers)
        .where(and(eq(teamMembers.teamId, project.teamId), eq(teamMembers.userId, user.id)));

    if (!member) {
        return c.json({ error: 'Access denied' }, 403);
    }

    const projectTasks = await db.select().from(tasks).where(eq(tasks.projectId, id));

    return c.json(projectTasks);
});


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

    if (!name) return c.json({ error: 'Name is required' }, 400);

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
