import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useTheme } from '@mui/material/styles';

const CrimeTimelineChart = ({ data }) => {
  const theme = useTheme();
  const processedData = useMemo(() => {
    const counts = data.reduce((acc, report) => {
      const date = new Date(report.date).toISOString().split('T')[0];
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [data]);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={processedData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
        <XAxis dataKey="date" fontSize={12} tickFormatter={(str) => new Date(str).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} />
        <YAxis />
        <Tooltip contentStyle={{ backgroundColor: theme.palette.background.paper }} />
        <Line type="monotone" dataKey="count" stroke={theme.palette.primary.main} strokeWidth={2} name="Incidents" dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
};
export default CrimeTimelineChart;