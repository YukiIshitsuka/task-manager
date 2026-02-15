
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Container, Typography, Button, Grid, Paper, List, ListItem, ListItemText, Checkbox, IconButton, Breadcrumbs, Box, Chip, Tabs, Tab, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import type { Task, Project, User } from '../types';
import { TaskModal } from '../components/TaskModal';
import { TaskGantt } from '../components/TaskGantt';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const ProjectDetails: React.FC = () => {
    const { teamId, projectId } = useParams<{ teamId: string, projectId: string }>();
    const [project, setProject] = useState<Project | null>(null);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [members, setMembers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [viewMode, setViewMode] = useState<'list' | 'gantt'>('list');
    const [filterUser, setFilterUser] = useState<string>('');

    useEffect(() => {
        if (projectId && teamId) {
            fetchProjectData();
            fetchMembers();
        }
    }, [projectId, teamId]);

    const fetchProjectData = async () => {
        try {
            // Fetch Project Details
            const projectRes = await fetch(`${API_URL}/projects/${projectId}`, { credentials: 'include' });
            if (projectRes.ok) {
                setProject(await projectRes.json());
            }

            // Fetch Tasks
            const tasksRes = await fetch(`${API_URL}/projects/${projectId}/tasks`, { credentials: 'include' });
            if (tasksRes.ok) {
                setTasks(await tasksRes.json());
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const fetchMembers = async () => {
        try {
            // We need team members for assignment
            const res = await fetch(`${API_URL}/teams/${teamId}/members`, { credentials: 'include' });
            if (res.ok) {
                setMembers(await res.json());
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleCreateClick = () => {
        setEditingTask(null);
        setModalOpen(true);
    };

    const handleEditClick = (task: Task) => {
        setEditingTask(task);
        setModalOpen(true);
    };

    const handleSaveTask = async (taskData: Partial<Task>) => {
        try {
            if (taskData.id) {
                // Update
                const res = await fetch(`${API_URL}/tasks/${taskData.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(taskData),
                    credentials: 'include'
                });
                if (!res.ok) throw new Error('Failed to update');
            } else {
                // Create
                const res = await fetch(`${API_URL}/teams/${teamId}/tasks`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...taskData, projectId }),
                    credentials: 'include'
                });
                if (!res.ok) throw new Error('Failed to create');
            }
            fetchProjectData();
        } catch (e) {
            console.error(e);
            alert('Operation failed');
        }
    };

    const handleDeleteTask = async (taskId: string) => {
        if (!confirm('Are you sure you want to delete this task?')) return;
        try {
            await fetch(`${API_URL}/tasks/${taskId}`, {
                method: 'DELETE',
                credentials: 'include'
            });
            fetchProjectData();
        } catch (e) {
            console.error(e);
        }
    };

    const handleToggleComplete = async (task: Task) => {
        // Toggle UI immediately (optimistic)
        const updatedTask = { ...task, completed: !task.completed };
        setTasks(prev => prev.map(t => t.id === task.id ? updatedTask : t));

        try {
            await fetch(`${API_URL}/tasks/${task.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ completed: !task.completed }),
                credentials: 'include'
            });
        } catch (e) {
            console.error(e);
            // Revert on error
            setTasks(prev => prev.map(t => t.id === task.id ? task : t));
        }
    };

    const filteredTasks = tasks.filter(task => {
        if (!filterUser) return true;
        return task.assigneeIds?.includes(filterUser);
    });

    if (loading) return <Typography>Loading...</Typography>;
    if (!project) return <Typography>Project not found.</Typography>;

    return (
        <Container maxWidth="lg" sx={{ mt: 4 }}>
            <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 3 }}>
                <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}>Dashboard</Link>
                <Link to={`/teams/${teamId}`} style={{ color: 'inherit', textDecoration: 'none' }}>Team</Link>
                <Typography color="text.primary">{project.name}</Typography>
            </Breadcrumbs>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box>
                    <Typography variant="h4" component="h1">{project.name}</Typography>
                    <Typography variant="subtitle1" color="text.secondary">{project.description}</Typography>
                </Box>
                <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreateClick}>
                    Add Task
                </Button>
            </Box>

            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Tabs value={viewMode} onChange={(_, val) => setViewMode(val)} aria-label="project views">
                    <Tab label="List" value="list" />
                    <Tab label="Gantt Chart" value="gantt" />
                </Tabs>
                <Box sx={{ minWidth: 200 }}>
                    <FormControl fullWidth size="small">
                        <InputLabel id="filter-user-label">Filter by User</InputLabel>
                        <Select
                            labelId="filter-user-label"
                            value={filterUser}
                            label="Filter by User"
                            onChange={(e) => setFilterUser(e.target.value)}
                        >
                            <MenuItem value="">
                                <em>All Users</em>
                            </MenuItem>
                            {members.map((member) => (
                                <MenuItem key={member.id} value={member.id}>{member.username}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Box>
            </Box>

            <Grid container spacing={3}>
                <Grid size={12}>
                    <Paper sx={{ p: viewMode === 'gantt' ? 2 : 0 }}>
                        {viewMode === 'list' ? (
                            <List>
                                {filteredTasks.map(task => {
                                    const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !task.completed;
                                    return (
                                        <ListItem
                                            key={task.id}
                                            divider
                                            secondaryAction={
                                                <Box>
                                                    <IconButton edge="end" aria-label="edit" onClick={() => handleEditClick(task)} sx={{ mr: 1 }}>
                                                        <EditIcon />
                                                    </IconButton>
                                                    <IconButton edge="end" aria-label="delete" onClick={() => handleDeleteTask(task.id)}>
                                                        <DeleteIcon />
                                                    </IconButton>
                                                </Box>
                                            }
                                        >
                                            <Checkbox
                                                edge="start"
                                                checked={task.completed}
                                                onChange={() => handleToggleComplete(task)}
                                                tabIndex={-1}
                                                disableRipple
                                            />
                                            <ListItemText
                                                primary={
                                                    <Typography
                                                        variant="body1"
                                                        sx={{ textDecoration: task.completed ? 'line-through' : 'none', color: task.completed ? 'text.secondary' : 'text.primary' }}
                                                    >
                                                        {task.title}
                                                    </Typography>
                                                }
                                                secondary={
                                                    <React.Fragment>
                                                        <Typography variant="body2" component="span" display="block">
                                                            {task.description}
                                                        </Typography>
                                                        <Box sx={{ mt: 1, display: 'flex', gap: 1, alignItems: 'center' }}>
                                                            {task.dueDate && (
                                                                <Chip
                                                                    size="small"
                                                                    label={`Due: ${new Date(task.dueDate).toLocaleDateString()}`}
                                                                    color={isOverdue ? 'error' : 'default'}
                                                                    variant={isOverdue ? 'filled' : 'outlined'}
                                                                />
                                                            )}
                                                            {task.assigneeIds && task.assigneeIds.length > 0 && (
                                                                <Box sx={{ display: 'flex', gap: 0.5 }}>
                                                                    {task.assigneeIds.map(uid => {
                                                                        const m = members.find(u => u.id === uid);
                                                                        return m ? (
                                                                            <Chip
                                                                                key={uid}
                                                                                size="small"
                                                                                avatar={<Box sx={{ width: 24, height: 24, borderRadius: '50%', bgcolor: 'primary.main', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10 }}>{m.username[0].toUpperCase()}</Box>}
                                                                                label={m.username}
                                                                            />
                                                                        ) : null;
                                                                    })}
                                                                </Box>
                                                            )}
                                                        </Box>
                                                    </React.Fragment>
                                                }
                                            />
                                        </ListItem>
                                    );
                                })}
                                {filteredTasks.length === 0 && (
                                    <ListItem>
                                        <ListItemText primary="No tasks found." />
                                    </ListItem>
                                )}
                            </List>
                        ) : (
                            <TaskGantt tasks={filteredTasks} onTaskClick={handleEditClick} />
                        )}
                    </Paper>
                </Grid>
            </Grid>

            {/* Task Modal */}
            <TaskModal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                onSave={handleSaveTask}
                task={editingTask as any}
                members={members}
            />
        </Container>
    );
};
