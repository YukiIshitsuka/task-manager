import { Hono } from 'hono';
import { db } from '../db/index.js';
import { tasks, teamMembers, taskAssignments } from '../db/schema.js';
import { eq, and } from 'drizzle-orm';
const app = new Hono();
// Helper to check if user has access to the task (via team membership)
// Returns the task if access is granted, or throws/returns null
async function checkTaskAccess(taskId, userId) {
    const [task] = await db.select().from(tasks).where(eq(tasks.id, taskId));
    if (!task)
        return null;
    const [member] = await db.select().from(teamMembers)
        .where(and(eq(teamMembers.teamId, task.teamId), eq(teamMembers.userId, userId)));
    if (!member)
        return null;
    return task;
}
// Update Task
app.put('/:id', async (c) => {
    const taskId = c.req.param('id');
    const user = c.get('jwtPayload');
    // Check access
    const task = await checkTaskAccess(taskId, user.id);
    if (!task) {
        return c.json({ error: 'Task not found or access denied' }, 404);
    }
    const { title, description, completed, startDate, dueDate, assigneeIds } = await c.req.json();
    try {
        const [updatedTask] = await db.update(tasks)
            .set({
            title: title !== undefined ? title : undefined,
            description: description !== undefined ? description : undefined,
            completed: completed !== undefined ? completed : undefined,
            startDate: startDate ? new Date(startDate) : (startDate === null ? null : undefined),
            dueDate: dueDate ? new Date(dueDate) : (dueDate === null ? null : undefined),
        })
            .where(eq(tasks.id, taskId))
            .returning();
        // Update assignees if provided
        if (assigneeIds && Array.isArray(assigneeIds)) {
            // Transaction-like: delete existing assignments for this task, then insert new ones
            // Note: Drizzle transaction support exists but for simplicity in this step we do it sequentially or use batch if available.
            // A simple delete-then-insert strategy is fine for now.
            await db.delete(taskAssignments).where(eq(taskAssignments.taskId, taskId));
            if (assigneeIds.length > 0) {
                await db.insert(taskAssignments).values(assigneeIds.map((uid) => ({
                    taskId: taskId,
                    userId: uid
                })));
            }
        }
        return c.json(updatedTask);
    }
    catch (error) {
        console.error('Update task error:', error);
        return c.json({ error: 'Failed to update task' }, 500);
    }
});
// Delete Task
app.delete('/:id', async (c) => {
    const taskId = c.req.param('id');
    const user = c.get('jwtPayload');
    // Check access
    const task = await checkTaskAccess(taskId, user.id);
    if (!task) {
        return c.json({ error: 'Task not found or access denied' }, 404);
    }
    try {
        await db.delete(tasks).where(eq(tasks.id, taskId));
        return c.json({ message: 'Task deleted successfully' });
    }
    catch (error) {
        console.error('Delete task error:', error);
        return c.json({ error: 'Failed to delete task' }, 500);
    }
});
export default app;
//# sourceMappingURL=tasks.js.map