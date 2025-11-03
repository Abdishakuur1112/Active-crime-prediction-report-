import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useTheme } from '@mui/material/styles';

const CrimeByHourChart = ({ data }) => {
  const theme = useTheme();
  const processedData = useMemo(() => {
    const counts = Array(24).fill(0);
    data.forEach(report => {
      const hour = new Date(report.date).getHours();
      counts[hour]++;
    });
    return counts.map((count, hour) => ({
      hour: `${hour.toString().padStart(2, '0')}:00`,
      count
    }));
  }, [data]);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={processedData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
        <XAxis dataKey="hour" fontSize={10} />
        <YAxis />
        <Tooltip contentStyle={{ backgroundColor: theme.palette.background.paper }} />
        <Bar dataKey="count" fill={theme.palette.secondary.main} name="Incidents" />
      </BarChart>
    </ResponsiveContainer>
  );
};
export default CrimeByHourChart;