import { Hono } from 'hono';
import { db } from '../db/index.js';
import { teams, teamMembers, users, projects } from '../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { tasks, taskAssignments } from '../db/schema.js';
const app = new Hono();
// Create Team
app.post('/', async (c) => {
    const payload = c.get('jwtPayload');
    const userId = payload.id;
    const { name } = await c.req.json();
    if (!name)
        return c.json({ error: 'Name is required' }, 400);
    const [newTeam] = await db.insert(teams).values({
        name,
        createdBy: userId,
    }).returning();
    // Add creator as owner
    await db.insert(teamMembers).values({
        teamId: newTeam.id,
        userId: userId,
        role: 'owner',
    });
    return c.json(newTeam, 201);
});
// List Teams
app.get('/', async (c) => {
    const payload = c.get('jwtPayload');
    const userId = payload.id;
    // Join teams and teamMembers to find teams the user belongs to
    const myTeams = await db.select({
        id: teams.id,
        name: teams.name,
        role: teamMembers.role,
    })
        .from(teamMembers)
        .innerJoin(teams, eq(teamMembers.teamId, teams.id))
        .where(eq(teamMembers.userId, userId));
    return c.json(myTeams);
});
// Add Member
app.post('/:id/members', async (c) => {
    const teamId = c.req.param('id');
    const { userId, role } = await c.req.json();
    // Check if current user is owner (simplified: anyone in team can add for now? No, should be owner)
    // For MVP, skipping strict permission checks, but normally check if c.get('userId') is owner of teamId.
    try {
        await db.insert(teamMembers).values({
            teamId,
            userId,
            role: role || 'member',
        });
        return c.json({ message: 'Member added' });
    }
    catch (e) {
        return c.json({ error: 'Failed to add member' }, 400);
    }
});
// Get Team Tasks
app.get('/:id/tasks', async (c) => {
    const teamId = c.req.param('id');
    // Verify membership
    const payload = c.get('jwtPayload');
    const userId = payload.id;
    const [member] = await db.select().from(teamMembers)
        .where(and(eq(teamMembers.teamId, teamId), eq(teamMembers.userId, userId)));
    if (!member)
        return c.json({ error: 'Not a member of this team' }, 403);
    const teamTasks = await db.select().from(tasks).where(eq(tasks.teamId, teamId));
    return c.json(teamTasks);
});
// Create Team Task
app.post('/:id/tasks', async (c) => {
    const teamId = c.req.param('id');
    const payload = c.get('jwtPayload');
    const userId = payload.id;
    const { title, description, startDate, dueDate, projectId, assigneeIds } = await c.req.json();
    const [member] = await db.select().from(teamMembers)
        .where(and(eq(teamMembers.teamId, teamId), eq(teamMembers.userId, userId)));
    if (!member)
        return c.json({ error: 'Not a member' }, 403);
    const [newTask] = await db.insert(tasks).values({
        title,
        description,
        startDate: startDate ? new Date(startDate) : null,
        dueDate: dueDate ? new Date(dueDate) : null,
        teamId,
        projectId: projectId || null,
        completed: false,
    }).returning();
    if (assigneeIds && Array.isArray(assigneeIds)) {
        await db.insert(taskAssignments).values(assigneeIds.map((uid) => ({
            taskId: newTask.id,
            userId: uid
        })));
    }
    return c.json(newTask);
});
// Get Team Members
app.get('/:id/members', async (c) => {
    const teamId = c.req.param('id');
    const members = await db.select({
        id: users.id,
        username: users.username
    })
        .from(teamMembers)
        .innerJoin(users, eq(teamMembers.userId, users.id))
        .where(eq(teamMembers.teamId, teamId));
    return c.json(members);
});
// List Projects for a Team (Moved from projects.ts)
app.get('/:id/projects', async (c) => {
    const teamId = c.req.param('id');
    const payload = c.get('jwtPayload');
    const userId = payload.id;
    // Verify membership
    const [member] = await db.select().from(teamMembers)
        .where(and(eq(teamMembers.teamId, teamId), eq(teamMembers.userId, userId)));
    if (!member)
        return c.json({ error: 'Not a member of this team' }, 403);
    const teamProjects = await db.select().from(projects)
        .where(eq(projects.teamId, teamId));
    return c.json(teamProjects);
});
// Create Project in a Team (Moved from projects.ts)
app.post('/:id/projects', async (c) => {
    const teamId = c.req.param('id');
    const payload = c.get('jwtPayload');
    const userId = payload.id;
    const { name, description } = await c.req.json();
    if (!name)
        return c.json({ error: 'Name is required' }, 400);
    // Verify membership
    const [member] = await db.select().from(teamMembers)
        .where(and(eq(teamMembers.teamId, teamId), eq(teamMembers.userId, userId)));
    if (!member)
        return c.json({ error: 'Not a member' }, 403);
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
//# sourceMappingURL=teams.js.map