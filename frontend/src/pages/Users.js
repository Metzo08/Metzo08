import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

function Users() {
    return (
        <Box>
            <Typography variant="h4" sx={{ mb: 3, fontWeight: 700 }}>
                Gestion des Utilisateurs
            </Typography>
            <Paper sx={{ p: 4, textAlign: 'center' }}>
                <Typography color="text.secondary">
                    Page en construction - Gestion des utilisateurs et des permissions
                </Typography>
            </Paper>
        </Box>
    );
}

export default Users;
