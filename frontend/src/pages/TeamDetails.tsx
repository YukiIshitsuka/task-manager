
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Container, Typography, Paper, Button, Grid, Breadcrumbs, Box } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { CreateProjectModal } from '../components/CreateProjectModal'; // Assume exists
import type { User, Task } from '../types';
import { TaskGantt } from '../components/TaskGantt';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

interface Project {
    id: string;
    name: string;
    description: string;
}

export const TeamDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [projects, setProjects] = useState<Project[]>([]);
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loadingTasks, setLoadingTasks] = useState(false);

    useEffect(() => {
        fetchProjects();
        fetchTeamTasks();
    }, [id]);

    const fetchProjects = async () => {
        try {
            const res = await fetch(`${API_URL}/teams/${id}/projects`, { credentials: 'include' });
            if (res.ok) {
                setProjects(await res.json());
            }
        } catch (e) {
            console.error(e);
        }
    };

    const fetchTeamTasks = async () => {
        setLoadingTasks(true);
        try {
            const res = await fetch(`${API_URL}/tasks?teamId=${id}`, { credentials: 'include' });
            if (res.ok) {
                setTasks(await res.json());
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoadingTasks(false);
        }
    };

    const handleCreateProject = async (name: string, description: string, members: User[]) => {
        try {
            const res = await fetch(`${API_URL}/teams/${id}/projects`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name,
                    description,
                    memberIds: members.map(m => m.id)
                }),
                credentials: 'include'
            });
            if (res.ok) {
                fetchProjects();
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleTaskClick = (task: Task) => {
        console.log('Task clicked:', task);
    };

    return (
        <Container maxWidth="lg" sx={{ mt: 4 }}>
            <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 3 }}>
                <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}>Dashboard</Link>
                <Typography color="text.primary">Team Details</Typography>
            </Breadcrumbs>

            <Grid container spacing={4}>
                <Grid size={12}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h5">Projects</Typography>
                        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreateModalOpen(true)}>
                            Create Project
                        </Button>
                    </Box>

                    {projects.length === 0 ? <Typography>No projects found.</Typography> : (
                        <Grid container spacing={2}>
                            {projects.map(project => (
                                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={project.id}>
                                    <Paper
                                        sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column', cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                                        component={Link}
                                        to={`/teams/${id}/projects/${project.id}`}
                                        style={{ textDecoration: 'none', color: 'inherit' }}
                                    >
                                        <Typography variant="h6" gutterBottom noWrap>{project.name}</Typography>
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                            sx={{
                                                display: '-webkit-box',
                                                WebkitLineClamp: 3,
                                                WebkitBoxOrient: 'vertical',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis'
                                            }}
                                        >
                                            {project.description || 'No description'}
                                        </Typography>
                                    </Paper>
                                </Grid>
                            ))}
                        </Grid>
                    )}
                </Grid>

                <Grid size={12}>
                    <Paper sx={{ p: 2 }}>
                        <Typography variant="h6" gutterBottom>Team Tasks Gantt</Typography>
                        {loadingTasks ? <Typography>Loading...</Typography> : (
                            <TaskGantt tasks={tasks} onTaskClick={handleTaskClick} />
                        )}
                    </Paper>
                </Grid>
            </Grid>

            <CreateProjectModal
                open={createModalOpen}
                onClose={() => setCreateModalOpen(false)}
                onSave={handleCreateProject}
            />
        </Container>
    );
};
