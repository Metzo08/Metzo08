import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Drawer,
    AppBar,
    Toolbar,
    List,
    Typography,
    Divider,
    IconButton,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Avatar,
    Menu,
    MenuItem,
    Tooltip
} from '@mui/material';
import {
    Menu as MenuIcon,
    Dashboard as DashboardIcon,
    People as PeopleIcon,
    Folder as FolderIcon,
    Description as DescriptionIcon,
    Search as SearchIcon,
    Person as PersonIcon,
    Assignment as AssignmentIcon,
    Logout as LogoutIcon,
    Brightness4 as DarkModeIcon,
    Brightness7 as LightModeIcon,
    Event as EventIcon,
    Label as LabelIcon
} from '@mui/icons-material';
import authService from '../services/authService';
import { ThemeContext } from '../App';
import NotificationsCenter from './NotificationsCenter';


const drawerWidth = 260;

const menuItems = [
    { text: 'Tableau de bord', icon: <DashboardIcon />, path: '/dashboard' },
    { text: 'Clients', icon: <PeopleIcon />, path: '/clients' },
    { text: 'Dossiers', icon: <FolderIcon />, path: '/cases' },
    { text: 'Documents', icon: <DescriptionIcon />, path: '/documents' },
    { text: 'Échéances', icon: <EventIcon />, path: '/deadlines' },
    { text: 'Tags', icon: <LabelIcon />, path: '/tags' },
    { text: 'Recherche', icon: <SearchIcon />, path: '/search' },
    { text: 'Utilisateurs', icon: <PersonIcon />, path: '/users', adminOnly: true },
    { text: 'Journal d\'audit', icon: <AssignmentIcon />, path: '/audit' },
];

function Layout({ children, setIsAuthenticated }) {
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);
    const { darkMode, toggleDarkMode } = useContext(ThemeContext);

    const currentUser = authService.getCurrentUser();

    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };

    const handleMenuClick = (path) => {
        navigate(path);
        setMobileOpen(false);
    };

    const handleProfileMenuOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleProfileMenuClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = () => {
        authService.logout();
        setIsAuthenticated(false);
        navigate('/login');
    };

    const drawer = (
        <Box>
            {/* Logo */}
            <Box sx={{
                p: 3,
                textAlign: 'center',
                background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                color: 'white'
            }}>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                    LegalDoc Suite
                </Typography>
                <Typography variant="caption">
                    Gestion Documentaire
                </Typography>
            </Box>

            <Divider />

            {/* Menu de navigation */}
            <List sx={{ px: 2, py: 2 }}>
                {menuItems.map((item) => {
                    // Cacher les éléments admin si l'utilisateur n'est pas admin
                    if (item.adminOnly && currentUser?.role !== 'ADMIN') {
                        return null;
                    }

                    return (
                        <ListItem key={item.text} disablePadding sx={{ mb: 1 }}>
                            <ListItemButton
                                onClick={() => handleMenuClick(item.path)}
                                sx={{
                                    borderRadius: 2,
                                    '&:hover': {
                                        bgcolor: 'primary.light',
                                        color: 'white',
                                        '& .MuiListItemIcon-root': {
                                            color: 'white',
                                        },
                                    },
                                }}
                            >
                                <ListItemIcon sx={{ color: 'primary.main' }}>
                                    {item.icon}
                                </ListItemIcon>
                                <ListItemText primary={item.text} />
                            </ListItemButton>
                        </ListItem>
                    );
                })}
            </List>
        </Box>
    );

    return (
        <Box sx={{ display: 'flex', width: '100%' }}>
            {/* Barre d'application */}
            <AppBar
                position="fixed"
                sx={{
                    width: { sm: `calc(100% - ${drawerWidth}px)` },
                    ml: { sm: `${drawerWidth}px` },
                    bgcolor: 'white',
                    color: 'text.primary',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                }}
            >
                <Toolbar>
                    <IconButton
                        color="inherit"
                        edge="start"
                        onClick={handleDrawerToggle}
                        sx={{ mr: 2, display: { sm: 'none' } }}
                    >
                        <MenuIcon />
                    </IconButton>

                    <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1, fontWeight: 600 }}>
                        {/* Le titre peut être dynamique selon la page */}
                    </Typography>

                    {/* Notifications Center */}
                    <NotificationsCenter />

                    {/* Toggle Dark Mode */}
                    <Tooltip title={darkMode ? "Mode clair" : "Mode sombre"}>
                        <IconButton
                            onClick={toggleDarkMode}
                            color="inherit"
                            sx={{ mr: 2 }}
                        >
                            {darkMode ? <LightModeIcon /> : <DarkModeIcon />}
                        </IconButton>
                    </Tooltip>

                    {/* Profil utilisateur */}
                    <IconButton onClick={handleProfileMenuOpen}>
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                            {currentUser?.username?.charAt(0).toUpperCase() || 'U'}
                        </Avatar>
                    </IconButton>

                    <Menu
                        anchorEl={anchorEl}
                        open={Boolean(anchorEl)}
                        onClose={handleProfileMenuClose}
                    >
                        <MenuItem disabled>
                            <Typography variant="body2">{currentUser?.username || 'Utilisateur'}</Typography>
                        </MenuItem>
                        <Divider />
                        <MenuItem onClick={handleLogout}>
                            <ListItemIcon>
                                <LogoutIcon fontSize="small" />
                            </ListItemIcon>
                            Déconnexion
                        </MenuItem>
                    </Menu>
                </Toolbar>
            </AppBar>

            {/* Drawer */}
            <Box
                component="nav"
                sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
            >
                {/* Mobile drawer */}
                <Drawer
                    variant="temporary"
                    open={mobileOpen}
                    onClose={handleDrawerToggle}
                    ModalProps={{
                        keepMounted: true,
                    }}
                    sx={{
                        display: { xs: 'block', sm: 'none' },
                        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
                    }}
                >
                    {drawer}
                </Drawer>

                {/* Desktop drawer */}
                <Drawer
                    variant="permanent"
                    sx={{
                        display: { xs: 'none', sm: 'block' },
                        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
                    }}
                    open
                >
                    {drawer}
                </Drawer>
            </Box>

            {/* Contenu principal */}
            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    p: 3,
                    width: { sm: `calc(100% - ${drawerWidth}px)` },
                    minHeight: '100vh',
                    bgcolor: 'background.default',
                }}
            >
                <Toolbar /> {/* Espace pour l'AppBar */}
                {children}
            </Box>
        </Box>
    );
}

export default Layout;
