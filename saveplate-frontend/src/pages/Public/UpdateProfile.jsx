import React, { useState, useEffect } from "react";
import {
  Container,
  Typography,
  Box,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Paper,
  Stack,
} from "@mui/material";
import { useAuth } from "../../hooks/useAuth";
import { useNavigate } from "react-router-dom";

const UpdateProfile = () => {
  const { user, updateProfile, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    username: "",
    phone_number: "",
    organization_name: "",
    address: "",
    business_registration_number: "",
    registration_number: "",
    focus_area: "",
    national_id_number: "",
  });

  const [status, setStatus] = useState({ loading: false, message: "", error: "" });

  // ----------------------------------------------------
  // Load user data when available
  // ----------------------------------------------------
  useEffect(() => {
    if (user) {
      setFormData({
        email: user.email || "",
        username: user.username || "",
        phone_number: user.phone_number || "",
        organization_name:
          user.vendor_profile?.organization_name ||
          user.ngo_profile?.organization_name ||
          "",
        address:
          user.vendor_profile?.location_address ||
          user.ngo_profile?.address ||
          user.consumer_profile?.address ||
          "",
        business_registration_number:
          user.vendor_profile?.business_registration_number || "",
        registration_number: user.ngo_profile?.registration_number || "",
        focus_area: user.ngo_profile?.focus_area || "",
        national_id_number: user.consumer_profile?.national_id_number || "",
      });
    }
  }, [user]);

  // ----------------------------------------------------
  // Handle input change
  // ----------------------------------------------------
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ----------------------------------------------------
  // Handle profile update
  // ----------------------------------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, message: "", error: "" });

    try {
      const response = await updateProfile(formData);
      setStatus({
        loading: false,
        message: response.message || "Profile updated successfully.",
        error: "",
      });
      await refreshUser();
    } catch (error) {
      setStatus({
        loading: false,
        message: "",
        error:
          error.response?.data?.error ||
          "Failed to update profile. Please try again.",
      });
    }
  };

  const handleCancel = () => {
    navigate(-1);
  };

  if (!user) {
    return (
      <Container sx={{ mt: 8 }}>
        <Alert severity="warning">You must be logged in to edit your profile.</Alert>
      </Container>
    );
  }

  // ----------------------------------------------------
  // Render user-type specific fields
  // ----------------------------------------------------
  const renderUserSpecificFields = () => {
    switch (user.user_type) {
      case "ORG":
        return (
          <>
            <TextField
              label="Organization Name"
              name="organization_name"
              value={formData.organization_name}
              onChange={handleChange}
              fullWidth
              required
            />
            <TextField
              label="Business Registration Number"
              name="business_registration_number"
              value={formData.business_registration_number}
              onChange={handleChange}
              fullWidth
              required
            />
            <TextField
              label="Address (Pickup Location)"
              name="address"
              value={formData.address}
              onChange={handleChange}
              fullWidth
              multiline
            />
          </>
        );

      case "NGO":
        return (
          <>
            <TextField
              label="Organization Name"
              name="organization_name"
              value={formData.organization_name}
              onChange={handleChange}
              fullWidth
              required
            />
            <TextField
              label="Registration Number"
              name="registration_number"
              value={formData.registration_number}
              onChange={handleChange}
              fullWidth
              required
            />
            <TextField
              label="Focus Area"
              name="focus_area"
              value={formData.focus_area}
              onChange={handleChange}
              fullWidth
            />
            <TextField
              label="Address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              fullWidth
              multiline
            />
          </>
        );

      case "IND":
        return (
          <>
            <TextField
              label="Home Address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              fullWidth
              multiline
            />
            <TextField
              label="National ID Number"
              name="national_id_number"
              value={formData.national_id_number}
              onChange={handleChange}
              fullWidth
              required
            />
          </>
        );

      case "ADM":
        return (
          <Alert severity="info">
            Admin users have limited editable fields.
          </Alert>
        );

      default:
        return null;
    }
  };

  // ----------------------------------------------------
  // Render
  // ----------------------------------------------------
  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Paper elevation={2} sx={{ p: 4, borderRadius: 3 }}>
        <Typography variant="h5" fontWeight="bold" gutterBottom>
          Edit Profile
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Logged in as <strong>{user.username}</strong> ({user.user_type})
        </Typography>

        <form onSubmit={handleSubmit}>
          <Stack spacing={2}>
            {/* Shared Fields */}
            <TextField
              label="Email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              fullWidth
              required
            />
            <TextField
              label="Username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              fullWidth
              required
            />
            <TextField
              label="Phone Number"
              name="phone_number"
              value={formData.phone_number}
              onChange={handleChange}
              fullWidth
            />

            {/* Conditional Fields */}
            {renderUserSpecificFields()}

            {/* Status Alerts */}
            {status.error && <Alert severity="error">{status.error}</Alert>}
            {status.message && <Alert severity="success">{status.message}</Alert>}

            {/* Buttons */}
            <Box textAlign="center" mt={2}>
              <Stack direction="row" spacing={2} justifyContent="center">
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  disabled={status.loading}
                >
                  {status.loading ? (
                    <CircularProgress size={24} color="inherit" />
                  ) : (
                    "Save Changes"
                  )}
                </Button>

                <Button
                  variant="outlined"
                  color="secondary"
                  onClick={handleCancel}
                  disabled={status.loading}
                >
                  Cancel
                </Button>
              </Stack>
            </Box>
          </Stack>
        </form>
      </Paper>
    </Container>
  );
};

export default UpdateProfile;
