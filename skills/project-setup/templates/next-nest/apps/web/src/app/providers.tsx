'use client';

import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { SmoothScroll } from '@/components/motion/smooth-scroll';
import { makeQueryClient } from '@/lib/query-client';
import { theme } from '@/theme';

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(makeQueryClient);
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline enableColorScheme />
        <SmoothScroll>{children}</SmoothScroll>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
