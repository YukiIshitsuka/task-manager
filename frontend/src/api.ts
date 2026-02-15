import type { Task, User, Project } from './types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const getHeaders = (token: string) => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
});

export const fetchTeamTasks = async (teamId: string, token: string): Promise<Task[]> => {
    const response = await fetch(`${API_URL}/teams/${teamId}/tasks`, {
        headers: getHeaders(token),
    });
    if (!response.ok) {
        throw new Error('Failed to fetch tasks');
    }
    return response.json();
};

export const fetchTasks = async (filters: { teamId?: string, projectId?: string, assigneeId?: string }, token: string): Promise<Task[]> => {
    const params = new URLSearchParams();
    if (filters.teamId) params.append('teamId', filters.teamId);
    if (filters.projectId) params.append('projectId', filters.projectId);
    if (filters.assigneeId) params.append('assigneeId', filters.assigneeId);

    const response = await fetch(`${API_URL}/tasks?${params.toString()}`, {
        headers: getHeaders(token),
    });
    if (!response.ok) {
        throw new Error('Failed to fetch tasks');
    }
    return response.json();
};

export const fetchTeamMembers = async (teamId: string, token: string): Promise<User[]> => {
    const response = await fetch(`${API_URL}/teams/${teamId}/members`, {
        headers: getHeaders(token),
    });
    if (!response.ok) {
        throw new Error('Failed to fetch members');
    }
    return response.json();
};

export const fetchTeamProjects = async (teamId: string, token: string): Promise<Project[]> => {
    const response = await fetch(`${API_URL}/teams/${teamId}/projects`, {
        headers: getHeaders(token),
    });
    if (!response.ok) {
        throw new Error('Failed to fetch projects');
    }
    return response.json();
};

export const createTeamTask = async (teamId: string, title: string, token: string): Promise<Task> => {
    const response = await fetch(`${API_URL}/teams/${teamId}/tasks`, {
        method: 'POST',
        headers: getHeaders(token),
        body: JSON.stringify({ title }),
    });
    if (!response.ok) {
        throw new Error('Failed to create task');
    }
    return response.json();
};

export const updateTask = async (id: string, completed: boolean, token: string): Promise<Task> => {
    const response = await fetch(`${API_URL}/tasks/${id}`, {
        method: 'PUT',
        headers: getHeaders(token),
        body: JSON.stringify({ completed }),
    });
    if (!response.ok) {
        throw new Error('Failed to update task');
    }
    return response.json();
};

export const deleteTask = async (id: string, token: string): Promise<void> => {
    const response = await fetch(`${API_URL}/tasks/${id}`, {
        method: 'DELETE',
        headers: getHeaders(token),
    });
    if (!response.ok) {
        throw new Error('Failed to delete task');
    }
};
