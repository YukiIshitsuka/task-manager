import React, { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, Box, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import UserSelect from './UserSelect';
import type { User } from '../types';

interface EditProjectModalProps {
    open: boolean;
    onClose: () => void;
    onSave: (name: string, description: string, status: string, members: User[]) => void;
    initialName: string;
    initialDescription: string;
    initialStatus: string;
    initialMembers: User[];
}

export const EditProjectModal: React.FC<EditProjectModalProps> = ({ open, onClose, onSave, initialName, initialDescription, initialStatus, initialMembers }) => {
    const [name, setName] = useState(initialName);
    const [description, setDescription] = useState(initialDescription);
    const [status, setStatus] = useState(initialStatus || 'active');
    const [members, setMembers] = useState<User[]>(initialMembers);

    useEffect(() => {
        setName(initialName);
        setDescription(initialDescription);
        setStatus(initialStatus || 'active');
        setMembers(initialMembers);
    }, [initialName, initialDescription, initialStatus, initialMembers]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(name, description, status, members);
        onClose();
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>Edit Project</DialogTitle>
            <form onSubmit={handleSubmit}>
                <DialogContent>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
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
                        <FormControl fullWidth>
                            <InputLabel id="status-select-label">Status</InputLabel>
                            <Select
                                labelId="status-select-label"
                                value={status}
                                label="Status"
                                onChange={(e) => setStatus(e.target.value)}
                            >
                                <MenuItem value="active">Active</MenuItem>
                                <MenuItem value="completed">Completed</MenuItem>
                            </Select>
                        </FormControl>
                        <UserSelect
                            value={members}
                            onChange={setMembers}
                            label="Project Members"
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="contained">Save Changes</Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};
