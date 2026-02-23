
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Container, Typography, Paper, Button, Grid, Breadcrumbs, Box } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { CreateProjectModal } from '../components/CreateProjectModal'; // Assume exists
import type { User, Task } from '../types';
import { TaskGantt } from '../components/TaskGantt';
import { Layout } from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { EditTeamModal } from '../components/EditTeamModal';
import EditIcon from '@mui/icons-material/Edit';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

interface Team {
    id: string;
    name: string;
}

interface Project {
    id: string;
    name: string;
    description: string;
    status: string;
}

export const TeamDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [projects, setProjects] = useState<Project[]>([]);
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loadingTasks, setLoadingTasks] = useState(false);
    const { user } = useAuth();
    const navigate = useNavigate();

    const [team, setTeam] = useState<Team | null>(null);
    const [teamMembers, setTeamMembers] = useState<User[]>([]);
    const [editTeamModalOpen, setEditTeamModalOpen] = useState(false);

    useEffect(() => {
        fetchTeamData();
        fetchMembers();
        fetchProjects();
        fetchTeamTasks();
    }, [id, navigate]);

    const fetchTeamData = async () => {
        try {
            const res = await fetch(`${API_URL}/teams/${id}`, { credentials: 'include' });
            if (res.status === 403 || res.status === 404) {
                alert('Access denied or Team not found');
                navigate('/');
                return;
            }
            if (res.ok) setTeam(await res.json());
        } catch (e) {
            console.error(e);
        }
    };

    const fetchMembers = async () => {
        try {
            const res = await fetch(`${API_URL}/teams/${id}/members`, { credentials: 'include' });
            if (res.ok) setTeamMembers(await res.json());
        } catch (e) {
            console.error(e);
        }
    };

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

    const handleEditTeam = async (name: string, members: User[]) => {
        try {
            const res = await fetch(`${API_URL}/teams/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name,
                    memberIds: members.map(m => m.id)
                }),
                credentials: 'include'
            });
            if (res.ok) {
                fetchTeamData();
                fetchMembers();
            }
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <Layout>
            <Container maxWidth="lg" sx={{ mt: 4 }}>
                <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 3 }}>
                    <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}>Dashboard</Link>
                    <Typography color="text.primary">{team ? team.name : 'Team Details'}</Typography>
                </Breadcrumbs>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
                    <Typography variant="h4">{team?.name}</Typography>
                    <Button variant="outlined" startIcon={<EditIcon />} onClick={() => setEditTeamModalOpen(true)}>
                        Edit Team
                    </Button>
                </Box>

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
                                            sx={{
                                                p: 2, height: '100%', display: 'flex', flexDirection: 'column', cursor: 'pointer',
                                                '&:hover': { bgcolor: 'action.hover' },
                                                opacity: project.status === 'completed' ? 0.6 : 1
                                            }}
                                            component={Link}
                                            to={`/teams/${id}/projects/${project.id}`}
                                            style={{ textDecoration: 'none', color: 'inherit' }}
                                        >
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                                <Typography variant="h6" noWrap>{project.name}</Typography>
                                                {project.status === 'completed' && (
                                                    <Box sx={{ bgcolor: 'success.main', color: 'white', px: 1, borderRadius: 1, fontSize: '0.75rem' }}>
                                                        Completed
                                                    </Box>
                                                )}
                                            </Box>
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
                                <TaskGantt tasks={tasks} onTaskClick={handleTaskClick} currentUserId={user?.id} />
                            )}
                        </Paper>
                    </Grid>
                </Grid>

                <CreateProjectModal
                    open={createModalOpen}
                    onClose={() => setCreateModalOpen(false)}
                    onSave={handleCreateProject}
                />

                {team && (
                    <EditTeamModal
                        open={editTeamModalOpen}
                        onClose={() => setEditTeamModalOpen(false)}
                        onSave={handleEditTeam}
                        initialName={team.name}
                        initialMembers={teamMembers}
                    />
                )}
            </Container>
        </Layout>
    );
};
