import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#2E7D32', // a fresh green tone
      contrastText: '#fff',
    },
    secondary: {
      main: '#FFB300', // warm amber accent
      contrastText: '#000',
    },
    background: {
      default: '#fafafa', // light neutral background
      paper: '#ffffff',   // card / container background
    },
    text: {
      primary: '#212121',
      secondary: '#616161',
    },
    success: { main: '#43A047' },
    error: { main: '#E53935' },
    info: { main: '#0288D1' },
    warning: { main: '#FB8C00' },
  },

  typography: {
    fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '2.25rem',
      fontWeight: 600,
      color: '#1b1b1b',
    },
    h2: {
      fontSize: '1.75rem',
      fontWeight: 500,
      color: '#2e2e2e',
    },
    h3: {
      fontSize: '1.5rem',
      fontWeight: 500,
      color: '#333',
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.6,
      color: '#444',
    },
    body2: {
      fontSize: '0.9rem',
      color: '#666',
    },
    button: {
      textTransform: 'none',
      fontWeight: 500,
    },
  },

  shape: {
    borderRadius: 14,
  },

shadows: [
  'none',
  '0px 1px 3px rgba(0,0,0,0.08)',
  '0px 3px 6px rgba(0,0,0,0.1)',
  '0px 5px 12px rgba(0,0,0,0.12)',
  '0px 8px 20px rgba(0,0,0,0.15)',
  ...Array(20).fill('0px 8px 20px rgba(0,0,0,0.15)'),
],
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          textTransform: 'none',
          fontWeight: 500,
          padding: '8px 20px',
          boxShadow: '0px 2px 4px rgba(0,0,0,0.1)',
          '&:hover': {
            boxShadow: '0px 4px 8px rgba(0,0,0,0.15)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          boxShadow: '0px 4px 10px rgba(0,0,0,0.08)',
          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
          '&:hover': {
            transform: 'translateY(-3px)',
            boxShadow: '0px 8px 20px rgba(0,0,0,0.12)',
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#2E7D32',
          boxShadow: 'none',
        },
      },
    },
  },
});

export default theme;
