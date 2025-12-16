// src/pages/Public/PublicListings.jsx
import React, { useState, useEffect,  } from "react";
import {
  Box,
  Grid,
  Typography,
  CircularProgress,
  Alert,
  Paper,
  TextField,
  InputAdornment,
  MenuItem,
  Fade,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { Search as SearchIcon, FilterList as FilterIcon } from "@mui/icons-material";
import { foodService } from "../../api/api";
import FoodItemCard from "../../components/FoodItemCard";

const PublicListings = () => {
  const [listings, setListings] = useState([]);
  const [filteredListings, setFilteredListings] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const theme = useTheme();

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const response = await foodService.list();
        setListings(response.data || []);
        setFilteredListings(response.data || []);
      } catch (err) {
        console.error("❌ Failed to fetch food listings:", err);
        setError("Could not load food listings. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    fetchListings();
  }, []);

  // Filter logic
  useEffect(() => {
    let results = listings;

    if (search.trim() !== "") {
      const q = search.toLowerCase();
      results = results.filter(
        (item) =>
          item.name?.toLowerCase().includes(q) ||
          item.giveaway_reason?.toLowerCase().includes(q) ||
          item.organization_name?.toLowerCase().includes(q)
      );
    }

    if (filter !== "ALL") {
      results = results.filter(
        (item) => item.giveaway_reason?.toUpperCase() === filter
      );
    }

    setFilteredListings(results);
  }, [search, filter, listings]);

  // ------------------------
  // Render
  // ------------------------
  if (loading) {
    return (
      <Box
        display="flex"
        flexDirection="column"
        justifyContent="center"
        alignItems="center"
        minHeight="60vh"
      >
        <CircularProgress color="primary" size={48} />
        <Typography variant="body1" sx={{ mt: 2, color: "text.secondary" }}>
          Loading available food items...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box textAlign="center" mt={8}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ mt: 6, px: { xs: 2, md: 6 } }}>
      <Typography
        variant="h4"
        fontWeight="bold"
        color="text.primary"
        textAlign={{ xs: "center", md: "left" }}
        gutterBottom
      >
        Available Surplus Food
      </Typography>

      {/* Search & Filter Row */}
      <Box
        display="flex"
        flexDirection={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", sm: "center" }}
        gap={2}
        mb={4}
      >
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search by name, organization, or reason..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
          sx={{
            flex: 1,
            backgroundColor: theme.palette.background.paper,
            borderRadius: 2,
          }}
        />

        <TextField
          select
          label="Filter by reason"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          sx={{
            width: { xs: "100%", sm: 220 },
            backgroundColor: theme.palette.background.paper,
            borderRadius: 2,
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <FilterIcon color="action" />
              </InputAdornment>
            ),
          }}
        >
          <MenuItem value="ALL">All</MenuItem>
          <MenuItem value="SURPLUS">Surplus</MenuItem>
          <MenuItem value="NEAR_EXPIRY">Near Expiry</MenuItem>
          <MenuItem value="EXCESS_STOCK">Excess Stock</MenuItem>
        </TextField>
      </Box>

      {/* Food Listings */}
      {filteredListings.length === 0 ? (
        <Fade in timeout={400}>
          <Paper
            elevation={0}
            sx={{
              border: "2px dashed",
              borderColor: theme.palette.divider,
              p: 6,
              textAlign: "center",
              backgroundColor: theme.palette.background.default,
            }}
          >
            <Typography variant="body1" color="text.secondary">
              No food is currently available. Try adjusting your search or filter.
            </Typography>
          </Paper>
        </Fade>
      ) : (
        <Grid container spacing={3}>
          {filteredListings.map((item, index) => (
            <Fade in timeout={400 + index * 100} key={item.id}>
              <Grid item xs={12} sm={6} md={4}>
                <FoodItemCard item={item} />
              </Grid>
            </Fade>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default PublicListings;
