
import React, { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, Box } from '@mui/material';
import UserSelect from './UserSelect';
import type { User } from '../types';

interface CreateTeamModalProps {
    open: boolean;
    onClose: () => void;
    onSave: (name: string, members: User[]) => void;
}

export const CreateTeamModal: React.FC<CreateTeamModalProps> = ({ open, onClose, onSave }) => {
    const [name, setName] = useState('');
    const [members, setMembers] = useState<User[]>([]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(name, members);
        setName('');
        setMembers([]);
        onClose();
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>Create Team</DialogTitle>
            <form onSubmit={handleSubmit}>
                <DialogContent>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            autoFocus
                            label="Team Name"
                            fullWidth
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                        <UserSelect
                            value={members}
                            onChange={setMembers}
                            label="Invite Members"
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
