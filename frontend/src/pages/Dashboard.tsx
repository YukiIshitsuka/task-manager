
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Container, Grid, Paper, Typography, Button, Box, IconButton, AppBar, Toolbar, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import LogoutIcon from '@mui/icons-material/Logout';
import { TaskGantt } from '../components/TaskGantt';

import type { Task, Project, User } from '../types';
import { CreateTeamModal } from '../components/CreateTeamModal';

interface Team {
    id: string;
    name: string;
    role: string;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const Dashboard: React.FC = () => {
    const { user, logout } = useAuth();
    const [teams, setTeams] = useState<Team[]>([]);
    const [createModalOpen, setCreateModalOpen] = useState(false);

    // Filter State
    const [filterTeam, setFilterTeam] = useState<string>('');
    const [filterProject, setFilterProject] = useState<string>('');
    const [filterAssignee, setFilterAssignee] = useState<string>('');

    // Data State for Filters
    const [teamProjects, setTeamProjects] = useState<Project[]>([]);
    const [teamMembers, setTeamMembers] = useState<User[]>([]);

    // Task Data
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loadingTasks, setLoadingTasks] = useState(false);

    useEffect(() => {
        if (user) {
            setFilterAssignee(user.id);
        }
        fetchTeams();
    }, [user]);

    useEffect(() => {
        const loadTasks = async () => {
            setLoadingTasks(true);
            try {
                const params = new URLSearchParams();
                if (filterTeam) params.append('teamId', filterTeam);
                if (filterProject) params.append('projectId', filterProject);
                if (filterAssignee) params.append('assigneeId', filterAssignee);

                const res = await fetch(`${API_URL}/tasks?${params.toString()}`, { credentials: 'include' });
                if (res.ok) {
                    setTasks(await res.json());
                }
            } catch (e) {
                console.error(e);
            } finally {
                setLoadingTasks(false);
            }
        };
        loadTasks();
    }, [filterTeam, filterProject, filterAssignee]);

    useEffect(() => {
        if (filterTeam) {
            // Fetch members and projects for filter
            const loadFilters = async () => {
                try {
                    const pRes = await fetch(`${API_URL}/teams/${filterTeam}/projects`, { credentials: 'include' });
                    setTeamProjects(await pRes.json());

                    const mRes = await fetch(`${API_URL}/teams/${filterTeam}/members`, { credentials: 'include' });
                    setTeamMembers(await mRes.json());
                } catch (e) { console.error(e); }
            };
            loadFilters();
        } else {
            setTeamProjects([]);
            setTeamMembers([]);
            setFilterProject('');
        }
    }, [filterTeam]);

    const fetchTeams = async () => {
        try {
            const res = await fetch(`${API_URL}/teams`, { credentials: 'include' });
            if (res.ok) {
                setTeams(await res.json());
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleCreateTeam = async (name: string, members: User[]) => {
        try {
            const res = await fetch(`${API_URL}/teams`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name,
                    memberIds: members.map(m => m.id)
                }),
                credentials: 'include'
            });
            if (res.ok) {
                fetchTeams();
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleTaskClick = (task: Task) => {
        // Placeholder for task click handling
        console.log('Task clicked:', task);
    };

    return (
        <Box sx={{ flexGrow: 1 }}>
            <AppBar position="static">
                <Toolbar>
                    <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                        Task Manager
                    </Typography>
                    <Typography sx={{ mr: 2 }}>{user?.username}</Typography>
                    <IconButton color="inherit" onClick={logout}>
                        <LogoutIcon />
                    </IconButton>
                </Toolbar>
            </AppBar>

            <Container maxWidth="lg" sx={{ mt: 4 }}>
                <Grid container spacing={4}>
                    <Grid size={12}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Typography variant="h5">Your Teams</Typography>
                            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreateModalOpen(true)}>
                                Create Team
                            </Button>
                        </Box>

                        {teams.length === 0 ? <Typography>No teams found.</Typography> : (
                            <Grid container spacing={2}>
                                {teams.map(team => (
                                    <Grid size={{ xs: 12, sm: 6, md: 4 }} key={team.id}>
                                        <Paper
                                            sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column', cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                                            component={Link}
                                            to={`/teams/${team.id}`}
                                            style={{ textDecoration: 'none', color: 'inherit' }}
                                        >
                                            <Typography variant="h6" gutterBottom>{team.name}</Typography>
                                            <Typography variant="body2" color="text.secondary">Role: {team.role}</Typography>
                                        </Paper>
                                    </Grid>
                                ))}
                            </Grid>
                        )}
                    </Grid>

                    <Grid size={12}>
                        <Paper sx={{ p: 2 }}>
                            <Typography variant="h6" gutterBottom>My Tasks Gantt</Typography>

                            {/* Filters */}
                            <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
                                <FormControl size="small" sx={{ minWidth: 150 }}>
                                    <InputLabel>Team</InputLabel>
                                    <Select
                                        value={filterTeam}
                                        label="Team"
                                        onChange={(e) => setFilterTeam(e.target.value)}
                                    >
                                        <MenuItem value=""><em>All Teams</em></MenuItem>
                                        {teams.map(t => <MenuItem key={t.id} value={t.id}>{t.name}</MenuItem>)}
                                    </Select>
                                </FormControl>

                                <FormControl size="small" sx={{ minWidth: 150 }}>
                                    <InputLabel>Project</InputLabel>
                                    <Select
                                        value={filterProject}
                                        label="Project"
                                        disabled={!filterTeam}
                                        onChange={(e) => setFilterProject(e.target.value)}
                                    >
                                        <MenuItem value=""><em>All Projects</em></MenuItem>
                                        {teamProjects.map(p => <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)}
                                    </Select>
                                </FormControl>

                                <FormControl size="small" sx={{ minWidth: 150 }}>
                                    <InputLabel>Assignee</InputLabel>
                                    <Select
                                        value={filterAssignee}
                                        label="Assignee"
                                        onChange={(e) => setFilterAssignee(e.target.value)}
                                    >
                                        <MenuItem value=""><em>All Users</em></MenuItem>
                                        {user && <MenuItem value={user.id}>{user.username} (Me)</MenuItem>}
                                        {teamMembers
                                            .filter(m => m.id !== user?.id)
                                            .map(m => <MenuItem key={m.id} value={m.id}>{m.username}</MenuItem>)}
                                    </Select>
                                </FormControl>
                                <Button onClick={() => { setFilterTeam(''); setFilterProject(''); setFilterAssignee(user?.id || ''); }}>
                                    Reset
                                </Button>
                            </Box>

                            {/* Gantt */}
                            {loadingTasks ? <Typography>Loading...</Typography> : (
                                <TaskGantt tasks={tasks} onTaskClick={handleTaskClick} />
                            )}
                        </Paper>
                    </Grid>
                </Grid>

                <CreateTeamModal
                    open={createModalOpen}
                    onClose={() => setCreateModalOpen(false)}
                    onSave={handleCreateTeam}
                />
            </Container>
        </Box>
    );
};
