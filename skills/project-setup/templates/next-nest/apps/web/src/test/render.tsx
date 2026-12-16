import { ThemeProvider } from '@mui/material/styles';
import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, type RenderResult } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { makeQueryClient } from '@/lib/query-client';
import { theme } from '@/theme';

/** Renderiza con los mismos providers que la app (sin reintentos, para que los errores sean inmediatos). */
export function renderWithProviders(
  ui: ReactElement,
): RenderResult & { user: UserEvent; queryClient: QueryClient } {
  const queryClient = makeQueryClient();
  queryClient.setDefaultOptions({
    queries: { ...queryClient.getDefaultOptions().queries, retry: false },
  });
  return {
    user: userEvent.setup(),
    queryClient,
    ...render(
      <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={theme}>{ui}</ThemeProvider>
      </QueryClientProvider>,
    ),
  };
}
