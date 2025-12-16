// src/pages/Restaurant/VendorListings.jsx

import React, { useState, useEffect } from "react";
import { Link as RouterLink } from "react-router-dom";
import { foodService } from "../../api/api";
import {
  Box,
  Typography,
  Paper,
  Chip,
  Button,
  CircularProgress,
  Alert,
  Stack,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";

// ✅ Status badge
const StatusBadge = ({ status }) => {
  let color = "default";
  switch (status) {
    case "AVAILABLE":
      color = "success";
      break;
    case "CLAIMED":
      color = "warning";
      break;
    case "RECEIVED":
      color = "info";
      break;
    case "EXPIRED":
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

const VendorListings = () => {
  const theme = useTheme();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null });

  // Fetch vendor's food listings
  const fetchVendorListings = async () => {
    try {
      const response = await foodService.list();
      setListings(response.data);
    } catch (err) {
      console.error("Failed to fetch vendor listings:", err);
      setError("Could not load your food listings. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendorListings();
  }, []);

  const handleDeleteClick = (id) => {
    setDeleteDialog({ open: true, id });
  };

  const handleDeleteConfirm = async () => {
    const { id } = deleteDialog;
    try {
      await foodService.remove(id);
      setListings((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error("❌ Failed to delete listing:", err);
      alert("Could not delete this listing. Please try again later.");
    } finally {
      setDeleteDialog({ open: false, id: null });
    }
  };

  if (loading) {
    return (
      <Box sx={{ textAlign: "center", mt: 10 }}>
        <CircularProgress />
        <Typography variant="body1" sx={{ mt: 2, color: "text.secondary" }}>
          Loading your listings...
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
        Your Food Listings
      </Typography>

      <Button
        variant="contained"
        color="primary"
        component={RouterLink}
        to="/vendor/listings/add"
        sx={{ mb: 4 }}
      >
        + Add New Listing
      </Button>

      {listings.length === 0 ? (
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
            You have no active or past listings yet.
          </Typography>
        </Paper>
      ) : (
        <Stack spacing={2}>
          {listings.map((item) => (
            <Paper
              key={item.id}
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
              {/* Left Side */}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  variant="h6"
                  fontWeight={600}
                  color="text.primary"
                  noWrap
                >
                  {item.name}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 0.5 }}
                >
                  Quantity: {item.quantity} | Expires: {item.expiry_date}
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

              {/* Right Side */}
              <Stack
                direction="row"
                alignItems="center"
                spacing={1.5}
                flexShrink={0}
                sx={{ flexWrap: "wrap", justifyContent: "flex-end" }}
              >
                <StatusBadge status={item.status} />

                <Typography
                  variant="subtitle1"
                  fontWeight={700}
                  color={
                    item.price === "0.00"
                      ? theme.palette.success.main
                      : theme.palette.text.primary
                  }
                >
                  {item.price === "0.00" ? "FREE" : `RM${item.price}`}
                </Typography>

                {item.status === "AVAILABLE" && (
                  <>
                    <Button
                      component={RouterLink}
                      to={`/vendor/listings/edit/${item.id}`}
                      variant="outlined"
                      color="primary"
                      size="small"
                    >
                      Edit
                    </Button>
                    <Button
                      variant="outlined"
                      color="error"
                      size="small"
                      onClick={() => handleDeleteClick(item.id)}
                    >
                      Delete
                    </Button>
                  </>
                )}

                <Button
                  component={RouterLink}
                  to={`/vendor/claims/${item.id}`}
                  variant="contained"
                  color="secondary"
                  size="small"
                >
                  Manage Claims
                </Button>
              </Stack>
            </Paper>
          ))}
        </Stack>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, id: null })}
      >
        <DialogTitle>Delete Listing</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this listing? This action cannot be
            undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, id: null })}>
            Cancel
          </Button>
          <Button color="error" onClick={handleDeleteConfirm}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default VendorListings;
