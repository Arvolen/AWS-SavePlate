import React, { useEffect, useState } from 'react';
import { Typography, Button, Box, Card, CardContent } from '@mui/material';
import api from '../../api/api';

const ApproveUsers = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    api.get('/admin/pending-users/').then(res => setUsers(res.data));
  }, []);

  const handleApprove = async (id) => {
    await api.post(`/admin/${id}/approve/`);
    setUsers(users.filter(u => u.id !== id));
  };

  const handleReject = async (id) => {
    await api.post(`/admin/${id}/reject/`);
    setUsers(users.filter(u => u.id !== id));
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Approve Pending Users</Typography>
      {users.length === 0 ? (
        <Typography>No users pending approval.</Typography>
      ) : (
        users.map(user => (
          <Card key={user.id} sx={{ mb: 2 }}>
            <CardContent>
              <Typography><strong>{user.username}</strong> ({user.email})</Typography>
              <Typography>Type: {user.user_type}</Typography>
              <Box mt={2}>
                <Button
                  onClick={() => handleApprove(user.id)}
                  variant="contained"
                  color="success"
                  sx={{ mr: 1 }}
                >
                  Approve
                </Button>
                <Button
                  onClick={() => handleReject(user.id)}
                  variant="contained"
                  color="error"
                >
                  Reject
                </Button>
              </Box>
            </CardContent>
          </Card>
        ))
      )}
    </Box>
  );
};

export default ApproveUsers;
