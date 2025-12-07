import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Container,
    Box,
    Card,
    CardContent,
    TextField,
    Button,
    Typography,
    Alert,
    InputAdornment,
    IconButton,
    Grid,
    Paper
} from '@mui/material';
import { Visibility, VisibilityOff, Lock, Person, Description, Security, Speed } from '@mui/icons-material';
import authService from '../services/authService';

function Login({ setIsAuthenticated }) {
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await authService.login(username, password);
            setIsAuthenticated(true);
            navigate('/dashboard');
        } catch (err) {
            setError('Identifiants incorrects. Veuillez réessayer.');
            console.error('Login error:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            }}
        >
            <Container maxWidth="lg">
                <Grid container spacing={0} sx={{ minHeight: '600px' }}>
                    {/* Partie gauche - Formulaire de connexion */}
                    <Grid item xs={12} md={6}>
                        <Card elevation={8} sx={{ height: '100%', borderRadius: { xs: 3, md: '12px 0 0 12px' } }}>
                            <CardContent sx={{ p: 4, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                {/* Logo et titre */}
                                <Box sx={{ textAlign: 'center', mb: 4 }}>
                                    <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 700, color: 'primary.main' }}>
                                        LegalDoc Suite
                                    </Typography>
                                    <Typography variant="body1" color="text.secondary">
                                        Gestion documentaire sécurisée
                                    </Typography>
                                </Box>

                                {/* Formulaire de connexion */}
                                <form onSubmit={handleSubmit}>
                                    <TextField
                                        fullWidth
                                        label="Nom d'utilisateur"
                                        variant="outlined"
                                        margin="normal"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        required
                                        autoFocus
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <Person color="action" />
                                                </InputAdornment>
                                            ),
                                        }}
                                    />

                                    <TextField
                                        fullWidth
                                        label="Mot de passe"
                                        type={showPassword ? 'text' : 'password'}
                                        variant="outlined"
                                        margin="normal"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <Lock color="action" />
                                                </InputAdornment>
                                            ),
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    <IconButton
                                                        onClick={() => setShowPassword(!showPassword)}
                                                        edge="end"
                                                    >
                                                        {showPassword ? <VisibilityOff /> : <Visibility />}
                                                    </IconButton>
                                                </InputAdornment>
                                            ),
                                        }}
                                    />

                                    {error && (
                                        <Alert severity="error" sx={{ mt: 2 }}>
                                            {error}
                                        </Alert>
                                    )}

                                    <Button
                                        type="submit"
                                        fullWidth
                                        variant="contained"
                                        size="large"
                                        disabled={loading}
                                        sx={{ mt: 3, mb: 2, py: 1.5, fontWeight: 600 }}
                                    >
                                        {loading ? 'Connexion...' : 'Se connecter'}
                                    </Button>
                                </form>

                                {/* Informations supplémentaires */}
                                <Box sx={{ mt: 3, textAlign: 'center' }}>
                                    <Typography variant="caption" color="text.secondary">
                                        Confidentiel - Usage strictement réservé au cabinet
                                    </Typography>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>

                    {/* Partie droite - Informations de bienvenue */}
                    <Grid item xs={12} md={6} sx={{ display: { xs: 'none', md: 'block' } }}>
                        <Paper
                            elevation={8}
                            sx={{
                                height: '100%',
                                borderRadius: '0 12px 12px 0',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                color: 'white',
                                p: 5,
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'center'
                            }}
                        >
                            <Typography variant="h3" gutterBottom sx={{ fontWeight: 700, mb: 3 }}>
                                Bienvenue
                            </Typography>
                            <Typography variant="h6" sx={{ mb: 4, opacity: 0.9 }}>
                                Votre solution complète de gestion documentaire pour cabinets d'avocats
                            </Typography>

                            <Box sx={{ mt: 4 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                                    <Security sx={{ fontSize: 40, mr: 2 }} />
                                    <Box>
                                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                            Sécurité maximale
                                        </Typography>
                                        <Typography variant="body2" sx={{ opacity: 0.8 }}>
                                            Chiffrement et permissions granulaires
                                        </Typography>
                                    </Box>
                                </Box>

                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                                    <Description sx={{ fontSize: 40, mr: 2 }} />
                                    <Box>
                                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                            Gestion intelligente
                                        </Typography>
                                        <Typography variant="body2" sx={{ opacity: 0.8 }}>
                                            OCR et recherche plein-texte avancée
                                        </Typography>
                                    </Box>
                                </Box>

                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    <Speed sx={{ fontSize: 40, mr: 2 }} />
                                    <Box>
                                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                            Audit complet
                                        </Typography>
                                        <Typography variant="body2" sx={{ opacity: 0.8 }}>
                                            Traçabilité de toutes les actions
                                        </Typography>
                                    </Box>
                                </Box>
                            </Box>

                            <Box sx={{ mt: 5, pt: 3, borderTop: '1px solid rgba(255,255,255,0.2)' }}>
                                <Typography variant="body2" sx={{ opacity: 0.7 }}>
                                    © 2024 LegalDoc Suite - Tous droits réservés
                                </Typography>
                            </Box>
                        </Paper>
                    </Grid>
                </Grid>
            </Container>
        </Box>
    );
}

export default Login;
