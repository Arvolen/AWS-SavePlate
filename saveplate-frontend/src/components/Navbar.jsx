// src/components/Navbar.jsx

import React, { useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Stack,
  Divider,
  Menu,
  MenuItem,
  IconButton,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { AccountCircle } from "@mui/icons-material";
import { useAuth } from "../hooks/useAuth";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();

  // Profile menu state
  const [anchorEl, setAnchorEl] = useState(null);
  const openMenu = Boolean(anchorEl);

  const handleMenuOpen = (e) => setAnchorEl(e.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleLogout = async () => {
    handleMenuClose();
    await logout();
    navigate("/");
  };

  const handleEditProfile = () => {
    handleMenuClose();
    navigate("/update-profile");
  };

  const handleViewProfile = () => {
    handleMenuClose();
    navigate("/my-profile");
  };

  // Role constants
  const ORG = "ORG";
  const NGO = "NGO";
  const IND = "IND";
  const ADMIN = "ADMIN";

  const navLinks = [
    { label: "Browse Food", path: "/", roles: [ORG, NGO, IND, ADMIN] },
    { label: "List Food", path: "/vendor/listings/add", roles: [ORG] },
    { label: "My Listings", path: "/vendor/listings", roles: [ORG] },
    { label: "My Claims", path: "/my-claims", roles: [NGO, IND] },
    { label: "Approve Users", path: "/admin/approve-users", roles: [ADMIN] },
    { label: "Manage Users", path: "/admin/manage-users", roles: [ADMIN] },
    { label: "Manage Listings", path: "/admin/manage-listings", roles: [ADMIN] },
  ];

  const userLinks = user
    ? navLinks.filter((link) => link.roles.includes(user.user_type))
    : [];

  return (
    <AppBar
      position="sticky"
      elevation={1}
      sx={{
        backgroundColor: theme.palette.background.paper,
        color: theme.palette.text.primary,
        borderBottom: `1px solid ${theme.palette.divider}`,
      }}
    >
      <Toolbar sx={{ justifyContent: "space-between", flexWrap: "wrap" }}>
        {/* Brand */}
        <Typography
          variant="h6"
          fontWeight="bold"
          component={RouterLink}
          to="/"
          sx={{
            color: theme.palette.primary.main,
            textDecoration: "none",
            fontSize: "1.5rem",
            "&:hover": { color: theme.palette.primary.dark },
          }}
        >
          SavePlate 🍽️
        </Typography>

        <Stack direction="row" spacing={2} alignItems="center">
          {user ? (
            <>
              {/* Role-based Links */}
              {userLinks.map((link) => (
                <Button
                  key={link.path}
                  component={RouterLink}
                  to={link.path}
                  color="inherit"
                  sx={{ textTransform: "none" }}
                >
                  {link.label}
                </Button>
              ))}

              <Divider
                orientation="vertical"
                flexItem
                sx={{ mx: 1, display: { xs: "none", sm: "block" } }}
              />

              {/* Profile Menu */}
              <IconButton color="inherit" onClick={handleMenuOpen}>
                <AccountCircle fontSize="large" />
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={openMenu}
                onClose={handleMenuClose}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
              >
                <MenuItem disabled>
                  Logged in as <strong>&nbsp;{user.username}</strong>
                </MenuItem>
                <Divider />
                <MenuItem onClick={handleViewProfile}>View Profile</MenuItem>
                <MenuItem onClick={handleEditProfile}>Edit Profile</MenuItem>
                <MenuItem onClick={handleLogout}>Logout</MenuItem>
              </Menu>
            </>
          ) : (
            <>
              <Button
                component={RouterLink}
                to="/login"
                variant="contained"
                color="primary"
                size="small"
                sx={{ textTransform: "none" }}
              >
                Login
              </Button>
              <Button
                component={RouterLink}
                to="/register"
                variant="outlined"
                color="primary"
                size="small"
                sx={{ textTransform: "none" }}
              >
                Register
              </Button>
            </>
          )}
        </Stack>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
