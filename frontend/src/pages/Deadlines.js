import React, { useState, useEffect } from 'react';
import {
    Box,
    Button,
    Card,
    CardContent,
    Typography,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
    Grid,
    Chip,
    IconButton,
    Tooltip,
    CircularProgress,
    Alert
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    CheckCircle as CheckIcon,
    RadioButtonUnchecked as UncheckedIcon,
    Event as EventIcon
} from '@mui/icons-material';
import { deadlinesAPI, casesAPI } from '../services/api';

function Deadlines() {
    const [deadlines, setDeadlines] = useState([]);
    const [cases, setCases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openDialog, setOpenDialog] = useState(false);
    const [editingDeadline, setEditingDeadline] = useState(null);
    const [formData, setFormData] = useState({
        case: '',
        title: '',
        description: '',
        deadline_type: 'AUTRE',
        due_date: '',
        reminder_days: 7
    });
    const [error, setError] = useState('');

    const deadlineTypes = [
        { value: 'AUDIENCE', label: 'Audience' },
        { value: 'DEPOT', label: 'Dépôt de pièce' },
        { value: 'REPONSE', label: 'Réponse à notifier' },
        { value: 'DELAI', label: 'Délai de recours' },
        { value: 'AUTRE', label: 'Autre' }
    ];

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [deadlinesRes, casesRes] = await Promise.all([
                deadlinesAPI.getAll(),
                casesAPI.getAll()
            ]);
            setDeadlines(deadlinesRes.data.results || deadlinesRes.data);
            setCases(casesRes.data.results || casesRes.data);
        } catch (error) {
            console.error('Erreur chargement:', error);
            setError('Erreur lors du chargement des données');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenDialog = (deadline = null) => {
        if (deadline) {
            setEditingDeadline(deadline);
            setFormData({
                case: deadline.case,
                title: deadline.title,
                description: deadline.description || '',
                deadline_type: deadline.deadline_type,
                due_date: deadline.due_date.slice(0, 16), // Format datetime-local
                reminder_days: deadline.reminder_days
            });
        } else {
            setEditingDeadline(null);
            setFormData({
                case: '',
                title: '',
                description: '',
                deadline_type: 'AUTRE',
                due_date: '',
                reminder_days: 7
            });
        }
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setEditingDeadline(null);
        setError('');
    };

    const handleSubmit = async () => {
        try {
            const dataToSend = {
                ...formData,
                due_date: new Date(formData.due_date).toISOString()
            };

            if (editingDeadline) {
                await deadlinesAPI.update(editingDeadline.id, dataToSend);
            } else {
                await deadlinesAPI.create(dataToSend);
            }

            handleCloseDialog();
            loadData();
        } catch (error) {
            console.error('Erreur sauvegarde:', error);
            setError('Erreur lors de la sauvegarde');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer cette échéance ?')) {
            try {
                await deadlinesAPI.delete(id);
                loadData();
            } catch (error) {
                console.error('Erreur suppression:', error);
                setError('Erreur lors de la suppression');
            }
        }
    };

    const handleToggleComplete = async (deadline) => {
        try {
            if (deadline.is_completed) {
                await deadlinesAPI.uncomplete(deadline.id);
            } else {
                await deadlinesAPI.complete(deadline.id);
            }
            loadData();
        } catch (error) {
            console.error('Erreur:', error);
            setError('Erreur lors de la mise à jour');
        }
    };

    const getStatusColor = (deadline) => {
        if (deadline.is_completed) return 'success';
        if (deadline.is_overdue) return 'error';
        if (deadline.days_remaining <= 3) return 'warning';
        return 'info';
    };

    const getStatusLabel = (deadline) => {
        if (deadline.is_completed) return 'Terminé';
        if (deadline.is_overdue) return 'En retard';
        if (deadline.days_remaining === 0) return 'Aujourd\'hui';
        if (deadline.days_remaining === 1) return 'Demain';
        return `${deadline.days_remaining} jours`;
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>
            {/* Header */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    Échéances
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenDialog()}
                >
                    Nouvelle échéance
                </Button>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
                    {error}
                </Alert>
            )}

            {/* Liste des échéances */}
            <Grid container spacing={3}>
                {deadlines.map((deadline) => (
                    <Grid item xs={12} md={6} lg={4} key={deadline.id}>
                        <Card sx={{
                            height: '100%',
                            borderLeft: 4,
                            borderColor: `${getStatusColor(deadline)}.main`,
                            '&:hover': {
                                boxShadow: 6,
                                transform: 'translateY(-4px)',
                                transition: 'all 0.3s ease'
                            }
                        }}>
                            <CardContent>
                                {/* Header */}
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                                    <Box sx={{ flexGrow: 1 }}>
                                        <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                                            {deadline.title}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {deadline.case_reference} - {deadline.case_title}
                                        </Typography>
                                    </Box>
                                    <Box>
                                        <Tooltip title={deadline.is_completed ? "Marquer non terminé" : "Marquer terminé"}>
                                            <IconButton
                                                size="small"
                                                onClick={() => handleToggleComplete(deadline)}
                                                color={deadline.is_completed ? "success" : "default"}
                                            >
                                                {deadline.is_completed ? <CheckIcon /> : <UncheckedIcon />}
                                            </IconButton>
                                        </Tooltip>
                                    </Box>
                                </Box>

                                {/* Description */}
                                {deadline.description && (
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                        {deadline.description}
                                    </Typography>
                                )}

                                {/* Infos */}
                                <Box sx={{ mb: 2 }}>
                                    <Chip
                                        label={deadlineTypes.find(t => t.value === deadline.deadline_type)?.label}
                                        size="small"
                                        sx={{ mr: 1, mb: 1 }}
                                    />
                                    <Chip
                                        label={getStatusLabel(deadline)}
                                        size="small"
                                        color={getStatusColor(deadline)}
                                        sx={{ mb: 1 }}
                                    />
                                </Box>

                                {/* Date */}
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                    <EventIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                                    <Typography variant="body2">
                                        {new Date(deadline.due_date).toLocaleString('fr-FR', {
                                            dateStyle: 'long',
                                            timeStyle: 'short'
                                        })}
                                    </Typography>
                                </Box>

                                {/* Actions */}
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                                    <IconButton
                                        size="small"
                                        onClick={() => handleOpenDialog(deadline)}
                                        color="primary"
                                    >
                                        <EditIcon fontSize="small" />
                                    </IconButton>
                                    <IconButton
                                        size="small"
                                        onClick={() => handleDelete(deadline.id)}
                                        color="error"
                                    >
                                        <DeleteIcon fontSize="small" />
                                    </IconButton>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            {deadlines.length === 0 && (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                    <EventIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                    <Typography variant="h6" color="text.secondary">
                        Aucune échéance
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Créez votre première échéance pour commencer
                    </Typography>
                </Box>
            )}

            {/* Dialog Création/Édition */}
            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                <DialogTitle>
                    {editingDeadline ? 'Modifier l\'échéance' : 'Nouvelle échéance'}
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            select
                            label="Dossier"
                            value={formData.case}
                            onChange={(e) => setFormData({ ...formData, case: e.target.value })}
                            required
                            fullWidth
                        >
                            {cases.map((c) => (
                                <MenuItem key={c.id} value={c.id}>
                                    {c.reference} - {c.title}
                                </MenuItem>
                            ))}
                        </TextField>

                        <TextField
                            label="Titre"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            required
                            fullWidth
                        />

                        <TextField
                            label="Description"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            multiline
                            rows={3}
                            fullWidth
                        />

                        <TextField
                            select
                            label="Type d'échéance"
                            value={formData.deadline_type}
                            onChange={(e) => setFormData({ ...formData, deadline_type: e.target.value })}
                            fullWidth
                        >
                            {deadlineTypes.map((type) => (
                                <MenuItem key={type.value} value={type.value}>
                                    {type.label}
                                </MenuItem>
                            ))}
                        </TextField>

                        <TextField
                            label="Date et heure d'échéance"
                            type="datetime-local"
                            value={formData.due_date}
                            onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                            required
                            fullWidth
                            InputLabelProps={{ shrink: true }}
                        />

                        <TextField
                            label="Rappel (jours avant)"
                            type="number"
                            value={formData.reminder_days}
                            onChange={(e) => setFormData({ ...formData, reminder_days: parseInt(e.target.value) })}
                            fullWidth
                            inputProps={{ min: 0, max: 30 }}
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Annuler</Button>
                    <Button
                        onClick={handleSubmit}
                        variant="contained"
                        disabled={!formData.case || !formData.title || !formData.due_date}
                    >
                        {editingDeadline ? 'Modifier' : 'Créer'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

export default Deadlines;
