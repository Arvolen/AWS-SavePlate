import React, { useEffect, useState } from "react";
import {
  Typography,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  Paper,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControlLabel,
  Checkbox,
  Box,
  Chip,
  Stack,
  InputAdornment,
  Divider,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { Link } from "react-router-dom";
import api from "../../api/api";
import { adminService } from "../../api/api"

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [editData, setEditData] = useState({});
  const [openEdit, setOpenEdit] = useState(false);
  const [openDetail, setOpenDetail] = useState(false);
  const [openPassword, setOpenPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    new_password: "",
    confirm_password: "",
  });

  // Fetch users
  const fetchUsers = async () => {
    try {
      const res = await api.get("/admin/users/");
      setUsers(res.data);
      setFiltered(res.data);
    } catch (err) {
      console.error("Failed to fetch users:", err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Search filter
  useEffect(() => {
    const lower = search.toLowerCase();
    setFiltered(
      users.filter(
        (u) =>
          u.username?.toLowerCase().includes(lower) ||
          u.email?.toLowerCase().includes(lower) ||
          u.user_type?.toLowerCase().includes(lower)
      )
    );
  }, [search, users]);

  const handleOpenEdit = (user) => {
    setSelectedUser(user);
    setEditData({
      username: user.username || "",
      email: user.email || "",
      phone_number: user.phone_number || "",
      is_approved: user.is_approved || false,
    });
    setOpenEdit(true);
  };

  const handleOpenDetail = (user) => {
    setSelectedUser(user);
    setOpenDetail(true);
  };

  const handleCloseEdit = () => {
    setOpenEdit(false);
    setSelectedUser(null);
    setEditData({});
  };

  const handleCloseDetail = () => {
    setOpenDetail(false);
    setSelectedUser(null);
  };

  const handleOpenPassword = (user) => {
    setSelectedUser(user);
    setPasswordData({ new_password: "", confirm_password: "" });
    setOpenPassword(true);
  };

  const handleClosePassword = () => {
    setOpenPassword(false);
    setSelectedUser(null);
    setPasswordData({ new_password: "", confirm_password: "" });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSave = async () => {
    if (!selectedUser) return;
    try {
      await api.put(`/admin/${selectedUser.id}/update-user/`, {
        user: {
          username: editData.username,
          email: editData.email,
          phone_number: editData.phone_number,
        },
      });

      if (editData.is_approved !== selectedUser.is_approved) {
        const endpoint = editData.is_approved ? "approve" : "reject";
        await api.post(`/admin/${selectedUser.id}/${endpoint}/`);
      }

      fetchUsers();
      handleCloseEdit();
    } catch (err) {
      console.error(err);
      alert("Failed to update user.");
    }
  };

const handlePasswordChange = async () => {
  if (passwordData.new_password !== passwordData.confirm_password) {
    alert("Passwords do not match!");
    return;
  }

  try {
    // Use the dedicated admin service endpoint
    await adminService.editUserPassword(selectedUser.id, passwordData.new_password);

    alert("Password updated successfully.");
    handleClosePassword();
  } catch (err) {
    console.error(err);
    alert("Failed to change password. Please try again.");
  }
};

  const getTypeChip = (type) => {
    const colorMap = {
      ORG: "info",
      NGO: "success",
      IND: "secondary",
      ADMIN: "warning",
    };
    const labelMap = {
      ORG: "Vendor Org",
      NGO: "NGO",
      IND: "Consumer",
      ADMIN: "Admin",
    };
    return <Chip label={labelMap[type] || type} color={colorMap[type]} size="small" />;
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Manage Users
      </Typography>

      {/* Search */}
      <TextField
        fullWidth
        placeholder="Search by username, email, or type..."
        variant="outlined"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        sx={{ mb: 2 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon color="action" />
            </InputAdornment>
          ),
        }}
      />

      {/* Table */}
      <TableContainer
        component={Paper}
        sx={{
          maxHeight: 600,
          overflowY: "auto",
          borderRadius: 2,
        }}
      >
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell><b>Username</b></TableCell>
              <TableCell><b>Email</b></TableCell>
              <TableCell><b>User Type</b></TableCell>
              <TableCell><b>Approved</b></TableCell>
              <TableCell align="center"><b>Actions</b></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map((user) => (
              <TableRow key={user.id} hover>
                <TableCell>{user.username}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>{getTypeChip(user.user_type)}</TableCell>
                <TableCell>
                  {user.is_approved ? (
                    <Chip label="Approved" color="success" size="small" />
                  ) : (
                    <Chip label="Pending" color="default" size="small" />
                  )}
                </TableCell>
                <TableCell align="center">
                  <Stack direction="row" spacing={1} justifyContent="center">
                    <Button variant="outlined" size="small" onClick={() => handleOpenDetail(user)}>
                      View
                    </Button>
                    <Button variant="contained" size="small" onClick={() => handleOpenEdit(user)}>
                      Edit
                    </Button>
                    <Button variant="text" size="small" color="error" onClick={() => handleOpenPassword(user)}>
                      Change Password
                    </Button>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  No users found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Edit User Dialog */}
      <Dialog open={openEdit} onClose={handleCloseEdit} maxWidth="sm" fullWidth>
        <DialogTitle>Edit User Info</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              name="username"
              label="Username"
              fullWidth
              value={editData.username}
              onChange={handleChange}
            />
            <TextField
              name="email"
              label="Email"
              fullWidth
              value={editData.email}
              onChange={handleChange}
            />
            <TextField
              name="phone_number"
              label="Phone Number"
              fullWidth
              value={editData.phone_number}
              onChange={handleChange}
            />
            <FormControlLabel
              control={
                <Checkbox
                  name="is_approved"
                  checked={editData.is_approved || false}
                  onChange={handleChange}
                />
              }
              label="Approved"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseEdit}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Details Dialog */}
      <Dialog open={openDetail} onClose={handleCloseDetail} maxWidth="md" fullWidth>
        <DialogTitle>User Details</DialogTitle>
        <DialogContent dividers>
          {selectedUser ? (
            <Box>
              <Typography variant="subtitle1" gutterBottom>
                <b>Basic Info</b>
              </Typography>
              <Typography><b>Username:</b> {selectedUser.username}</Typography>
              <Typography><b>Email:</b> {selectedUser.email}</Typography>
              <Typography><b>Phone:</b> {selectedUser.phone_number || "-"}</Typography>
              <Typography><b>User Type:</b> {selectedUser.user_type}</Typography>
              <Typography><b>Approved:</b> {selectedUser.is_approved ? "Yes" : "No"}</Typography>

              <Divider sx={{ my: 2 }} />

              {selectedUser.vendor_profile && (
                <>
                  <Typography variant="subtitle1"><b>Vendor Organization Info</b></Typography>
                  <Typography><b>Organization Name:</b> {selectedUser.vendor_profile.organization_name}</Typography>
                  <Typography><b>Category:</b> {selectedUser.vendor_profile.category}</Typography>
                  <Typography><b>Address:</b> {selectedUser.vendor_profile.location_address}</Typography>
                  <Typography><b>Business Reg. No:</b> {selectedUser.vendor_profile.business_registration_number}</Typography>
                  <Typography><b>Tax ID:</b> {selectedUser.vendor_profile.tax_id}</Typography>
                </>
              )}

              {selectedUser.ngo_profile && (
                <>
                  <Typography variant="subtitle1"><b>NGO Details</b></Typography>
                  <Typography><b>Organization Name:</b> {selectedUser.ngo_profile.organization_name}</Typography>
                  <Typography><b>Registration No:</b> {selectedUser.ngo_profile.registration_number}</Typography>
                  <Typography><b>Focus Area:</b> {selectedUser.ngo_profile.focus_area}</Typography>
                </>
              )}

              {selectedUser.consumer_profile && (
                <>
                  <Typography variant="subtitle1"><b>Consumer Details</b></Typography>
                  <Typography><b>Address:</b> {selectedUser.consumer_profile.address}</Typography>
                  <Typography><b>Free Quota Remaining:</b> {selectedUser.consumer_profile.free_quota_remaining}</Typography>
                  <Typography><b>National ID:</b> {selectedUser.consumer_profile.national_id_number}</Typography>
                </>
              )}

              {!selectedUser.vendor_profile &&
                !selectedUser.ngo_profile &&
                !selectedUser.consumer_profile && (
                  <Typography color="text.secondary">
                    No additional profile information available.
                  </Typography>
                )}
            </Box>
          ) : (
            <Typography>Loading details...</Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDetail}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Change Password Dialog */}
      <Dialog open={openPassword} onClose={handleClosePassword} maxWidth="sm" fullWidth>
        <DialogTitle>Change User Password</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              type="password"
              label="New Password"
              fullWidth
              value={passwordData.new_password}
              onChange={(e) =>
                setPasswordData((prev) => ({ ...prev, new_password: e.target.value }))
              }
            />
            <TextField
              type="password"
              label="Confirm Password"
              fullWidth
              value={passwordData.confirm_password}
              onChange={(e) =>
                setPasswordData((prev) => ({ ...prev, confirm_password: e.target.value }))
              }
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClosePassword}>Cancel</Button>
          <Button onClick={handlePasswordChange} variant="contained">
            Update
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ManageUsers;
