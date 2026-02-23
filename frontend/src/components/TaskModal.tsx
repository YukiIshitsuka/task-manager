
import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    Grid,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    OutlinedInput,
    Box,
    Chip,
    FormControlLabel,
    Checkbox
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

interface Task {
    id?: string;
    title: string;
    description: string;
    startDate?: string | null;
    dueDate?: string | null;
    assigneeIds: string[];
    completed?: boolean;
}

interface Member {
    id: string;
    username: string;
}

interface TaskModalProps {
    open: boolean;
    onClose: () => void;
    onSave: (task: Partial<Task>) => Promise<void>;
    task?: Task | null;
    members: Member[];
}

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
    PaperProps: {
        style: {
            maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
            width: 250,
        },
    },
};

export const TaskModal: React.FC<TaskModalProps> = ({ open, onClose, onSave, task, members }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [dueDate, setDueDate] = useState<Date | null>(null);
    const [assigneeIds, setAssigneeIds] = useState<string[]>([]);
    const [completed, setCompleted] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (open) {
            if (task) {
                setTitle(task.title);
                setDescription(task.description || '');
                setStartDate(task.startDate ? new Date(task.startDate) : null);
                setDueDate(task.dueDate ? new Date(task.dueDate) : null);
                setAssigneeIds(task.assigneeIds || []);
                setCompleted(task.completed || false);
            } else {
                setTitle('');
                setDescription('');
                setStartDate(null);
                setDueDate(null);
                setAssigneeIds([]);
                setCompleted(false);
            }
            setError('');
        }
    }, [task, open]);

    const handleAssigneeChange = (event: SelectChangeEvent<typeof assigneeIds>) => {
        const {
            target: { value },
        } = event;
        setAssigneeIds(
            typeof value === 'string' ? value.split(',') : value,
        );
    };

    const handleSave = async () => {
        if (!title.trim()) {
            setError('Title is required');
            return;
        }

        try {
            await onSave({
                id: task?.id,
                title,
                description,
                completed,
                startDate: startDate ? startDate.toISOString() : null,
                dueDate: dueDate ? dueDate.toISOString() : null,
                assigneeIds
            });
            onClose();
        } catch (e) {
            console.error(e);
            setError('Failed to save task');
        }
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
                <DialogTitle>{task ? 'Edit Task' : 'New Task'}</DialogTitle>
                <DialogContent>
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid size={12}>
                            <TextField
                                autoFocus
                                margin="dense"
                                label="Title"
                                fullWidth
                                variant="outlined"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                error={!!error && !title}
                                helperText={!title && error ? error : ''}
                            />
                        </Grid>
                        <Grid size={12}>
                            <TextField
                                margin="dense"
                                label="Description"
                                fullWidth
                                multiline
                                rows={3}
                                variant="outlined"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </Grid>
                        {task && (
                            <Grid size={12}>
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={completed}
                                            onChange={(e) => setCompleted(e.target.checked)}
                                            color="primary"
                                        />
                                    }
                                    label="Completed"
                                />
                            </Grid>
                        )}
                        <Grid size={6}>
                            <DatePicker
                                label="Start Date"
                                value={startDate}
                                onChange={(newValue) => setStartDate(newValue)}
                                slotProps={{ textField: { fullWidth: true } }}
                            />
                        </Grid>
                        <Grid size={6}>
                            <DatePicker
                                label="Due Date"
                                value={dueDate}
                                onChange={(newValue) => setDueDate(newValue)}
                                slotProps={{ textField: { fullWidth: true } }}
                            />
                        </Grid>
                        <Grid size={12}>
                            <FormControl fullWidth>
                                <InputLabel id="assignees-label">Assignees</InputLabel>
                                <Select
                                    labelId="assignees-label"
                                    multiple
                                    value={assigneeIds}
                                    onChange={handleAssigneeChange}
                                    input={<OutlinedInput id="select-multiple-chip" label="Assignees" />}
                                    renderValue={(selected) => (
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                            {selected.map((value) => {
                                                const member = members.find(m => m.id === value);
                                                return (
                                                    <Chip key={value} label={member ? member.username : value} />
                                                )
                                            })}
                                        </Box>
                                    )}
                                    MenuProps={MenuProps}
                                >
                                    {members.map((member) => (
                                        <MenuItem
                                            key={member.id}
                                            value={member.id}
                                        >
                                            {member.username}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose}>Cancel</Button>
                    <Button onClick={handleSave} variant="contained">Save</Button>
                </DialogActions>
            </Dialog>
        </LocalizationProvider>
    );
};
