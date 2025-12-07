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
    Grid,
    Chip,
    IconButton,
    CircularProgress,
    Alert,
    Stack
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Label as LabelIcon
} from '@mui/icons-material';
import { tagsAPI } from '../services/api';

function Tags() {
    const [tags, setTags] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openDialog, setOpenDialog] = useState(false);
    const [editingTag, setEditingTag] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        color: '#6366f1',
        description: ''
    });
    const [error, setError] = useState('');

    const colorPresets = [
        '#6366f1', // Indigo
        '#8b5cf6', // Violet
        '#ec4899', // Rose
        '#f59e0b', // Amber
        '#10b981', // Emerald
        '#3b82f6', // Blue
        '#ef4444', // Red
        '#06b6d4', // Cyan
        '#84cc16', // Lime
        '#f97316'  // Orange
    ];

    useEffect(() => {
        loadTags();
    }, []);

    const loadTags = async () => {
        try {
            const response = await tagsAPI.getAll();
            setTags(response.data.results || response.data);
        } catch (error) {
            console.error('Erreur chargement tags:', error);
            setError('Erreur lors du chargement des tags');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenDialog = (tag = null) => {
        if (tag) {
            setEditingTag(tag);
            setFormData({
                name: tag.name,
                color: tag.color,
                description: tag.description || ''
            });
        } else {
            setEditingTag(null);
            setFormData({
                name: '',
                color: '#6366f1',
                description: ''
            });
        }
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setEditingTag(null);
        setError('');
    };

    const handleSubmit = async () => {
        try {
            if (editingTag) {
                await tagsAPI.update(editingTag.id, formData);
            } else {
                await tagsAPI.create(formData);
            }
            handleCloseDialog();
            loadTags();
        } catch (error) {
            console.error('Erreur sauvegarde:', error);
            setError('Erreur lors de la sauvegarde');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer ce tag ?')) {
            try {
                await tagsAPI.delete(id);
                loadTags();
            } catch (error) {
                console.error('Erreur suppression:', error);
                setError('Erreur lors de la suppression');
            }
        }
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
                    Tags
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenDialog()}
                >
                    Nouveau tag
                </Button>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
                    {error}
                </Alert>
            )}

            {/* Liste des tags */}
            <Grid container spacing={2}>
                {tags.map((tag) => (
                    <Grid item xs={12} sm={6} md={4} lg={3} key={tag.id}>
                        <Card sx={{
                            height: '100%',
                            '&:hover': {
                                boxShadow: 4,
                                transform: 'translateY(-2px)',
                                transition: 'all 0.2s ease'
                            }
                        }}>
                            <CardContent>
                                {/* Tag avec couleur */}
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                    <Chip
                                        label={tag.name}
                                        sx={{
                                            bgcolor: tag.color,
                                            color: 'white',
                                            fontWeight: 600,
                                            flexGrow: 1
                                        }}
                                        icon={<LabelIcon sx={{ color: 'white !important' }} />}
                                    />
                                </Box>

                                {/* Description */}
                                {tag.description && (
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                        {tag.description}
                                    </Typography>
                                )}

                                {/* Statistiques */}
                                <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                                    <Typography variant="caption" color="text.secondary">
                                        📄 {tag.document_count} doc{tag.document_count > 1 ? 's' : ''}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        📁 {tag.case_count} dossier{tag.case_count > 1 ? 's' : ''}
                                    </Typography>
                                </Box>

                                {/* Actions */}
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                                    <IconButton
                                        size="small"
                                        onClick={() => handleOpenDialog(tag)}
                                        color="primary"
                                    >
                                        <EditIcon fontSize="small" />
                                    </IconButton>
                                    <IconButton
                                        size="small"
                                        onClick={() => handleDelete(tag.id)}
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

            {tags.length === 0 && (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                    <LabelIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                    <Typography variant="h6" color="text.secondary">
                        Aucun tag
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Créez votre premier tag pour organiser vos documents et dossiers
                    </Typography>
                </Box>
            )}

            {/* Dialog Création/Édition */}
            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                <DialogTitle>
                    {editingTag ? 'Modifier le tag' : 'Nouveau tag'}
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
                        <TextField
                            label="Nom du tag"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                            fullWidth
                        />

                        <TextField
                            label="Description"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            multiline
                            rows={2}
                            fullWidth
                        />

                        {/* Sélecteur de couleur */}
                        <Box>
                            <Typography variant="subtitle2" sx={{ mb: 1 }}>
                                Couleur
                            </Typography>
                            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                                {colorPresets.map((color) => (
                                    <Box
                                        key={color}
                                        onClick={() => setFormData({ ...formData, color })}
                                        sx={{
                                            width: 40,
                                            height: 40,
                                            bgcolor: color,
                                            borderRadius: 1,
                                            cursor: 'pointer',
                                            border: formData.color === color ? '3px solid' : '2px solid transparent',
                                            borderColor: formData.color === color ? 'primary.main' : 'transparent',
                                            '&:hover': {
                                                transform: 'scale(1.1)',
                                                transition: 'transform 0.2s'
                                            }
                                        }}
                                    />
                                ))}
                            </Stack>

                            {/* Aperçu */}
                            <Box sx={{ mt: 2 }}>
                                <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                                    Aperçu :
                                </Typography>
                                <Chip
                                    label={formData.name || 'Nom du tag'}
                                    sx={{
                                        bgcolor: formData.color,
                                        color: 'white',
                                        fontWeight: 600
                                    }}
                                    icon={<LabelIcon sx={{ color: 'white !important' }} />}
                                />
                            </Box>
                        </Box>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Annuler</Button>
                    <Button
                        onClick={handleSubmit}
                        variant="contained"
                        disabled={!formData.name}
                    >
                        {editingTag ? 'Modifier' : 'Créer'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

export default Tags;
