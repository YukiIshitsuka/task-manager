import React, { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, Box } from '@mui/material';
import UserSelect from './UserSelect';
import type { User } from '../types';

interface EditTeamModalProps {
    open: boolean;
    onClose: () => void;
    onSave: (name: string, members: User[]) => void;
    initialName: string;
    initialMembers: User[];
}

export const EditTeamModal: React.FC<EditTeamModalProps> = ({ open, onClose, onSave, initialName, initialMembers }) => {
    const [name, setName] = useState(initialName);
    const [members, setMembers] = useState<User[]>(initialMembers);

    useEffect(() => {
        setName(initialName);
        setMembers(initialMembers);
    }, [initialName, initialMembers]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(name, members);
        onClose();
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>Edit Team</DialogTitle>
            <form onSubmit={handleSubmit}>
                <DialogContent>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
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
                            label="Team Members"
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
