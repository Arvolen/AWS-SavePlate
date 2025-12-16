// src/pages/Restaurant/EditListing.jsx

import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  TextField,
  Typography,
  Button,
  Paper,
  CircularProgress,
  Alert,
  Stack,
} from "@mui/material";
import { foodService } from "../../api/api";

const EditListing = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    quantity: "",
    price: "",
    expiry_date: "",
    location_address: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState("");

  // Fetch listing details
  useEffect(() => {
    const fetchListing = async () => {
      try {
        const response = await foodService.detail(id);
        const item = response.data;
        setFormData({
          name: item.name || "",
          description: item.description || "",
          quantity: item.quantity || "",
          price: item.price || "",
          expiry_date: item.expiry_date || "",
          location_address: item.location_address || "",
        });
        setStatus(item.status);
      } catch (err) {
        console.error("Failed to load listing:", err);
        setError("Could not load listing details.");
      } finally {
        setLoading(false);
      }
    };

    fetchListing();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Update listing
const handleSubmit = async (e) => {
  e.preventDefault();
  setSaving(true);
  setError(null);

  try {
    await foodService.update(id, formData);
    navigate("/vendor/listings");
  } catch (err) {
    console.error("Update failed:", err);
    setError(
      err.response?.data?.message ||
      JSON.stringify(err.response?.data, null, 2) ||
      "Could not update listing."
    );
  } finally {
    setSaving(false);
  }
};

  // Delete listing
  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this listing?")) return;
    setSaving(true);
    try {
      await foodService.remove(id);
      navigate("/vendor/listings");
    } catch (err) {
      console.error("Delete failed:", err);
      setError(
        err.response?.data?.detail ||
          "Unable to delete listing. It may already be claimed."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box textAlign="center" mt={10}>
        <CircularProgress />
        <Typography variant="body1" sx={{ mt: 2 }}>
          Loading listing details...
        </Typography>
      </Box>
    );
  }

  if (error && !formData.name) {
    return (
      <Box textAlign="center" mt={8}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  return (
    <Box maxWidth="700px" mx="auto" mt={6}>
      <Paper sx={{ p: 4, borderRadius: 2 }}>
        <Typography variant="h5" fontWeight="bold" gutterBottom>
          Edit Food Listing
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <Stack spacing={3}>
            <TextField
              label="Food Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              fullWidth
              required
            />

            <TextField
              label="Description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              fullWidth
              multiline
              rows={3}
            />

            <TextField
              label="Quantity"
              name="quantity"
              type="number"
              value={formData.quantity}
              onChange={handleChange}
              fullWidth
              required
            />

            <TextField
              label="Price (RM)"
              name="price"
              type="number"
              value={formData.price}
              onChange={handleChange}
              fullWidth
              required
            />

            <TextField
              label="Expiry Date"
              name="expiry_date"
              type="date"
              value={formData.expiry_date}
              onChange={handleChange}
              fullWidth
              InputLabelProps={{ shrink: true }}
              required
            />

            <TextField
              label="Pickup Address"
              name="location_address"
              value={formData.location_address}
              onChange={handleChange}
              fullWidth
              required
            />

            <Stack direction="row" spacing={2} justifyContent="flex-end">
              <Button
                variant="outlined"
                color="secondary"
                onClick={() => navigate("/vendor/listings")}
              >
                Cancel
              </Button>

              {status === "AVAILABLE" && (
                <>
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </Button>

                  <Button
                    variant="outlined"
                    color="error"
                    onClick={handleDelete}
                    disabled={saving}
                  >
                    Delete
                  </Button>
                </>
              )}

              {status !== "AVAILABLE" && (
                <Alert severity="info" sx={{ flexGrow: 1 }}>
                  This listing cannot be edited or deleted because it has already
                  been claimed or received.
                </Alert>
              )}
            </Stack>
          </Stack>
        </form>
      </Paper>
    </Box>
  );
};

export default EditListing;
