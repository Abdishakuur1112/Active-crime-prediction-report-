import React, { useState, useEffect, useMemo } from 'react';
import { 
  Grid, Paper, Typography, Box, CircularProgress, 
  FormControl, InputLabel, Select, MenuItem 
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import api from '../services/api';
import { toast } from 'react-hot-toast';
import dayjs from 'dayjs';

import CrimeMap from '../components/CrimeMap';
import CrimeTypeChart from '../components/CrimeTypeChart';
import CrimeTimelineChart from '../components/CrimeTimelineChart';
import CrimeByHourChart from '../components/CrimeByHourChart';
import CrimeProportionChart from '../components/CrimeProportionChart';

const DashboardPage = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('All');
  const [filterStartDate, setFilterStartDate] = useState(null);
  const [filterEndDate, setFilterEndDate] = useState(null);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        const res = await api.get('/reports');
        setReports(res.data);
      } catch (err) {
        toast.error('Failed to fetch crime data.');
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const crimeTypes = useMemo(() => {
    const types = new Set(reports.map(r => r.category || 'Unknown'));
    types.delete(undefined);
    return ['All', ...Array.from(types)];
  }, [reports]);

  const filteredData = useMemo(() => {
    return reports.filter(report => {
      const reportDate = dayjs(report.date);
      const type = report.category || 'Unknown';
      const typeMatch = (filterType === 'All' || type === filterType);
      const startDateMatch = (!filterStartDate || reportDate.isAfter(filterStartDate, 'day'));
      const endDateMatch = (!filterEndDate || reportDate.isBefore(filterEndDate, 'day'));
      return typeMatch && startDateMatch && endDateMatch;
    });
  }, [reports, filterType, filterStartDate, filterEndDate]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Loading Crime Data...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Crime Analytics Dashboard
      </Typography>
      
      <Paper sx={{ p: 2, mb: 3, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Crime Type</InputLabel>
          <Select value={filterType} label="Crime Type" onChange={(e) => setFilterType(e.target.value)}>
            {crimeTypes.map(type => (
              <MenuItem key={type} value={type}>{type}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <DatePicker label="Start Date" value={filterStartDate} onChange={(newValue) => setFilterStartDate(newValue)} />
        <DatePicker label="End Date" value={filterEndDate} onChange={(newValue) => setFilterEndDate(newValue)} />
      </Paper>

      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <Paper sx={{ height: '70vh' }}>
            <CrimeMap data={filteredData} />
          </Paper>
        </Grid>
        <Grid item xs={12} lg={4}>
          <Paper sx={{ height: '35vh', mb: 2, padding: 2 }}>
            <Typography variant="h6" gutterBottom align="center">Incidents by Type</Typography>
            <CrimeTypeChart data={filteredData} />
          </Paper>
          <Paper sx={{ height: '35vh', padding: 2 }}>
            <Typography variant="h6" gutterBottom align="center">Crime Timeline</Typography>
            <CrimeTimelineChart data={filteredData} />
          </Paper>
        </Grid>
        <Grid item xs={12} lg={6}>
          <Paper sx={{ height: '40vh', padding: 2 }}>
            <Typography variant="h6" gutterBottom align="center">Crime by Hour of Day</Typography>
            <CrimeByHourChart data={filteredData} />
          </Paper>
        </Grid>
        <Grid item xs={12} lg={6}>
          <Paper sx={{ height: '40vh', padding: 2 }}>
            <Typography variant="h6" gutterBottom align="center">Crime Proportion</Typography>
            <CrimeProportionChart data={filteredData} />
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};
export default DashboardPage;