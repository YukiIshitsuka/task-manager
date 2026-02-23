export interface Task {
    id: string;
    title: string;
    description?: string;
    completed: boolean;
    startDate?: string | null; // Date strings from API
    dueDate?: string | null;
    assigneeIds?: string[];
    projectId?: string;
    teamId: string;
}

export interface Project {
    id: string;
    name: string;
    description: string;
    status: string;
    teamId: string;
}

export interface User {
    id: string;
    username: string;
}
