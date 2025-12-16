// src/pages/Auth/RegisterPage.jsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  Box,
  Button,
  Container,
  TextField,
  Typography,
  Alert,
  Paper,
  MenuItem,
} from '@mui/material';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    re_password: '',
    phone_number: '',
    user_type: 'IND',
    profile_data: {},
  });

  const [error, setError] = useState(null);

  // Profile templates for each user type
  const INITIAL_PROFILE_DATA = {
    ORG: {
      organization_name: '',
      category: 'RESTAURANT',
      location_address: '',
      business_registration_number: '',
      tax_id: '',
    },
    NGO: {
      organization_name: '',
      registration_number: '',
      focus_area: '',
    },
    IND: {
      address: '',
      national_id_number: '',
    },
  };

  // General input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Switch user type
  const handleUserTypeChange = (e) => {
    const value = e.target.value;
    setFormData({
      ...formData,
      user_type: value,
      profile_data: INITIAL_PROFILE_DATA[value] || {},
    });
  };

  // Nested profile changes
  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      profile_data: { ...formData.profile_data, [name]: value },
    });
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (formData.password !== formData.re_password) {
      setError('Passwords do not match.');
      return;
    }

    try {
      await register(formData);
      navigate('/login', { replace: true });
    } catch (err) {
      console.error('Registration error:', err.response?.data || err.message);
      if (err.response?.data) {
        const messages = Object.entries(err.response.data)
          .map(([field, msgs]) => `${field}: ${Array.isArray(msgs) ? msgs.join(' ') : msgs}`)
          .join(' ');
        setError(messages);
      } else {
        setError('Registration failed. Please check your inputs.');
      }
    }
  };

  // Dynamic profile fields
  const renderProfileFields = () => {
    switch (formData.user_type) {
      case 'ORG':
        return (
          <>
            <TextField
              fullWidth
              label="Organization Name"
              name="organization_name"
              value={formData.profile_data.organization_name || ''}
              onChange={handleProfileChange}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              select
              label="Category"
              name="category"
              value={formData.profile_data.category || 'RESTAURANT'}
              onChange={handleProfileChange}
              margin="normal"
              required
            >
              <MenuItem value="RESTAURANT">Restaurant</MenuItem>
              <MenuItem value="SUPERMARKET">Supermarket</MenuItem>
              <MenuItem value="INDEPENDENT_VENDOR">Independent Vendor</MenuItem>
            </TextField>
            <TextField
              fullWidth
              label="Business Registration Number"
              name="business_registration_number"
              value={formData.profile_data.business_registration_number || ''}
              onChange={handleProfileChange}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="Tax ID (optional)"
              name="tax_id"
              value={formData.profile_data.tax_id || ''}
              onChange={handleProfileChange}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Location Address"
              name="location_address"
              value={formData.profile_data.location_address || ''}
              onChange={handleProfileChange}
              margin="normal"
              required
            />
          </>
        );

      case 'NGO':
        return (
          <>
            <TextField
              fullWidth
              label="Organization Name"
              name="organization_name"
              value={formData.profile_data.organization_name || ''}
              onChange={handleProfileChange}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="Registration Number"
              name="registration_number"
              value={formData.profile_data.registration_number || ''}
              onChange={handleProfileChange}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="Focus Area"
              name="focus_area"
              value={formData.profile_data.focus_area || ''}
              onChange={handleProfileChange}
              margin="normal"
              required
            />
          </>
        );

      case 'IND':
        return (
          <>
            <TextField
              fullWidth
              label="Address"
              name="address"
              value={formData.profile_data.address || ''}
              onChange={handleProfileChange}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="National ID Number"
              name="national_id_number"
              value={formData.profile_data.national_id_number || ''}
              onChange={handleProfileChange}
              margin="normal"
              required
            />
          </>
        );

      default:
        return null;
    }
  };

  return (
    <Container
      maxWidth="sm"
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
      }}
    >
      <Paper
        elevation={4}
        sx={{
          p: 4,
          width: '100%',
          borderRadius: 3,
          backgroundColor: 'background.paper',
        }}
      >
        <Typography
          variant="h4"
          fontWeight={600}
          gutterBottom
          color="primary"
          align="center"
        >
          Register
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <TextField
            fullWidth
            label="Username"
            name="username"
            value={formData.username}
            onChange={handleChange}
            margin="normal"
            required
          />

          <TextField
            fullWidth
            label="Email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            margin="normal"
            required
          />

          <TextField
            fullWidth
            label="Password"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            margin="normal"
            required
          />

          <TextField
            fullWidth
            label="Confirm Password"
            type="password"
            name="re_password"
            value={formData.re_password}
            onChange={handleChange}
            margin="normal"
            required
          />

          <TextField
            fullWidth
            label="Phone Number"
            name="phone_number"
            value={formData.phone_number}
            onChange={handleChange}
            margin="normal"
            required
          />

          <TextField
            fullWidth
            select
            label="Account Type"
            name="user_type"
            value={formData.user_type}
            onChange={handleUserTypeChange}
            margin="normal"
            required
          >
            <MenuItem value="IND">Consumer / Individual</MenuItem>
            <MenuItem value="ORG">Vendor / Business</MenuItem>
            <MenuItem value="NGO">NGO / Charity</MenuItem>
          </TextField>

          {renderProfileFields()}

          <Button
            fullWidth
            type="submit"
            variant="contained"
            color="primary"
            size="large"
            sx={{ mt: 3, mb: 2, borderRadius: 2 }}
          >
            Register
          </Button>
        </Box>

        <Typography variant="body2" align="center" color="text.secondary">
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#2e7d32', textDecoration: 'none' }}>
            Login here
          </Link>
        </Typography>
      </Paper>
    </Container>
  );
};

export default RegisterPage;
