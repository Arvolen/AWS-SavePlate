// src/pages/Restaurant/CreateListing.jsx

import React, { useState } from 'react';
import { foodService } from '../../api/api';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  TextField,
  Button,
  Grid,
  MenuItem,
  Alert,
  Paper,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';

const GiveawayReasonChoices = {
  SURPLUS: 'Surplus Stock',
  NEAR_EXPIRY: 'Near Expiry Date',
  BAD_CONDITION: 'Cosmetic/Minor Condition Issue',
  OTHER: 'Other Reason',
};

const CreateListing = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    quantity: '',
    location_address: '',
    expiry_date: '',
    price: '0.00',
    giveaway_reason: 'SURPLUS',
    image: null,
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'file' ? files[0] : value,
    }));
  };

  const isExpired =
    formData.expiry_date && new Date(formData.expiry_date) < new Date();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (isExpired && parseFloat(formData.price) > 0) {
      setError('Expired food items must be listed for RM0.00.');
      setLoading(false);
      return;
    }

    const data = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      data.append(key, value);
    });

    try {
      await foodService.create(data);
      alert('✅ Food item successfully listed!');
      navigate('/vendor/listings');
    } catch (err) {
      console.error('Listing failed:', err.response?.data);
const errors = err.response?.data
  ? Object.entries(err.response.data)
      .map(([key, val]) => {
        if (Array.isArray(val)) return `${key}: ${val.join(' ')}`;
        if (typeof val === 'string') return `${key}: ${val}`;
        if (typeof val === 'object' && val !== null) return `${key}: ${JSON.stringify(val)}`;
        return `${key}: ${val}`;
      })
      .join('\n')
  : 'Listing failed due to an unknown error.';
      setError(errors);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        maxWidth: 700,
        mx: 'auto',
        mt: 6,
        p: 4,
      }}
    >
      <Paper elevation={3} sx={{ p: 4, borderRadius: 3 }}>
        <Typography
          variant="h5"
          fontWeight="bold"
          gutterBottom
          color={theme.palette.text.primary}
        >
          Create New Food Listing
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3, whiteSpace: 'pre-wrap' }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          {/* Name */}
          <TextField
            label="Food Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            fullWidth
            required
            margin="normal"
          />

          {/* Description */}
          <TextField
            label="Description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            fullWidth
            required
            margin="normal"
            multiline
            rows={3}
          />

          {/* Quantity */}
          <TextField
            label="Quantity (e.g., 5 kg, 10 loaves)"
            name="quantity"
            value={formData.quantity}
            onChange={handleChange}
            fullWidth
            required
            margin="normal"
          />

          {/* Pickup Address */}
          <TextField
            label="Pickup Address"
            name="location_address"
            value={formData.location_address}
            onChange={handleChange}
            fullWidth
            margin="normal"
            placeholder="Will default to your profile address if empty"
          />

          {/* Expiry + Price */}
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Expiry Date"
                type="date"
                name="expiry_date"
                value={formData.expiry_date}
                onChange={handleChange}
                fullWidth
                required
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Price (RM)"
                type="number"
                name="price"
                step="0.01"
                value={formData.price}
                onChange={handleChange}
                fullWidth
                required
                inputProps={{ min: 0 }}
                error={isExpired}
                helperText={isExpired ? 'Must be RM0.00 if expired.' : ''}
              />
            </Grid>
          </Grid>

          {/* Giveaway Reason */}
          <TextField
            select
            label="Reason for Giveaway"
            name="giveaway_reason"
            value={formData.giveaway_reason}
            onChange={handleChange}
            fullWidth
            required
            margin="normal"
          >
            {Object.entries(GiveawayReasonChoices).map(([key, label]) => (
              <MenuItem key={key} value={key}>
                {label}
              </MenuItem>
            ))}
          </TextField>

          {/* Image */}
          <Box sx={{ mt: 2 }}>
            <Typography variant="body1" sx={{ mb: 1 }}>
              Upload Image
            </Typography>
            <input
              type="file"
              name="image"
              accept="image/*"
              onChange={handleChange}
              style={{
                border: `1px solid ${theme.palette.divider}`,
                borderRadius: 8,
                padding: '8px',
                width: '100%',
                cursor: 'pointer',
              }}
            />
          </Box>

          {/* Submit */}
          <Button
            type="submit"
            variant="contained"
            color="success"
            fullWidth
            sx={{ mt: 4, py: 1.2 }}
            disabled={loading}
          >
            {loading ? 'Posting...' : 'List Food Item'}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default CreateListing;
