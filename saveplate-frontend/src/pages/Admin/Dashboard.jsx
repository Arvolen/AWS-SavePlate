import React from "react";
import {
  Typography,
  Box,
  Button,
  Stack,
  Card,
  CardContent,
  Divider,
} from "@mui/material";
import { Link } from "react-router-dom";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import Inventory2Icon from "@mui/icons-material/Inventory2";

const Dashboard = () => {
  return (
    <Box
      sx={{
        p: { xs: 2, md: 4 },
        minHeight: "100vh",
        background:
          "linear-gradient(to bottom right, #f0f4f8, #e8f0fe, #f9fafb)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      {/* Header Section */}
      <Card
        sx={{
          width: "100%",
          maxWidth: 700,
          mb: 4,
          borderRadius: 4,
          boxShadow: "0 8px 20px rgba(0,0,0,0.1)",
          background: "linear-gradient(135deg, #1976d2, #42a5f5)",
          color: "#fff",
          transition: "transform 0.3s ease",
          "&:hover": {
            transform: "translateY(-4px)",
          },
        }}
      >
        <CardContent>
          <Typography
            variant="h4"
            fontWeight="bold"
            gutterBottom
            sx={{ letterSpacing: 0.5 }}
          >
            Admin Dashboard
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.9 }}>
            Welcome back, Admin. Manage users and listings efficiently in one
            place.
          </Typography>
        </CardContent>
      </Card>

      {/* Action Section */}
      <Card
        sx={{
          width: "100%",
          maxWidth: 700,
          borderRadius: 4,
          boxShadow: "0 6px 18px rgba(0,0,0,0.08)",
          backgroundColor: "#ffffff",
          overflow: "hidden",
        }}
      >
        <CardContent>
          <Typography
            variant="h6"
            fontWeight="bold"
            mb={2}
            sx={{ color: "#1976d2", letterSpacing: 0.3 }}
          >
            Quick Actions
          </Typography>
          <Divider sx={{ mb: 3 }} />

          <Stack spacing={2}>
            <Button
              component={Link}
              to="/admin/approve-users"
              variant="contained"
              color="primary"
              size="large"
              startIcon={<VerifiedUserIcon />}
              sx={{
                textTransform: "none",
                borderRadius: 3,
                py: 1.2,
                fontWeight: 500,
                transition: "all 0.3s ease",
                "&:hover": {
                  transform: "translateY(-3px)",
                  boxShadow: "0 4px 14px rgba(25, 118, 210, 0.4)",
                },
              }}
            >
              Approve Pending Users
            </Button>

            <Button
              component={Link}
              to="/admin/manage-users"
              variant="contained"
              color="secondary"
              size="large"
              startIcon={<PeopleAltIcon />}
              sx={{
                textTransform: "none",
                borderRadius: 3,
                py: 1.2,
                fontWeight: 500,
                transition: "all 0.3s ease",
                "&:hover": {
                  transform: "translateY(-3px)",
                  boxShadow: "0 4px 14px rgba(156, 39, 176, 0.4)",
                },
              }}
            >
              Manage Users
            </Button>

            <Button
              component={Link}
              to="/admin/manage-listings"
              variant="contained"
              color="success"
              size="large"
              startIcon={<Inventory2Icon />}
              sx={{
                textTransform: "none",
                borderRadius: 3,
                py: 1.2,
                fontWeight: 500,
                transition: "all 0.3s ease",
                "&:hover": {
                  transform: "translateY(-3px)",
                  boxShadow: "0 4px 14px rgba(76, 175, 80, 0.4)",
                },
              }}
            >
              View All Listings
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {/* Footer */}
      <Typography
        variant="caption"
        sx={{ mt: 5, color: "text.secondary", opacity: 0.8 }}
      >
        © {new Date().getFullYear()} SavePlate Admin Panel
      </Typography>
    </Box>
  );
};

export default Dashboard;
