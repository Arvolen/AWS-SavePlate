// src/pages/MyClaims/MyClaimsDetail.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { claimService } from '../../api/api';


import {
  Container,
  Typography,
  Box,
  Card,
  CardMedia,
  CardContent,
  Button,
  CircularProgress,
  Alert,
  Divider,
  Grid,
  Chip,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';

// ✅ Badge for Claim Status
const ClaimStatusBadge = ({ status }) => {
  const theme = useTheme();

  const statusConfig = {
    PENDING: {
      label: 'Pending Vendor Confirmation',
      color: theme.palette.warning.main,
    },
    CONFIRMED: {
      label: 'Ready for Pickup',
      color: theme.palette.info.main,
    },
    RECEIVED: {
      label: 'Received (Complete)',
      color: theme.palette.success.main,
    },
    CANCELLED: {
      label: 'Cancelled',
      color: theme.palette.error.main,
    },
  };

  const { label, color } = statusConfig[status] || {
    label: status,
    color: theme.palette.grey[500],
  };

  return (
    <Chip
      label={label}
      size="small"
      sx={{
        backgroundColor: color,
        color: theme.palette.common.white,
        fontWeight: 600,
      }}
    />
  );
};

const MyClaimsDetail = () => {
  const { id } = useParams(); // claim id
  const navigate = useNavigate();
  const theme = useTheme();

  const [foodItem, setFoodItem] = useState(null);
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ✅ Fetch the claim’s food item details
  useEffect(() => {
    const fetchClaimDetails = async () => {
      try {
        // Fetch claim detail first
        const claimRes = await claimService.detail(id);
        setClaim(claimRes.data);

        // Fetch full food item details linked to this claim
        const foodRes = await claimService.getFoodDetails(id);
        setFoodItem(foodRes.data);
      } catch (err) {
        console.error('Failed to fetch claim or food details:', err);
        setError('Unable to load claim details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    fetchClaimDetails();
  }, [id]);

  if (loading)
    return (
      <Box display="flex" justifyContent="center" mt={10}>
        <CircularProgress />
      </Box>
    );

  if (error)
    return (
      <Typography align="center" color="error" mt={10}>
        {error}
      </Typography>
    );

  if (!foodItem)
    return (
      <Typography align="center" color="text.secondary" mt={10}>
        No data found for this claim.
      </Typography>
    );

  const isFree = foodItem.price === '0.00' || foodItem.is_free_due_to_expiry;
  const vendor =
    foodItem.posted_by?.organization_name ||
    foodItem.posted_by?.username ||
    'Unknown Vendor';

  return (
    <Container maxWidth="md" sx={{ mt: 6 }}>
      <Card
        sx={{
          boxShadow: 5,
          borderRadius: 3,
          overflow: 'hidden',
          backgroundColor: theme.palette.background.paper,
        }}
      >
        <Grid container>
          {/* Image Section */}
          <Grid item xs={12} md={6}>
            <CardMedia
              component="img"
              height="100%"
              image={
                foodItem.image ||
                'https://via.placeholder.com/600x400.png?text=Food+Image'
              }
              alt={foodItem.name}
              sx={{
                objectFit: 'cover',
                height: { xs: 250, md: '100%' },
              }}
            />
          </Grid>

          {/* Details Section */}
          <Grid item xs={12} md={6}>
            <CardContent sx={{ p: 4 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="h5" fontWeight="bold">
                  {foodItem.name}
                </Typography>
                {claim && <ClaimStatusBadge status={claim.status} />}
              </Box>

              <Typography variant="h6" fontWeight="medium" gutterBottom>
                Price:{' '}
                <Box component="span" sx={{ color: isFree ? 'success.main' : 'error.main' }}>
                  {isFree ? 'FREE' : `RM${foodItem.price}`}
                </Box>
              </Typography>

              <Typography variant="body1" color="text.secondary">
                <strong>Vendor:</strong> {vendor}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                <strong>Quantity:</strong> {foodItem.quantity}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                <strong>Pickup:</strong> {foodItem.location_address}
              </Typography>
              <Typography variant="body1" color="text.secondary" gutterBottom>
                <strong>Expires:</strong> {foodItem.expiry_date}
              </Typography>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Description
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                {foodItem.description || 'No description provided.'}
              </Typography>

              {/* Receipt Section */}
              {claim && claim.receipt_code && (
                <Box
                  sx={{
                    p: 2,
                    mt: 2,
                    borderRadius: 2,
                    bgcolor: theme.palette.warning.light,
                    border: `1px solid ${theme.palette.warning.main}`,
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    fontWeight="bold"
                    color="warning.dark"
                  >
                    Pickup Receipt Code (Show this to the Vendor):
                  </Typography>
                  <Typography
                    variant="h6"
                    align="center"
                    sx={{
                      mt: 1,
                      p: 1,
                      fontFamily: 'monospace',
                      backgroundColor: theme.palette.warning.main,
                      color: 'white',
                      borderRadius: 1,
                    }}
                  >
                    {claim.receipt_code}
                  </Typography>
                </Box>
              )}

              {/* Back Button */}
              <Button
                variant="outlined"
                color="primary"
                fullWidth
                sx={{ mt: 3 }}
                onClick={() => navigate('/my-claims')}
              >
                Back to My Claims
              </Button>
            </CardContent>
          </Grid>
        </Grid>
      </Card>
    </Container>
  );
};

export default MyClaimsDetail;
