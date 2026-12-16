import { QueryClient } from '@tanstack/react-query';

/** Un QueryClient por pestaña (se crea en Providers) o por test. */
export function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: 60_000 },
    },
  });
}
