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
    Button,
    Typography,
    Chip,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
    CircularProgress
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { casesAPI, clientsAPI } from '../services/api';

function Cases() {
    const [cases, setCases] = useState([]);
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openDialog, setOpenDialog] = useState(false);
    const [currentCase, setCurrentCase] = useState(null);
    const [formData, setFormData] = useState({
        reference: '',
        title: '',
        client: '',
        description: '',
        status: 'OUVERT',
        opened_date: new Date().toISOString().split('T')[0]
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [casesRes, clientsRes] = await Promise.all([
                casesAPI.getAll(),
                clientsAPI.getAll()
            ]);
            setCases(casesRes.data.results || casesRes.data);
            setClients(clientsRes.data.results || clientsRes.data);
        } catch (error) {
            console.error('Erreur chargement:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenDialog = (caseItem = null) => {
        if (caseItem) {
            setCurrentCase(caseItem);
            setFormData({
                reference: caseItem.reference,
                title: caseItem.title,
                client: caseItem.client,
                description: caseItem.description,
                status: caseItem.status,
                opened_date: caseItem.opened_date
            });
        } else {
            setCurrentCase(null);
            setFormData({
                reference: '',
                title: '',
                client: '',
                description: '',
                status: 'OUVERT',
                opened_date: new Date().toISOString().split('T')[0]
            });
        }
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setCurrentCase(null);
    };

    const handleSubmit = async () => {
        try {
            if (currentCase) {
                await casesAPI.update(currentCase.id, formData);
            } else {
                await casesAPI.create(formData);
            }
            loadData();
            handleCloseDialog();
        } catch (error) {
            console.error('Erreur sauvegarde dossier:', error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer ce dossier ?')) {
            try {
                await casesAPI.delete(id);
                loadData();
            } catch (error) {
                console.error('Erreur suppression dossier:', error);
            }
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            'OUVERT': 'primary',
            'EN_COURS': 'info',
            'SUSPENDU': 'warning',
            'CLOS': 'success',
            'ARCHIVE': 'default'
        };
        return colors[status] || 'default';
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
                    Dossiers
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenDialog()}
                >
                    Nouveau dossier
                </Button>
            </Box>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Référence</TableCell>
                            <TableCell>Intitulé</TableCell>
                            <TableCell>Client</TableCell>
                            <TableCell>Statut</TableCell>
                            <TableCell>Date d'ouverture</TableCell>
                            <TableCell>Documents</TableCell>
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {cases.map((caseItem) => (
                            <TableRow key={caseItem.id}>
                                <TableCell sx={{ fontWeight: 600 }}>{caseItem.reference}</TableCell>
                                <TableCell>{caseItem.title}</TableCell>
                                <TableCell>{caseItem.client_name}</TableCell>
                                <TableCell>
                                    <Chip
                                        label={caseItem.status}
                                        color={getStatusColor(caseItem.status)}
                                        size="small"
                                    />
                                </TableCell>
                                <TableCell>
                                    {new Date(caseItem.opened_date).toLocaleDateString('fr-FR')}
                                </TableCell>
                                <TableCell>{caseItem.total_documents || 0}</TableCell>
                                <TableCell align="right">
                                    <IconButton size="small" onClick={() => handleOpenDialog(caseItem)}>
                                        <EditIcon />
                                    </IconButton>
                                    <IconButton size="small" onClick={() => handleDelete(caseItem.id)}>
                                        <DeleteIcon />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Dialog pour créer/éditer un dossier */}
            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                <DialogTitle>
                    {currentCase ? 'Modifier le dossier' : 'Nouveau dossier'}
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            label="Référence"
                            value={formData.reference}
                            onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                            required
                            fullWidth
                        />
                        <TextField
                            label="Intitulé de l'affaire"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            required
                            fullWidth
                        />
                        <TextField
                            label="Client"
                            select
                            value={formData.client}
                            onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                            required
                            fullWidth
                        >
                            {clients.map((client) => (
                                <MenuItem key={client.id} value={client.id}>
                                    {client.name}
                                </MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            label="Statut"
                            select
                            value={formData.status}
                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                            fullWidth
                        >
                            <MenuItem value="OUVERT">Ouvert</MenuItem>
                            <MenuItem value="EN_COURS">En cours</MenuItem>
                            <MenuItem value="SUSPENDU">Suspendu</MenuItem>
                            <MenuItem value="CLOS">Clos</MenuItem>
                            <MenuItem value="ARCHIVE">Archivé</MenuItem>
                        </TextField>
                        <TextField
                            label="Date d'ouverture"
                            type="date"
                            value={formData.opened_date}
                            onChange={(e) => setFormData({ ...formData, opened_date: e.target.value })}
                            fullWidth
                            InputLabelProps={{ shrink: true }}
                        />
                        <TextField
                            label="Description"
                            multiline
                            rows={4}
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            fullWidth
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Annuler</Button>
                    <Button onClick={handleSubmit} variant="contained">
                        {currentCase ? 'Modifier' : 'Créer'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

export default Cases;
