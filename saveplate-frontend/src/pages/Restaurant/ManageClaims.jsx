import React, { useEffect, useState } from "react";
import { useParams, Link as RouterLink } from "react-router-dom";
import {
  Box,
  Typography,
  Paper,
  CircularProgress,
  Alert,
  Chip,
  Stack,
  Divider,
  Button,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { claimService, foodService } from "../../api/api";

const StatusBadge = ({ status }) => {
  let color = "default";
  switch (status) {
    case "PENDING":
      color = "warning";
      break;
    case "CONFIRMED":
      color = "info";
      break;
    case "RECEIVED":
      color = "success";
      break;
    case "CANCELLED":
      color = "error";
      break;
    default:
      color = "default";
  }

  return (
    <Chip
      label={status}
      color={color}
      size="small"
      sx={{ fontWeight: 600, letterSpacing: 0.3 }}
    />
  );
};

const ManageClaims = () => {
  const theme = useTheme();
  const { id } = useParams(); // Food item ID
  const [claims, setClaims] = useState([]);
  const [foodItem, setFoodItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

const fetchData = async () => {
  try {
    const [foodRes, claimsRes] = await Promise.all([
      foodService.detail(id),
      claimService.list(),
    ]);

    console.log(claimsRes);

    // ✅ Use "food_item", not "foodItem"
    const relatedClaims = claimsRes.data.filter(
      (claim) => String(claim.food_item.id) === String(id)
    );

    setFoodItem(foodRes.data);
    setClaims(relatedClaims);
  } catch (err) {
    console.error("❌ Failed to fetch claims:", err);
    setError("Could not load claims for this listing.");
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    fetchData();
  }, [id]);

  const handleConfirmClaim = async (claimId) => {
    try {
      await claimService.confirmClaim(claimId);
      await fetchData();
    } catch (err) {
      console.error("❌ Failed to confirm claim:", err);
      alert("Failed to approve claim.");
    }
  };

  const handleConfirmPickup = async (claimId) => {
    const receipt_code = prompt("Enter receipt code:");
    if (!receipt_code) return;
    try {
      await claimService.confirmPickup(claimId, receipt_code);
      await fetchData();
    } catch (err) {
      console.error("❌ Failed to confirm pickup:", err);
      alert("Failed to confirm pickup.");
    }
  };

  if (loading) {
    return (
      <Box sx={{ textAlign: "center", mt: 10 }}>
        <CircularProgress />
        <Typography variant="body1" sx={{ mt: 2, color: "text.secondary" }}>
          Loading claims...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ textAlign: "center", mt: 10 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ mt: 6, maxWidth: 900, mx: "auto", px: 2 }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Manage Claims
      </Typography>

      {/* Food details */}
      {foodItem && (
        <Paper sx={{ p: 3, mb: 4, borderRadius: 2 }}>
          <Typography variant="h6" fontWeight={600}>
            {foodItem.name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Quantity: {foodItem.quantity} | Expires: {foodItem.expiry_date}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Status: {foodItem.status}
          </Typography>
        </Paper>
      )}

      {/* Claims List */}
      {claims.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 6,
            textAlign: "center",
            border: "2px dashed",
            borderColor: theme.palette.divider,
            bgcolor: theme.palette.background.default,
          }}
        >
          <Typography variant="body1" color="text.secondary">
            No claims have been made for this listing yet.
          </Typography>
        </Paper>
      ) : (
        <Stack spacing={2}>
          {claims.map((claim) => (
            <Paper
              key={claim.id}
              elevation={2}
              sx={{
                p: 3,
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                justifyContent: "space-between",
                alignItems: { xs: "flex-start", sm: "center" },
                borderRadius: 2,
                gap: 2,
              }}
            >
              {/* Claim Info */}
              <Box sx={{ flex: 1 }}>
                <Typography variant="subtitle1" fontWeight={600}>
                  Claimed by: {claim.claimed_by?.username || "Unknown"}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 0.5 }}
                >
                  Price: ${claim.total_price}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Date: {new Date(claim.claimed_at).toLocaleString()}
                </Typography>
              </Box>

              {/* Divider for small screens */}
              <Divider
                sx={{
                  display: { xs: "block", sm: "none" },
                  width: "100%",
                  my: 1,
                }}
              />

              {/* Status + Actions */}
              <Stack
                direction="row"
                alignItems="center"
                spacing={1.5}
                flexShrink={0}
                sx={{ flexWrap: "wrap", justifyContent: "flex-end" }}
              >
                <StatusBadge status={claim.status} />

                {claim.status === "PENDING" && (
                  <Button
                    variant="contained"
                    color="secondary"
                    size="small"
                    onClick={() => handleConfirmClaim(claim.id)}
                  >
                    Approve Claim
                  </Button>
                )}

                {claim.status === "CONFIRMED" && (
                  <Button
                    variant="contained"
                    color="primary"
                    size="small"
                    onClick={() => handleConfirmPickup(claim.id)}
                  >
                    Confirm Pickup
                  </Button>
                )}

                {claim.status === "RECEIVED" && (
                  <Button variant="outlined" disabled size="small">
                    Completed
                  </Button>
                )}

                {claim.status === "CANCELLED" && (
                  <Button
                    variant="outlined"
                    color="error"
                    disabled
                    size="small"
                  >
                    Cancelled
                  </Button>
                )}
              </Stack>
            </Paper>
          ))}
        </Stack>
      )}

      <Button
        component={RouterLink}
        to="/vendor/listings"
        variant="outlined"
        sx={{ mt: 4 }}
      >
        Back to Listings
      </Button>
    </Box>
  );
};

export default ManageClaims;
