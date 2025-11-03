import React, { useState } from 'react';
import { Box, Button, Container, Paper, Typography, CircularProgress, LinearProgress } from '@mui/material';
import { UploadFile as UploadFileIcon } from '@mui/icons-material';
import { toast } from 'react-hot-toast';
import api from '../services/api';

const AdminUploadPage = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a file to upload.');
      return;
    }
    setLoading(true);
    setUploadProgress(0);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await api.post('/reports/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percent);
        },
      });
      toast.success(res.data.msg);
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Upload failed');
    } finally {
      setLoading(false);
      setFile(null);
    }
  };

  return (
    <Container maxWidth="md">
      <Paper sx={{ mt: 8, p: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Upload Crime Data
        </Typography>
        <Typography variant="body1" gutterBottom>
          Upload a CSV file. Required columns: 
          <strong> Description, Latitude, Longitude, Category</strong>
        </Typography>
        <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 3 }}>
          <Button variant="contained" component="label" startIcon={<UploadFileIcon />} sx={{ mb: 2 }}>
            Select CSV File
            <input type="file" hidden accept=".csv" onChange={handleFileChange} />
          </Button>
          {file && <Typography sx={{ mb: 2 }}>Selected: {file.name}</Typography>}
          {loading && (
            <Box sx={{ width: '100%', mb: 2 }}>
              <LinearProgress variant="determinate" value={uploadProgress} />
              <Typography variant="body2" align="center">{uploadProgress}%</Typography>
            </Box>
          )}
          <Button type="submit" fullWidth variant="contained" color="secondary" disabled={loading || !file} sx={{ height: 48 }}>
            {loading ? <CircularProgress size={24} /> : 'Upload Data'}
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};
export default AdminUploadPage;