import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useTheme } from '@mui/material/styles';

const CrimeTypeChart = ({ data }) => {
  const theme = useTheme();
  const processedData = useMemo(() => {
    const counts = data.reduce((acc, report) => {
      const category = report.category || 'Unknown';
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [data]);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={processedData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
        <XAxis dataKey="name" fontSize={12} />
        <YAxis />
        <Tooltip contentStyle={{ backgroundColor: theme.palette.background.paper }} />
        <Bar dataKey="count" fill={theme.palette.secondary.main} name="Incidents" />
      </BarChart>
    </ResponsiveContainer>
  );
};
export default CrimeTypeChart;