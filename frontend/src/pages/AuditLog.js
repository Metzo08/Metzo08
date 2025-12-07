import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
    Chip,
    CircularProgress,
    MenuItem,
    TextField
} from '@mui/material';
import { auditAPI } from '../services/api';

function AuditLog() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionFilter, setActionFilter] = useState('');

    useEffect(() => {
        loadLogs();
    }, [actionFilter]);

    const loadLogs = async () => {
        try {
            const params = actionFilter ? { action: actionFilter } : {};
            const response = await auditAPI.getAll(params);
            setLogs(response.data.results || response.data);
        } catch (error) {
            console.error('Erreur chargement logs:', error);
        } finally {
            setLoading(false);
        }
    };

    const getActionColor = (action) => {
        const colors = {
            'CREATE': 'success',
            'UPDATE': 'info',
            'DELETE': 'error',
            'VIEW': 'default',
            'DOWNLOAD': 'primary',
            'SHARE': 'secondary',
            'PERMISSION': 'warning'
        };
        return colors[action] || 'default';
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    Journal d'Audit
                </Typography>
                <TextField
                    select
                    label="Filtrer par action"
                    value={actionFilter}
                    onChange={(e) => setActionFilter(e.target.value)}
                    sx={{ minWidth: 200 }}
                    size="small"
                >
                    <MenuItem value="">Toutes</MenuItem>
                    <MenuItem value="CREATE">Création</MenuItem>
                    <MenuItem value="VIEW">Consultation</MenuItem>
                    <MenuItem value="UPDATE">Modification</MenuItem>
                    <MenuItem value="DELETE">Suppression</MenuItem>
                    <MenuItem value="DOWNLOAD">Téléchargement</MenuItem>
                    <MenuItem value="SHARE">Partage</MenuItem>
                    <MenuItem value="PERMISSION">Permission</MenuItem>
                </TextField>
            </Box>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Date/Heure</TableCell>
                            <TableCell>Utilisateur</TableCell>
                            <TableCell>Action</TableCell>
                            <TableCell>Document</TableCell>
                            <TableCell>Dossier</TableCell>
                            <TableCell>Adresse IP</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {logs.map((log) => (
                            <TableRow key={log.id}>
                                <TableCell>
                                    {new Date(log.timestamp).toLocaleString('fr-FR')}
                                </TableCell>
                                <TableCell>{log.user_name || 'Système'}</TableCell>
                                <TableCell>
                                    <Chip
                                        label={log.action}
                                        color={getActionColor(log.action)}
                                        size="small"
                                    />
                                </TableCell>
                                <TableCell>{log.document_title || '-'}</TableCell>
                                <TableCell>{log.case_reference || '-'}</TableCell>
                                <TableCell>
                                    <Typography variant="caption" sx={{ fontFamily: 'monospace' }}>
                                        {log.ip_address || '-'}
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
}

export default AuditLog;
