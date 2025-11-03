import React, { useState } from 'react';
import { useNavigate, Link as RouterLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  AppBar, Toolbar, Typography, Button, Box, Drawer, 
  List, ListItem, ListItemButton, ListItemIcon, ListItemText, 
  CssBaseline, Divider, IconButton, Badge, Menu, MenuItem,
  ListItemIcon as MuiListItemIcon 
} from '@mui/material';
import { 
  Dashboard as DashboardIcon, 
  Upload as UploadIcon, 
  Logout as LogoutIcon,
  Notifications as NotificationsIcon,
  ReportProblem as ReportProblemIcon,
  AccountCircle as AccountCircleIcon
} from '@mui/icons-material';

const drawerWidth = 240;

const Layout = ({ children }) => {
  const { logout, user, alerts, setAlerts } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleAlertMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleAlertMenuClose = () => {
    setAnchorEl(null);
    setAlerts([]);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
    { text: 'My Profile', icon: <AccountCircleIcon />, path: '/profile' },
    user.role === 'Admin' && { text: 'Upload Data', icon: <UploadIcon />, path: '/upload' }
  ].filter(Boolean);

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <AppBar 
        position="fixed" 
        sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}
      >
        <Toolbar>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            Crime Prediction & Reporting
          </Typography>
          <Typography sx={{ mr: 2 }}>
            Welcome, {user.name} ({user.role})
          </Typography>
          <IconButton color="inherit" onClick={handleAlertMenuOpen}>
            <Badge badgeContent={alerts.length} color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>
          <Button color="inherit" onClick={handleLogout} startIcon={<LogoutIcon />}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>
      
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleAlertMenuClose}
        PaperProps={{ sx: { width: 360, maxHeight: 400 } }}
      >
        {alerts.length === 0 ? (
          <MenuItem onClick={handleAlertMenuClose}>No new alerts</MenuItem>
        ) : (
          alerts.map((alert) => (
            <MenuItem key={alert._id} onClick={handleAlertMenuClose}>
              <MuiListItemIcon>
                <ReportProblemIcon color="error" />
              </MuiListItemIcon>
              <ListItemText 
                primary={`High-Risk: ${alert.category}`}
                secondary={alert.description}
              />
            </MenuItem>
          ))
        )}
      </Menu>

      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box' },
        }}
      >
        <Toolbar />
        <Box sx={{ overflow: 'auto' }}>
          <List>
            {menuItems.map((item) => (
              <ListItem key={item.text} disablePadding>
                <ListItemButton
                  component={RouterLink} 
                  to={item.path}
                  selected={location.pathname === item.path}
                >
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.text} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <Toolbar />
        {children}
      </Box>
    </Box>
  );
};

export default Layout;