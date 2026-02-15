
import React, { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, Box } from '@mui/material';
import UserSelect from './UserSelect';
import type { User } from '../types';

interface CreateProjectModalProps {
    open: boolean;
    onClose: () => void;
    onSave: (name: string, description: string, members: User[]) => void;
}

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({ open, onClose, onSave }) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [members, setMembers] = useState<User[]>([]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(name, description, members);
        setName('');
        setDescription('');
        setMembers([]);
        onClose();
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>Create Project</DialogTitle>
            <form onSubmit={handleSubmit}>
                <DialogContent>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            autoFocus
                            label="Project Name"
                            fullWidth
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                        <TextField
                            label="Description"
                            fullWidth
                            multiline
                            rows={3}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                        <UserSelect
                            value={members}
                            onChange={setMembers}
                            label="Add Members"
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="contained">Create</Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};
