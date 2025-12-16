import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { foodService, claimService } from '../../api/api';
import { useAuth } from '../../hooks/useAuth';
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
  Grid
} from '@mui/material';
import { useTheme } from '@mui/material/styles';

const FoodItemDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const theme = useTheme();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [claimError, setClaimError] = useState(null);
  const [isClaiming, setIsClaiming] = useState(false);

  // ✅ Fetch food item detail
  useEffect(() => {
    const fetchItem = async () => {
      try {
        const response = await foodService.detail(id);
        setItem(response.data);
      } catch (err) {
        console.error('Failed to fetch item details:', err);
        setError('Food item not found or is unavailable.');
      } finally {
        setLoading(false);
      }
    };
    fetchItem();
  }, [id]);

  // ✅ Handle claiming
  const handleClaim = async () => {
    if (!user) {
      alert('Please log in to claim this food item.');
      navigate('/login');
      return;
    }

    if (user.user_type !== 'IND' && user.user_type !== 'NGO') {
      alert('Only consumers or NGOs can claim items.');
      return;
    }

    setIsClaiming(true);
    setClaimError(null);

    try {
      await claimService.create(item.id);

      alert(`Successfully claimed "${item.name}"! Check your "My Claims" page.`);
      navigate('/my-claims');
    } catch (err) {
      console.error('Claim failed:', err.response?.data);
      const errMsg =
        err.response?.data?.non_field_errors?.[0] ||
        err.response?.data?.food_item?.[0] ||
        err.response?.data?.detail ||
        'Claim failed. You might have already claimed this item or exceeded your quota.';
      setClaimError(errMsg);
    } finally {
      setIsClaiming(false);
    }
  };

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

  if (!item)
    return (
      <Typography align="center" color="text.secondary" mt={10}>
        No data found.
      </Typography>
    );

  const isFree = item.price === '0.00' || item.is_free_due_to_expiry;
  const vendor =
    item.posted_by?.organization_name || item.posted_by?.username || 'Unknown Vendor';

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
                item.image ||
                'https://via.placeholder.com/600x400.png?text=Food+Image'
              }
              alt={item.name}
              sx={{
                objectFit: 'cover',
                height: { xs: 250, md: '100%' },
              }}
            />
          </Grid>

          {/* Details Section */}
          <Grid item xs={12} md={6}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h5" fontWeight="bold" gutterBottom>
                {item.name}
              </Typography>

              <Typography variant="h6" fontWeight="medium" gutterBottom>
                Price:{' '}
                <Box component="span" sx={{ color: isFree ? 'success.main' : 'error.main' }}>
                  {isFree ? 'FREE' : `RM${item.price}`}
                </Box>
              </Typography>

              <Typography variant="body1" color="text.secondary">
                <strong>Vendor:</strong> {vendor}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                <strong>Quantity:</strong> {item.quantity}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                <strong>Pickup:</strong> {item.location_address}
              </Typography>
              <Typography variant="body1" color="text.secondary" gutterBottom>
                <strong>Expires:</strong> {item.expiry_date}
              </Typography>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Description
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                {item.description || 'No description provided.'}
              </Typography>

              {/* Claim Button */}
              {item.status === 'AVAILABLE' ? (
                <Button
                  variant="contained"
                  color="primary"
                  fullWidth
                  size="large"
                  sx={{ mt: 2 }}
                  onClick={handleClaim}
                  disabled={isClaiming}
                >
                  {isClaiming ? 'Processing Claim...' : 'Claim This Item Now'}
                </Button>
              ) : (
                <Button
                  variant="contained"
                  color="inherit"
                  fullWidth
                  size="large"
                  disabled
                  sx={{ mt: 2 }}
                >
                  Item is no longer available ({item.status})
                </Button>
              )}

              {claimError && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  {claimError}
                </Alert>
              )}
            </CardContent>
          </Grid>
        </Grid>
      </Card>
    </Container>
  );
};

export default FoodItemDetail;
