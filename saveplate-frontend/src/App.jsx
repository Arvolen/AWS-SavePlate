import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth.jsx';
import { Box, Container, CircularProgress } from '@mui/material';

// Layout
import Navbar from './components/Navbar.jsx';

// Public Pages
import PublicListings from './pages/Public/PublicListings.jsx';
import FoodItemDetail from './pages/Public/FoodItemDetail.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import UpdateProfile from './pages/Public/UpdateProfile.jsx';
import MyProfile from "./pages/Public/MyProfile.jsx";

// Auth Pages
import LoginPage from './pages/Auth/LoginPage.jsx';
import RegisterPage from './pages/Auth/RegisterPage.jsx';

// Vendor Pages
import CreateListing from './pages/Restaurant/CreateListing.jsx';
import VendorListings from './pages/Restaurant/VendorListings.jsx';
import EditListing from './pages/Restaurant/EditListing.jsx';
import ManageClaims from './pages/Restaurant/ManageClaims.jsx';

// Consumer/NGO Pages
import MyClaims from './pages/NgoConsumer/MyClaims.jsx';
import MyClaimsDetail from './pages/NgoConsumer/MyClaimsDetail.jsx';

// Admin Pages
import AdminDashboard from './pages/Admin/Dashboard.jsx';
import ApproveUsers from './pages/Admin/ApproveUsers.jsx';
import ManageUsers from './pages/Admin/ManageUsers.jsx';
import ManageListings from './pages/Admin/ManageListings.jsx';
import EditUserPassword from './pages/Admin/EditUserPassword.jsx';

// ✅ Updated Protected Route Component
const ProtectedRoute = ({ element, requiredType }) => {
  const { user, isLoading } = useAuth();

  if (isLoading)
    return (
      <Box display="flex" alignItems="center" justifyContent="center" minHeight="60vh">
        <CircularProgress color="primary" />
      </Box>
    );

  if (!user) return <Navigate to="/login" replace />;

  // ✅ Automatically allow ADMIN to access everything
  if (user.user_type === 'ADMIN') return element;

  // ✅ Allow multiple role types (IND + NGO, etc.)
  if (requiredType) {
    const allowedTypes = Array.isArray(requiredType) ? requiredType : [requiredType];
    if (!allowedTypes.includes(user.user_type)) {
      return <Navigate to="/" replace />;
    }
  }

  return element;
};

function App() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <Box display="flex" alignItems="center" justifyContent="center" minHeight="80vh">
        <CircularProgress color="primary" />
      </Box>
    );
  }

  // Constants for readability
  const ORG = 'ORG';
  const IND = 'IND';
  const ADMIN = 'ADMIN';
  const NGO = 'NGO';

  return (
    <Box sx={{ backgroundColor: 'background.default', minHeight: '100vh' }}>
      {user && <Navbar />}

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Routes>
          {/* Default route */}
          <Route
            path="/"
            element={
              user ? (
                user.user_type === ADMIN ? (
                  <Navigate to="/admin/dashboard" replace />
                ) : (
                  <PublicListings />
                )
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          {/* Auth */}
          <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
          <Route path="/register" element={user ? <Navigate to="/" replace /> : <RegisterPage />} />

          {/* Public Detail */}
          <Route path="/food/:id" element={<ProtectedRoute element={<FoodItemDetail />} />} />

          {/* Vendor Routes */}
          <Route
            path="/vendor/listings/add"
            element={<ProtectedRoute element={<CreateListing />} requiredType={ORG} />}
          />
          <Route
            path="/vendor/listings"
            element={<ProtectedRoute element={<VendorListings />} requiredType={ORG} />}
          />
          <Route
            path="/vendor/listings/edit/:id"
            element={<ProtectedRoute element={<EditListing />} requiredType={ORG} />}
          />
          <Route
            path="/vendor/claims/:id"
            element={<ProtectedRoute element={<ManageClaims />} requiredType={ORG} />}
          />

          {/* Consumer/NGO Routes */}
          <Route
            path="/my-claims"
            element={<ProtectedRoute element={<MyClaims />} requiredType={[IND, NGO]} />}
          />

          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={<ProtectedRoute element={<AdminDashboard />} requiredType={ADMIN} />}
          />
          <Route
            path="/admin/approve-users"
            element={<ProtectedRoute element={<ApproveUsers />} requiredType={ADMIN} />}
          />
          <Route
            path="/admin/manage-users"
            element={<ProtectedRoute element={<ManageUsers />} requiredType={ADMIN} />}
          />
          <Route
            path="/admin/manage-listings"
            element={<ProtectedRoute element={<ManageListings />} requiredType={ADMIN} />}
          />
          <Route
            path="/admin/edit-user-password/:id"
            element={<ProtectedRoute element={<EditUserPassword />} requiredType={ADMIN} />}
          />

          {/* Profile Routes */}
          <Route
            path="/update-profile"
            element={<ProtectedRoute element={<UpdateProfile />} />}
          />
          <Route
            path="/my-profile"
            element={<ProtectedRoute element={<MyProfile />} />}
          />
          <Route path="/my-claims/:id" element={<MyClaimsDetail />} />

          {/* 404 Page */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Container>
    </Box>
  );
}

export default App;
