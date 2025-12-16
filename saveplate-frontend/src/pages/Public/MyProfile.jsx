import React from "react";
import { Box, Paper, Typography, Divider, Stack, Button } from "@mui/material";
import { useAuth } from "../../hooks/useAuth";
import { useNavigate } from "react-router-dom";

const MyProfile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <Box textAlign="center" mt={10}>
        <Typography variant="h6" color="text.secondary">
          You need to log in to view your profile.
        </Typography>
        <Button
          variant="contained"
          color="primary"
          sx={{ mt: 3 }}
          onClick={() => navigate("/login")}
        >
          Go to Login
        </Button>
      </Box>
    );
  }

  const roleDisplay = {
    ORG: "Vendor Organization",
    NGO: "Non-Governmental Organization",
    IND: "Individual Consumer",
    ADMIN: "System Administrator",
  };

  // Try to extract organization name from the nested profile (if it exists)
  const organizationName =
    user.vendor_profile?.organization_name ||
    user.ngo_profile?.organization_name ||
    null;

  return (
    <Box maxWidth="700px" mx="auto" mt={6} mb={8}>
      <Paper sx={{ p: 4, borderRadius: 2 }}>
        <Typography variant="h5" fontWeight="bold" gutterBottom>
          My Profile
        </Typography>
        <Divider sx={{ mb: 3 }} />

        <Stack spacing={2}>
          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Username
            </Typography>
            <Typography variant="body1">{user.username}</Typography>
          </Box>

          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Email
            </Typography>
            <Typography variant="body1">{user.email}</Typography>
          </Box>

          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              User Type
            </Typography>
            <Typography variant="body1">
              {roleDisplay[user.user_type] || user.user_type}
            </Typography>
          </Box>

          {organizationName && (
            <Box>
              <Typography variant="subtitle2" color="text.secondary">
                Organization Name
              </Typography>
              <Typography variant="body1">{organizationName}</Typography>
            </Box>
          )}

          {user.phone_number && (
            <Box>
              <Typography variant="subtitle2" color="text.secondary">
                Phone Number
              </Typography>
              <Typography variant="body1">{user.phone_number}</Typography>
            </Box>
          )}
        </Stack>

        <Divider sx={{ my: 3 }} />

        <Stack direction="row" justifyContent="flex-end" spacing={2}>
          <Button variant="outlined" onClick={() => navigate(-1)}>
            Back
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={() => navigate("/update-profile")}
          >
            Edit Profile
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
};

export default MyProfile;
