import React, { useState, useEffect, createContext, useMemo } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box, ThemeProvider, CssBaseline } from '@mui/material';
import { lightTheme, darkTheme } from './theme';
import authService from './services/authService';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import Cases from './pages/Cases';
import Documents from './pages/Documents';
import Search from './pages/Search';
import Users from './pages/Users';
import AuditLog from './pages/AuditLog';
import Deadlines from './pages/Deadlines';
import Tags from './pages/Tags';
import Layout from './components/Layout';

// Context pour le thème
export const ThemeContext = createContext({
    darkMode: false,
    toggleDarkMode: () => { },
});

// Composant pour protéger les routes
const PrivateRoute = ({ children }) => {
    return authService.isAuthenticated() ? children : <Navigate to="/login" />;
};

function App() {
    const [isAuthenticated, setIsAuthenticated] = useState(authService.isAuthenticated());

    // Récupérer la préférence de thème depuis localStorage
    const [darkMode, setDarkMode] = useState(() => {
        const savedMode = localStorage.getItem('darkMode');
        return savedMode === 'true';
    });

    // Sauvegarder la préférence de thème
    useEffect(() => {
        localStorage.setItem('darkMode', darkMode);
    }, [darkMode]);

    const toggleDarkMode = () => {
        setDarkMode(!darkMode);
    };

    // Mémoriser le thème pour éviter les re-renders inutiles
    const theme = useMemo(
        () => (darkMode ? darkTheme : lightTheme),
        [darkMode]
    );

    const themeContextValue = useMemo(
        () => ({ darkMode, toggleDarkMode }),
        [darkMode]
    );

    useEffect(() => {
        // Vérifier l'authentification au chargement
        setIsAuthenticated(authService.isAuthenticated());
    }, []);

    return (
        <ThemeContext.Provider value={themeContextValue}>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                <Box sx={{ display: 'flex', minHeight: '100vh' }}>
                    <Routes>
                        {/* Route publique */}
                        <Route path="/login" element={<Login setIsAuthenticated={setIsAuthenticated} />} />

                        {/* Routes protégées */}
                        <Route
                            path="/*"
                            element={
                                <PrivateRoute>
                                    <Layout setIsAuthenticated={setIsAuthenticated}>
                                        <Routes>
                                            <Route path="/" element={<Dashboard />} />
                                            <Route path="/dashboard" element={<Dashboard />} />
                                            <Route path="/clients" element={<Clients />} />
                                            <Route path="/cases" element={<Cases />} />
                                            <Route path="/documents" element={<Documents />} />
                                            <Route path="/deadlines" element={<Deadlines />} />
                                            <Route path="/tags" element={<Tags />} />
                                            <Route path="/search" element={<Search />} />
                                            <Route path="/users" element={<Users />} />
                                            <Route path="/audit" element={<AuditLog />} />
                                            <Route path="*" element={<Navigate to="/" />} />
                                        </Routes>
                                    </Layout>
                                </PrivateRoute>
                            }
                        />
                    </Routes>
                </Box>
            </ThemeProvider>
        </ThemeContext.Provider>
    );
}

export default App;
