import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Typography, TextField, Button, Box, Stack } from '@mui/material';
import api from '../../api/api';

const EditUserPassword = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/admin/${id}/edit-password/`, { password });
      navigate('/admin/manage-users');
    } catch (err) {
      console.error(err);
      alert('Failed to update password.');
    }
  };

  const handleCancel = () => {
    navigate(-1); // goes back to previous page
  };

  return (
    <Box sx={{ maxWidth: 400 }}>
      <Typography variant="h4" gutterBottom>
        Change User Password
      </Typography>

      <form onSubmit={handleSubmit}>
        <TextField
          fullWidth
          label="New Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          margin="normal"
          required
        />

        <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
          <Button type="submit" variant="contained" color="primary">
            Save
          </Button>
          <Button variant="outlined" color="secondary" onClick={handleCancel}>
            Cancel
          </Button>
        </Stack>
      </form>
    </Box>
  );
};

export default EditUserPassword;
