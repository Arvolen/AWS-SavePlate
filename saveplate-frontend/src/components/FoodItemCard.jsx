// src/components/FoodItemCard.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Typography,
  Button,
  Box,
  Chip,
  Stack,
  Divider,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';

const FoodItemCard = ({ item }) => {
  const navigate = useNavigate();
  const theme = useTheme();

  const isExpired = new Date(item.expiry_date) < new Date();
  const isFree = parseFloat(item.price) === 0 || item.is_free_due_to_expiry;

  const handleViewDetails = () => {
    navigate(`/food/${item.id}`);
  };

  return (
    <Card
      elevation={3}
      sx={{
        borderRadius: 3,
        overflow: 'hidden',
        transition: 'transform 0.25s ease, box-shadow 0.25s ease',
        cursor: 'pointer',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: theme.shadows[8],
        },
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
      onClick={handleViewDetails}
    >
      {/* Image */}
      <Box sx={{ position: 'relative' }}>
        <CardMedia
          component="img"
          height="200"
          image={
            item.image?.startsWith('http')
              ? item.image
              : `https://saveplate-malaysia-images.s3.amazonaws.com/${item.image}`
          }
          alt={item.name || 'Food Item'}
          sx={{
            objectFit: 'cover',
            width: '100%',
            height: 200,
          }}
        />
        {isFree && (
          <Chip
            label="FREE"
            color="success"
            sx={{
              position: 'absolute',
              top: 10,
              right: 10,
              fontWeight: 600,
              bgcolor: 'success.main',
              color: 'white',
            }}
          />
        )}
      </Box>

      {/* Card content */}
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography
          variant="h6"
          fontWeight="bold"
          color="text.primary"
          gutterBottom
          noWrap
        >
          {item.name}
        </Typography>

        <Typography variant="body2" color="text.secondary" noWrap>
          {item.posted_by?.organization_name ||
            item.posted_by?.username ||
            'Unknown Vendor'}
        </Typography>

        <Divider sx={{ my: 1.5 }} />

        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <Typography
            variant="subtitle1"
            fontWeight="bold"
            color={isFree ? 'success.main' : 'error.main'}
          >
            {isFree ? 'FREE' : `RM${parseFloat(item.price).toFixed(2)}`}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Qty: {item.quantity || 1}
          </Typography>
        </Stack>

        <Box sx={{ mt: 1.5 }}>
          <Typography variant="body2" color="text.secondary">
            <strong>Reason:</strong> {item.giveaway_reason || 'N/A'}
          </Typography>

          <Chip
            label={`Expires: ${new Date(item.expiry_date).toLocaleDateString()}`}
            color={isExpired ? 'error' : 'warning'}
            size="small"
            sx={{
              mt: 1,
              fontWeight: '500',
              bgcolor: isExpired
                ? theme.palette.error.light
                : theme.palette.warning.light,
            }}
          />
        </Box>
      </CardContent>

      {/* Actions */}
      <CardActions sx={{ px: 2, pb: 2, pt: 0 }}>
        <Button
          fullWidth
          variant="contained"
          color="primary"
          size="small"
          sx={{
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 600,
          }}
        >
          View Details / Claim
        </Button>
      </CardActions>
    </Card>
  );
};

export default FoodItemCard;
