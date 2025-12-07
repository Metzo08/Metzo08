import React, { useState, useContext } from 'react';
import {
    IconButton,
    Badge,
    Menu,
    MenuItem,
    ListItemIcon,
    ListItemText,
    Typography,
    Divider,
    Box,
    Chip
} from '@mui/material';
import {
    Notifications as NotificationsIcon,
    Description as DocumentIcon,
    Folder as FolderIcon,
    Person as PersonIcon,
    CheckCircle as CheckIcon
} from '@mui/icons-material';

function NotificationsCenter() {
    const [anchorEl, setAnchorEl] = useState(null);
    const [notifications, setNotifications] = useState([
        {
            id: 1,
            type: 'document',
            title: 'Nouveau document uploadé',
            message: 'Contrat de location - Dupont',
            time: 'Il y a 5 min',
            read: false,
        },
        {
            id: 2,
            type: 'case',
            title: 'Dossier assigné',
            message: 'DOS-2024-006 vous a été assigné',
            time: 'Il y a 1h',
            read: false,
        },
        {
            id: 3,
            type: 'user',
            title: 'Nouvel utilisateur',
            message: 'Marc Dupont a rejoint l\'équipe',
            time: 'Il y a 2h',
            read: true,
        },
    ]);

    const unreadCount = notifications.filter(n => !n.read).length;

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleMarkAsRead = (id) => {
        setNotifications(notifications.map(n =>
            n.id === id ? { ...n, read: true } : n
        ));
    };

    const handleMarkAllAsRead = () => {
        setNotifications(notifications.map(n => ({ ...n, read: true })));
    };

    const getIcon = (type) => {
        switch (type) {
            case 'document':
                return <DocumentIcon color="primary" />;
            case 'case':
                return <FolderIcon color="secondary" />;
            case 'user':
                return <PersonIcon color="success" />;
            default:
                return <NotificationsIcon />;
        }
    };

    return (
        <>
            <IconButton color="inherit" onClick={handleClick}>
                <Badge badgeContent={unreadCount} color="error">
                    <NotificationsIcon />
                </Badge>
            </IconButton>

            <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleClose}
                PaperProps={{
                    sx: {
                        width: 360,
                        maxHeight: 480,
                    },
                }}
            >
                <Box sx={{ px: 2, py: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        Notifications
                    </Typography>
                    {unreadCount > 0 && (
                        <Chip
                            label={`${unreadCount} non lue${unreadCount > 1 ? 's' : ''}`}
                            size="small"
                            color="error"
                            onClick={handleMarkAllAsRead}
                            sx={{ cursor: 'pointer' }}
                        />
                    )}
                </Box>
                <Divider />

                {notifications.length === 0 ? (
                    <Box sx={{ p: 3, textAlign: 'center' }}>
                        <NotificationsIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                        <Typography color="text.secondary">
                            Aucune notification
                        </Typography>
                    </Box>
                ) : (
                    notifications.map((notification) => (
                        <MenuItem
                            key={notification.id}
                            onClick={() => handleMarkAsRead(notification.id)}
                            sx={{
                                py: 1.5,
                                px: 2,
                                bgcolor: notification.read ? 'transparent' : 'action.hover',
                                '&:hover': {
                                    bgcolor: 'action.selected',
                                },
                            }}
                        >
                            <ListItemIcon>
                                {getIcon(notification.type)}
                            </ListItemIcon>
                            <ListItemText
                                primary={
                                    <Typography variant="subtitle2" sx={{ fontWeight: notification.read ? 400 : 600 }}>
                                        {notification.title}
                                    </Typography>
                                }
                                secondary={
                                    <>
                                        <Typography variant="body2" color="text.secondary">
                                            {notification.message}
                                        </Typography>
                                        <Typography variant="caption" color="text.disabled">
                                            {notification.time}
                                        </Typography>
                                    </>
                                }
                            />
                            {!notification.read && (
                                <CheckIcon fontSize="small" color="action" />
                            )}
                        </MenuItem>
                    ))
                )}
            </Menu>
        </>
    );
}

export default NotificationsCenter;
