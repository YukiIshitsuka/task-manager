
import React, { useEffect, useRef } from 'react';
import Gantt from 'frappe-gantt';
import type { Task } from '../types';
import { Box } from '@mui/material';
import '../assets/frappe-gantt.css';

interface TaskGanttProps {
    tasks: Task[];
    onTaskClick: (task: Task) => void;
    currentUserId?: string;
}

export const TaskGantt: React.FC<TaskGanttProps> = ({ tasks, onTaskClick, currentUserId }) => {
    const ganttRef = useRef<HTMLDivElement>(null);
    const ganttInstance = useRef<Gantt | null>(null);

    useEffect(() => {
        if (!ganttRef.current || tasks.length === 0) return;

        console.log('TaskGantt: Rendering with tasks', tasks.length);

        // Transform tasks for frappe-gantt
        const frappeTasks = tasks.map(t => {
            const start = t.startDate ? new Date(t.startDate) : new Date();
            // Simple default duration logic
            const end = t.dueDate ? new Date(t.dueDate) : new Date(start.getTime() + 24 * 60 * 60 * 1000);

            // Ensure end date is strictly after start date for frappe-gantt
            const validEnd = end > start ? end : new Date(start.getTime() + 24 * 60 * 60 * 1000);

            let customClass = '';
            if (t.completed) {
                customClass = 'gantt-task-completed';
            } else if (currentUserId && t.assigneeIds?.includes(currentUserId)) {
                customClass = 'gantt-task-own';
            } else if (currentUserId && t.assigneeIds && t.assigneeIds.length > 0) {
                customClass = 'gantt-task-others';
            }

            return {
                id: t.id,
                name: t.title,
                start: start.toISOString().split('T')[0], // YYYY-MM-DD
                end: validEnd.toISOString().split('T')[0],
                progress: t.completed ? 100 : 0,
                dependencies: '', // Future: Support dependencies
                custom_class: customClass // Optional custom styling
            };
        });

        // Initialize or update Gantt
        try {
            if (!ganttInstance.current) {
                ganttInstance.current = new Gantt(ganttRef.current, frappeTasks, {
                    on_click: (task: any) => {
                        const originalTask = tasks.find(t => t.id === task.id);
                        if (originalTask) onTaskClick(originalTask);
                    },
                    // on_date_change: (task, start, end) => {}, // Future: Support drag & drop updates
                    // on_progress_change: (task, progress) => {},
                    // on_view_change: (mode) => {},
                    view_mode: 'Day',
                    language: 'en'
                });
            } else {
                ganttInstance.current.refresh(frappeTasks);
            }
        } catch (e) {
            console.error('TaskGantt: Error initializing/refreshing Gantt', e);
        }

        // Cleanup isn't explicitly provided by frappe-gantt instance usually, but we can clear innerHTML if needed or just let React handle unmount.
        // However, better to just recreate on tasks change since refresh might be buggy with widely different datasets.

        return () => {
            // Keep instance if we rely on refresh, but strict mode might clear ref.
            // If we want to fully reset on unmount:
            // ganttInstance.current = null;
            // if (ganttRef.current) ganttRef.current.innerHTML = '';
        }

    }, [tasks, onTaskClick, currentUserId]);

    if (tasks.length === 0) {
        return <Box sx={{ p: 2 }}>No tasks to display in Gantt chart.</Box>;
    }

    return (
        <Box sx={{ overflowX: 'auto', p: 2 }}>
            <div ref={ganttRef} id="gantt-chart"></div>
            <style>
                {`
                    .gantt-task-completed .bar-progress { fill: #4caf50; }
                    .gantt-task-completed .bar { fill: #a5d6a7; stroke: #a5d6a7; }
                    .gantt-task-completed .bar-label { text-decoration: line-through; opacity: 0.7; }
                    .gantt-task-own .bar { fill: #2196f3; stroke: #2196f3; }
                    .gantt-task-others .bar { fill: #e0e0e0; stroke: #e0e0e0; }
                    .gantt .bar-label { fill: #333; }
                `}
            </style>
        </Box>
    );
};
