import React, { useEffect, useState } from "react";
import {
  Typography,
  Card,
  CardContent,
  Box,
  TextField,
  CircularProgress,
  Chip,
  Stack,
  Divider,
  Paper,
} from "@mui/material";
import api from "../../api/api";

const ManageListings = () => {
  const [items, setItems] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const res = await api.get("/admin/fooditems/");
        setItems(res.data);
        setFiltered(res.data);
      } catch (err) {
        console.error("Failed to load listings:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchItems();
  }, []);

  // Handle search
  useEffect(() => {
    const term = search.toLowerCase();
    const filteredData = items.filter(
      (item) =>
        item.name.toLowerCase().includes(term) ||
        item.posted_by?.username.toLowerCase().includes(term) ||
        item.posted_by?.organization_name?.toLowerCase().includes(term)
    );
    setFiltered(filteredData);
  }, [search, items]);

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "80vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        maxWidth: "1000px",
        mx: "auto",
        p: 3,
        display: "flex",
        flexDirection: "column",
        gap: 2,
      }}
    >
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Manage All Food Listings
      </Typography>

      <TextField
        label="Search by name or vendor"
        variant="outlined"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        fullWidth
        sx={{ mb: 2 }}
      />

      <Paper
        sx={{
          maxHeight: "70vh",
          overflowY: "auto",
          p: 2,
          borderRadius: 3,
          boxShadow: 4,
        }}
      >
        {filtered.length === 0 ? (
          <Typography variant="body1" color="text.secondary" align="center">
            No listings found.
          </Typography>
        ) : (
          filtered.map((item) => (
            <Card key={item.id} sx={{ mb: 2, boxShadow: 3 }}>
              <CardContent>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <Typography variant="h6">{item.name}</Typography>
                  <Chip
                    label={item.status}
                    color={
                      item.status === "AVAILABLE"
                        ? "success"
                        : item.status === "CLAIMED"
                        ? "warning"
                        : "default"
                    }
                  />
                </Stack>

                <Divider sx={{ my: 1 }} />

                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {item.description}
                </Typography>

                <Stack direction="row" spacing={2} flexWrap="wrap" sx={{ mt: 1 }}>
                  <Typography variant="body2">
                    <strong>Vendor:</strong>{" "}
                    {item.posted_by?.organization_name ||
                      item.posted_by?.username ||
                      "N/A"}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Quantity:</strong> {item.quantity}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Price:</strong> RM {item.price}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Reason:</strong> {item.giveaway_reason}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Expiry:</strong> {item.expiry_date}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          ))
        )}
      </Paper>
    </Box>
  );
};

export default ManageListings;
