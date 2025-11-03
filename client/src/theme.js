import { createTheme } from '@mui/material/styles';

// Using your Hormuud University brand colors
export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#2f5aa2', // Your blue color
    },
    secondary: {
      main: '#0c622e', // Your green color
    },
    background: {
      default: '#121212',
      paper: '#1e1e1e',
    },
  },
});