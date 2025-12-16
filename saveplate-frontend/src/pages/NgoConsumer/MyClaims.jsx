import React, { useState, useEffect } from 'react';
import { claimService } from '../../api/api';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  CircularProgress,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  Paper,
  Button,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';

// ✅ Small badge component for claim status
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

// ✅ Main Component
const MyClaims = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const theme = useTheme();

  const fetchMyClaims = async () => {
    try {
      const response = await claimService.list();
      console.log(response.data);
      setClaims(response.data);
    } catch (err) {
      console.error('Failed to fetch claims:', err);
      setError('Could not load your claims history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchMyClaims();
  }, [user]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={10}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Typography align="center" color="error" mt={10}>
        {error}
      </Typography>
    );
  }

  return (
    <Box sx={{ mt: 6 }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        My Claimed Items
      </Typography>

      {claims.length === 0 ? (
        <Paper
          sx={{
            p: 6,
            textAlign: 'center',
            border: '2px dashed',
            borderColor: theme.palette.divider,
            backgroundColor: theme.palette.background.default,
          }}
        >
          <Typography variant="body1" color="text.secondary">
            You have not claimed any food items yet.
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {claims.map((claim) => {
            const item = claim.food_item || {};
            const price = parseFloat(claim.total_price || 0).toFixed(2);

            return (
              <Grid item xs={12} md={6} key={claim.id}>
                <Card
                  sx={{
                    borderRadius: 3,
                    boxShadow: 3,
                    border: '1px solid',
                    borderColor: theme.palette.divider,
                    transition: 'transform 0.2s ease',
                    '&:hover': { transform: 'translateY(-4px)' },
                  }}
                >
                  <CardContent>
                    {/* Header */}
                    <Box
                      display="flex"
                      justifyContent="space-between"
                      alignItems="center"
                      mb={2}
                    >
                      <Typography variant="h6" fontWeight="bold">
                        {item.name || 'Unknown Food Item'}
                      </Typography>
                      <ClaimStatusBadge status={claim.status} />
                    </Box>

                    <Divider sx={{ mb: 2 }} />

                    {/* Info Section */}
                    <Typography variant="body2" color="text.secondary" mb={1}>
                      <strong>Quantity:</strong> {item.quantity || '-'}
                    </Typography>

                    <Typography variant="body2" color="text.secondary" mb={2}>
                      <strong>Price Paid:</strong> RM{price}{' '}
                      {claim.is_paid ? (
                        <Typography
                          component="span"
                          sx={{ color: theme.palette.success.main }}
                        >
                          (Paid)
                        </Typography>
                      ) : (
                        <Typography
                          component="span"
                          sx={{ color: theme.palette.warning.main }}
                        >
                          (Payment Pending)
                        </Typography>
                      )}
                    </Typography>

                    {/* Receipt Code */}
                    {claim.status !== 'RECEIVED' &&
                      claim.status !== 'CANCELLED' && (
                        <Box
                          sx={{
                            p: 2,
                            borderRadius: 2,
                            bgcolor: theme.palette.warning.light,
                            border: `1px solid ${theme.palette.warning.main}`,
                            mb: 2,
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
                            {claim.receipt_code || '—'}
                          </Typography>
                        </Box>
                      )}

                    {/* Completion Message */}
                    {claim.status === 'RECEIVED' && (
                      <Typography
                        variant="body2"
                        color="success.main"
                        fontWeight="bold"
                        mt={2}
                      >
                        Pickup completed on:{' '}
                        {claim.received_at
                          ? new Date(claim.received_at).toLocaleDateString()
                          : 'Unknown date'}
                      </Typography>
                    )}

                    {/* ✅ View Details Button */}
                      <Button
                        variant="outlined"
                        color="primary"
                        size="small"
                        sx={{ mt: 2 }}
                        onClick={() => navigate(`/my-claims/${claim.id}`)}
                      >
                        View Details
                      </Button>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Box>
  );
};

export default MyClaims;
