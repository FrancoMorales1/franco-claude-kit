import { createTheme } from '@mui/material/styles';

/** Tema de MUI con variables CSS y modo claro/oscuro según el sistema. */
export const theme = createTheme({
  cssVariables: { colorSchemeSelector: 'class' },
  colorSchemes: { light: true, dark: true },
  typography: {
    fontFamily: 'var(--font-geist-sans), system-ui, sans-serif',
  },
});
