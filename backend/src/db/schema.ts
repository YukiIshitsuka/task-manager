
import { pgTable, text, boolean, uuid, timestamp, uniqueIndex, primaryKey } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const users = pgTable('users', {
    id: uuid('id').defaultRandom().primaryKey(),
    username: text('username').notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const teams = pgTable('teams', {
    id: uuid('id').defaultRandom().primaryKey(),
    name: text('name').notNull(),
    createdBy: uuid('created_by').references(() => users.id).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const teamMembers = pgTable('team_members', {
    id: uuid('id').defaultRandom().primaryKey(),
    teamId: uuid('team_id').references(() => teams.id).notNull(),
    userId: uuid('user_id').references(() => users.id).notNull(),
    role: text('role').default('member').notNull(), // 'owner', 'member'
    joinedAt: timestamp('joined_at').defaultNow().notNull(),
}, (t) => {
    return {
        unq: uniqueIndex('team_members_unq').on(t.teamId, t.userId),
    }
});

export const tasks = pgTable('tasks', {
    id: uuid('id').defaultRandom().primaryKey(),
    title: text('title').notNull(),
    completed: boolean('completed').default(false).notNull(),
    description: text('description'),
    startDate: timestamp('start_date'),
    dueDate: timestamp('due_date'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    teamId: uuid('team_id').references(() => teams.id).notNull(), // Keep for ownership/query ease
    projectId: uuid('project_id').references(() => projects.id), // Nullable if task not in project? Let's make it optional for now.
});

export const projects = pgTable('projects', {
    id: uuid('id').defaultRandom().primaryKey(),
    name: text('name').notNull(),
    description: text('description'),
    status: text('status').default('active').notNull(),
    teamId: uuid('team_id').references(() => teams.id).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const taskAssignments = pgTable('task_assignments', {
    taskId: uuid('task_id').references(() => tasks.id).notNull(),
    userId: uuid('user_id').references(() => users.id).notNull(),
}, (t) => ({
    pk: primaryKey({ columns: [t.taskId, t.userId] }),
}));

export const projectMembers = pgTable('project_members', {
    projectId: uuid('project_id').references(() => projects.id).notNull(),
    userId: uuid('user_id').references(() => users.id).notNull(),
    role: text('role').default('member').notNull(),
    joinedAt: timestamp('joined_at').defaultNow().notNull(),
}, (t) => ({
    pk: primaryKey({ columns: [t.projectId, t.userId] }),
}));

// Relations
export const tasksRelations = relations(tasks, ({ one, many }) => ({
    team: one(teams, {
        fields: [tasks.teamId],
        references: [teams.id],
    }),
    project: one(projects, {
        fields: [tasks.projectId],
        references: [projects.id],
    }),
    assignees: many(taskAssignments),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
    team: one(teams, {
        fields: [projects.teamId],
        references: [teams.id],
    }),
    tasks: many(tasks),
    members: many(projectMembers),
}));

export const taskAssignmentsRelations = relations(taskAssignments, ({ one }) => ({
    task: one(tasks, {
        fields: [taskAssignments.taskId],
        references: [tasks.id],
    }),
    user: one(users, {
        fields: [taskAssignments.userId],
        references: [users.id],
    }),
}));

export const projectMembersRelations = relations(projectMembers, ({ one }) => ({
    project: one(projects, {
        fields: [projectMembers.projectId],
        references: [projects.id],
    }),
    user: one(users, {
        fields: [projectMembers.userId],
        references: [users.id],
    }),
}));
