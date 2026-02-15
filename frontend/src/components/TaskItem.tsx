import React from 'react';
import type { Task } from '../types';

interface TaskItemProps {
    task: Task;
    onToggle: (id: string, completed: boolean) => void;
    onDelete: (id: string) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task, onToggle, onDelete }) => {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '5px', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}>
            <input
                type="checkbox"
                checked={task.completed}
                onChange={(e) => onToggle(task.id, e.target.checked)}
            />
            <span style={{ textDecoration: task.completed ? 'line-through' : 'none', flex: 1 }}>
                {task.title}
            </span>
            <button onClick={() => onDelete(task.id)} style={{ background: '#ff4444', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}>
                削除
            </button>
        </div>
    );
};
