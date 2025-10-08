
import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: { main: '#4A90E2' }, // Soft Blue
    secondary: { main: '#7ED321' }, // Light Green
    accent: { main: '#9B59B6' }, // Purple
    background: { default: '#FFFFFF', paper: '#FFFFFF' }, // White
    text: { primary: '#95A5A6', secondary: '#95A5A6' }, // Soft Gray
    error: { main: '#E74C3C' }, // Alert Red
  },
  typography: {
    fontFamily: 'Roboto, sans-serif',
    h1: { fontSize: '1.5rem', fontWeight: 700 },
    h2: { fontSize: '1.25rem', fontWeight: 600 },
    body1: { fontSize: '1rem' },
  },
  components: {
    MuiButton: { styleOverrides: { root: { borderRadius: 8 } } },
    MuiCard: { styleOverrides: { root: { borderRadius: 12, boxShadow: '0 2px 4px rgba(0,0,0,0.1)' } } },
  },
});

export default theme;