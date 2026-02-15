import React, { useState, useEffect, useMemo } from 'react';
import { Autocomplete, TextField, CircularProgress, debounce } from '@mui/material';
import type { User } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

interface UserSelectProps {
    label?: string;
    value: User[];
    onChange: (users: User[]) => void;
}

const UserSelect: React.FC<UserSelectProps> = ({ label = "Select Users", value, onChange }) => {
    const [open, setOpen] = useState(false);
    const [options, setOptions] = useState<User[]>([]);
    const [loading, setLoading] = useState(false);
    const [inputValue, setInputValue] = useState('');

    const fetchUsers = useMemo(
        () =>
            debounce(async (input: string, callback: (results?: User[]) => void) => {
                try {
                    const res = await fetch(`${API_URL}/users?q=${input}`, { credentials: 'include' });
                    if (res.ok) callback(await res.json());
                } catch (e) {
                    console.error(e);
                }
            }, 300),
        [],
    );

    useEffect(() => {
        let active = true;
        if (!loading) return undefined;

        fetchUsers(inputValue, (results) => {
            if (active) {
                setOptions(results || []);
                setLoading(false);
            }
        });

        return () => { active = false; };
    }, [inputValue, loading, fetchUsers]);

    useEffect(() => {
        if (open) {
            setLoading(true);
        }
    }, [open]);

    return (
        <Autocomplete
            multiple
            open={open}
            onOpen={() => setOpen(true)}
            onClose={() => setOpen(false)}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            getOptionLabel={(option) => option.username}
            options={options}
            loading={loading}
            value={value}
            onChange={(_, newValue) => onChange(newValue)}
            onInputChange={(_, newInputValue) => setInputValue(newInputValue)}
            renderInput={(params) => (
                <TextField
                    {...params}
                    label={label}
                    InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                            <React.Fragment>
                                {loading ? <CircularProgress color="inherit" size={20} /> : null}
                                {params.InputProps.endAdornment}
                            </React.Fragment>
                        ),
                    }}
                />
            )}
        />
    );
};

export default UserSelect;
