import React, { useState, useEffect } from 'react';
import {
    Box,
    Grid,
    Card,
    CardContent,
    Typography,
    CircularProgress,
    Paper,
    Chip,
    LinearProgress,
    Divider
} from '@mui/material';
import {
    People as PeopleIcon,
    Folder as FolderIcon,
    Description as DescriptionIcon,
    TrendingUp as TrendingUpIcon,
    Event as EventIcon,
    Label as LabelIcon,
    Warning as WarningIcon,
    CheckCircle as CheckCircleIcon
} from '@mui/icons-material';
import { clientsAPI, casesAPI, documentsAPI, deadlinesAPI, tagsAPI } from '../services/api';

function Dashboard() {
    const [stats, setStats] = useState({
        clients: 0,
        cases: 0,
        documents: 0,
        deadlines: 0,
        tags: 0
    });
    const [loading, setLoading] = useState(true);
    const [recentDocuments, setRecentDocuments] = useState([]);
    const [upcomingDeadlines, setUpcomingDeadlines] = useState([]);
    const [topTags, setTopTags] = useState([]);
    const [casesByStatus, setCasesByStatus] = useState({
        active: 0,
        closed: 0
    });

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            const [clientsRes, casesRes, documentsRes, deadlinesRes, tagsRes] = await Promise.all([
                clientsAPI.getAll(),
                casesAPI.getAll(),
                documentsAPI.getAll({ ordering: '-created_at', page_size: 5 }),
                deadlinesAPI.getAll({ upcoming_days: 7, is_completed: false }),
                tagsAPI.getAll()
            ]);

            // Statistiques de base
            const allCases = casesRes.data.results || casesRes.data;
            const activeCases = allCases.filter(c => c.status === 'EN_COURS' || c.status === 'OUVERT');
            const closedCases = allCases.filter(c => c.status === 'CLOS' || c.status === 'ARCHIVE');

            setStats({
                clients: clientsRes.data.count || clientsRes.data.length,
                cases: casesRes.data.count || casesRes.data.length,
                documents: documentsRes.data.count || documentsRes.data.length,
                deadlines: deadlinesRes.data.count || deadlinesRes.data.length,
                tags: tagsRes.data.count || tagsRes.data.length
            });

            setCasesByStatus({
                active: activeCases.length,
                closed: closedCases.length
            });

            setRecentDocuments(documentsRes.data.results || documentsRes.data);
            setUpcomingDeadlines((deadlinesRes.data.results || deadlinesRes.data).slice(0, 5));

            // Top 5 tags par utilisation
            const allTags = tagsRes.data.results || tagsRes.data;
            const sortedTags = allTags
                .sort((a, b) => (b.document_count + b.case_count) - (a.document_count + a.case_count))
                .slice(0, 5);
            setTopTags(sortedTags);

        } catch (error) {
            console.error('Erreur chargement dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    const getDeadlineColor = (deadline) => {
        if (deadline.is_overdue) return 'error';
        if (deadline.days_remaining <= 1) return 'warning';
        return 'info';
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
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                    Tableau de Bord
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Vue d'ensemble de votre activité
                </Typography>
            </Box>

            {/* Statistiques principales */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                {/* Clients */}
                <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        '&:hover': { transform: 'translateY(-4px)', transition: 'all 0.3s' }
                    }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <Box>
                                    <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
                                        {stats.clients}
                                    </Typography>
                                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                        Clients
                                    </Typography>
                                </Box>
                                <PeopleIcon sx={{ fontSize: 48, opacity: 0.3 }} />
                            </Box>
                            <Box sx={{ mt: 2, display: 'flex', alignItems: 'center' }}>
                                <TrendingUpIcon sx={{ fontSize: 16, mr: 0.5 }} />
                                <Typography variant="caption">+12% ce mois</Typography>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Dossiers */}
                <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{
                        background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                        color: 'white',
                        '&:hover': { transform: 'translateY(-4px)', transition: 'all 0.3s' }
                    }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <Box>
                                    <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
                                        {stats.cases}
                                    </Typography>
                                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                        Dossiers
                                    </Typography>
                                </Box>
                                <FolderIcon sx={{ fontSize: 48, opacity: 0.3 }} />
                            </Box>
                            <Box sx={{ mt: 2 }}>
                                <Typography variant="caption">
                                    {casesByStatus.active} actifs • {casesByStatus.closed} clos
                                </Typography>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Documents */}
                <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{
                        background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                        color: 'white',
                        '&:hover': { transform: 'translateY(-4px)', transition: 'all 0.3s' }
                    }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <Box>
                                    <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
                                        {stats.documents}
                                    </Typography>
                                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                        Documents
                                    </Typography>
                                </Box>
                                <DescriptionIcon sx={{ fontSize: 48, opacity: 0.3 }} />
                            </Box>
                            <Box sx={{ mt: 2, display: 'flex', alignItems: 'center' }}>
                                <TrendingUpIcon sx={{ fontSize: 16, mr: 0.5 }} />
                                <Typography variant="caption">+8% ce mois</Typography>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Échéances */}
                <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{
                        background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
                        color: 'white',
                        '&:hover': { transform: 'translateY(-4px)', transition: 'all 0.3s' }
                    }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <Box>
                                    <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
                                        {upcomingDeadlines.length}
                                    </Typography>
                                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                        Échéances à venir
                                    </Typography>
                                </Box>
                                <EventIcon sx={{ fontSize: 48, opacity: 0.3 }} />
                            </Box>
                            <Box sx={{ mt: 2 }}>
                                <Typography variant="caption">7 prochains jours</Typography>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Grid container spacing={3}>
                {/* Échéances à venir */}
                <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 3, height: '100%' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                            <EventIcon sx={{ mr: 1, color: 'primary.main' }} />
                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                Échéances Urgentes
                            </Typography>
                        </Box>

                        {upcomingDeadlines.length > 0 ? (
                            <Box>
                                {upcomingDeadlines.map((deadline) => (
                                    <Box key={deadline.id} sx={{ mb: 2, pb: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                                            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                                {deadline.title}
                                            </Typography>
                                            <Chip
                                                label={deadline.days_remaining === 0 ? "Aujourd'hui" : `${deadline.days_remaining}j`}
                                                size="small"
                                                color={getDeadlineColor(deadline)}
                                            />
                                        </Box>
                                        <Typography variant="caption" color="text.secondary">
                                            {deadline.case_reference} - {new Date(deadline.due_date).toLocaleDateString('fr-FR')}
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>
                        ) : (
                            <Box sx={{ textAlign: 'center', py: 4 }}>
                                <CheckCircleIcon sx={{ fontSize: 48, color: 'success.main', mb: 1 }} />
                                <Typography variant="body2" color="text.secondary">
                                    Aucune échéance urgente
                                </Typography>
                            </Box>
                        )}
                    </Paper>
                </Grid>

                {/* Tags populaires */}
                <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 3, height: '100%' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                            <LabelIcon sx={{ mr: 1, color: 'primary.main' }} />
                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                Tags Populaires
                            </Typography>
                        </Box>

                        {topTags.length > 0 ? (
                            <Box>
                                {topTags.map((tag) => {
                                    const totalUsage = tag.document_count + tag.case_count;
                                    const maxUsage = Math.max(...topTags.map(t => t.document_count + t.case_count));
                                    const percentage = (totalUsage / maxUsage) * 100;

                                    return (
                                        <Box key={tag.id} sx={{ mb: 3 }}>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                                <Chip
                                                    label={tag.name}
                                                    size="small"
                                                    sx={{
                                                        bgcolor: tag.color,
                                                        color: 'white',
                                                        fontWeight: 600
                                                    }}
                                                />
                                                <Typography variant="caption" color="text.secondary">
                                                    {totalUsage} utilisations
                                                </Typography>
                                            </Box>
                                            <LinearProgress
                                                variant="determinate"
                                                value={percentage}
                                                sx={{
                                                    height: 6,
                                                    borderRadius: 3,
                                                    bgcolor: 'grey.200',
                                                    '& .MuiLinearProgress-bar': {
                                                        bgcolor: tag.color
                                                    }
                                                }}
                                            />
                                        </Box>
                                    );
                                })}
                            </Box>
                        ) : (
                            <Box sx={{ textAlign: 'center', py: 4 }}>
                                <LabelIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                                <Typography variant="body2" color="text.secondary">
                                    Aucun tag créé
                                </Typography>
                            </Box>
                        )}
                    </Paper>
                </Grid>

                {/* Documents récents */}
                <Grid item xs={12}>
                    <Paper sx={{ p: 3 }}>
                        <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                            Documents Récents
                        </Typography>

                        {recentDocuments.length > 0 ? (
                            <Box>
                                {recentDocuments.map((doc) => (
                                    <Box
                                        key={doc.id}
                                        sx={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            p: 2,
                                            mb: 1,
                                            borderRadius: 2,
                                            '&:hover': {
                                                bgcolor: 'action.hover',
                                                cursor: 'pointer'
                                            }
                                        }}
                                    >
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <DescriptionIcon color="primary" />
                                            <Box>
                                                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                                    {doc.title}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    {doc.case_title} • {doc.client_name}
                                                </Typography>
                                            </Box>
                                        </Box>
                                        <Box sx={{ textAlign: 'right' }}>
                                            <Typography variant="caption" color="text.secondary">
                                                {new Date(doc.created_at).toLocaleDateString('fr-FR')}
                                            </Typography>
                                            {doc.ocr_processed && (
                                                <Chip label="OCR ✓" size="small" color="success" sx={{ ml: 1 }} />
                                            )}
                                        </Box>
                                    </Box>
                                ))}
                            </Box>
                        ) : (
                            <Box sx={{ textAlign: 'center', py: 4 }}>
                                <DescriptionIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                                <Typography variant="body2" color="text.secondary">
                                    Aucun document récent
                                </Typography>
                            </Box>
                        )}
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
}

export default Dashboard;
